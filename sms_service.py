"""
DriverSafe OS v2.4 - Dual-Channel Real Emergency SMS Service
Authors: Team Exhaust (Captain: Ritik Gupta | Member: Pratham Jothe)

Implements:
  1. Hardware Channel: Arduino UNO R3 + SIM800L GSM (AT / CPIN / CSQ / CREG / CMGF / CMGS via USB serial)
  2. Cloud Channel: Official MSG91 Flow API v5 + DLT compliance + Webhook Delivery Reports (DLR)
  3. Central EmergencyAlertManager:
     - Routing modes: SIM800L_PRIMARY_API_FALLBACK, API_PRIMARY_SIM800L_FALLBACK, BOTH_CRITICAL
     - Idempotency key + active-hazard deduplication
     - Uncertain-timeout duplicate risk tracking
     - Controlled retry policy when both channels fail
     - Zero fake confirmations in Hardware Mode or tests
"""

import json
import logging
import os
import re
import socket
import threading
import time
import urllib.error
import urllib.request
import uuid
from datetime import datetime, timedelta

import database

logger = logging.getLogger("DriverSafe-SMS")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DEFAULT_TEMPLATE = (
    "DRIVERSAFE OS EMERGENCY ALERT\n\n"
    "Safety Event: {{event_name}}\n"
    "Vehicle: {{vehicle_id}}\n"
    "Severity: {{severity}}\n"
    "Time: {{timestamp}}\n\n"
    "Please contact the driver immediately."
)

ALLOWED_ROUTING_MODES = {
    "SIM800L_PRIMARY_API_FALLBACK",
    "API_PRIMARY_SIM800L_FALLBACK",
    "BOTH_CRITICAL",
}


def load_env_file(env_path=None):
    """Safely load .env key-value pairs into os.environ without overwriting set env vars."""
    path = env_path or os.path.join(BASE_DIR, ".env")
    if not os.path.exists(path):
        return
    try:
        with open(path, "r", encoding="utf-8") as f:
            for raw_line in f:
                line = raw_line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                key = k.strip()
                val = v.strip().strip('"').strip("'")
                if key:
                    os.environ.setdefault(key, val)
    except Exception as e:
        logger.warning("Could not parse .env file: %s", e)


load_env_file()


def map_sms_delivery_state(raw_status):
    """Map raw channel status strictly without claiming delivery on pending/initiated sends."""
    st = str(raw_status or "").upper().strip()
    if st in ("DELIVERED",):
        return "DELIVERED"
    if st in ("SUBMITTED_TO_NETWORK", "PROVIDER_ACCEPTED", "SENT"):
        return "SENT"
    if st in ("QUEUED", "SENDING", "PENDING", "FALLBACK_ATTEMPTED", "RETRYING"):
        return "PENDING"
    if st in ("FAILED", "ERROR"):
        return "FAILED"
    return "NOT_REQUIRED"


def validate_and_format_phone(raw_number, default_country_code="91"):
    """
    Validate and normalize an emergency phone number.
    Returns (valid: bool, e164: str, msg91_digits: str, error: str | None).
    """
    if not raw_number or not str(raw_number).strip():
        return False, "", "", "Phone number is empty"

    cleaned = str(raw_number).strip()
    cc = re.sub(r"\D", "", str(default_country_code or "91")) or "91"

    # Strip spacing, dashes, parens
    compact = re.sub(r"[\s\-\(\)]", "", cleaned)
    has_plus = compact.startswith("+")
    digits = re.sub(r"\D", "", compact)

    if not digits:
        return False, "", "", "Phone number must contain numeric digits"

    if has_plus:
        full_digits = digits
    elif len(digits) == 10:
        full_digits = cc + digits
    elif len(digits) == 11 and digits.startswith("0"):
        full_digits = cc + digits[1:]
    elif len(digits) >= 11:
        full_digits = digits
    else:
        return False, "", "", f"Invalid phone length ({len(digits)} digits); expected 10 local digits or E.164 with country code"

    if len(full_digits) < 11 or len(full_digits) > 15:
        return False, "", "", f"Phone number out of E.164 range ({len(full_digits)} digits)"

    # Reject obvious placeholder numbers such as all-zeros or repeated single digit
    local_part = full_digits[-10:]
    if len(set(local_part)) == 1:
        return False, "", "", "Invalid placeholder phone number (repeated single digit)"

    return True, f"+{full_digits}", full_digits, None


def render_emergency_message(template_text, event_name, vehicle_id, severity, timestamp_str, is_test=False):
    """Render the configurable emergency SMS template without inserting unverified GPS."""
    tpl = (template_text or DEFAULT_TEMPLATE).strip()
    body = (
        tpl.replace("{{event_name}}", str(event_name))
           .replace("{{vehicle_id}}", str(vehicle_id))
           .replace("{{severity}}", str(severity))
           .replace("{{timestamp}}", str(timestamp_str))
    )
    if is_test and "[TEST]" not in body:
        body = f"[TEST] {body}"
    return body


def csq_to_dbm(csq):
    """Convert GSM 3GPP CSQ (0..31, 99=unknown) into approximate RSSI in dBm."""
    try:
        val = int(csq)
    except (TypeError, ValueError):
        return None
    if val == 99 or val < 0 or val > 31:
        return None
    return -113 + (val * 2)


class Sim800lChannel:
    """Interfaces with Arduino UNO R3 SoftwareSerial SIM800L AT engine via serial_service."""

    def __init__(self, serial_svc=None):
        self.serial_svc = serial_svc
        self.lock = threading.RLock()
        self.pending_probes = {}
        self.pending_sends = {}

        self.module_connected = False
        self.sim_status = "UNVERIFIED"         # UNVERIFIED, READY, SIM_PIN, NO_SIM, ERROR
        self.network_registration = "UNVERIFIED"  # UNVERIFIED, REGISTERED_HOME, REGISTERED_ROAMING, SEARCHING, DENIED, NOT_REGISTERED
        self.signal_csq = None
        self.signal_dbm = None
        self.availability = "NOT_CONFIGURED"   # NOT_CONFIGURED, HARDWARE_UNAVAILABLE, READY
        self.last_modem_response = "Modem not probed yet"
        self.last_sms_status = "IDLE"
        self.last_sms_timestamp = None
        self.last_checked_at = None

    def attach_serial_service(self, serial_svc):
        self.serial_svc = serial_svc

    def is_enabled(self):
        cfg = database.get_all_config()
        db_val = str(cfg.get("sms_sim800l_enabled", "")).strip().lower()
        env_val = str(os.environ.get("SIM800L_ENABLED", "false")).strip().lower()
        if db_val in ("true", "false"):
            return db_val == "true"
        return env_val == "true"

    def _compute_availability(self):
        if not self.is_enabled():
            return "NOT_CONFIGURED"
        if not self.serial_svc or not getattr(self.serial_svc, "is_connected", False):
            return "HARDWARE_UNAVAILABLE"
        if self.module_connected and self.sim_status == "READY" and self.network_registration in ("REGISTERED_HOME", "REGISTERED_ROAMING"):
            return "READY"
        return "HARDWARE_UNAVAILABLE"

    def on_firmware_gsm_status(self, packet):
        """Handle {"type":"gsm_status", ...} packet emitted by Arduino firmware."""
        with self.lock:
            self.module_connected = bool(packet.get("modem_ok"))
            self.sim_status = str(packet.get("sim") or ("UNVERIFIED" if not self.module_connected else "NO_SIM"))
            creg_code = packet.get("creg")
            creg_map = {
                1: "REGISTERED_HOME",
                5: "REGISTERED_ROAMING",
                2: "SEARCHING",
                3: "DENIED",
                0: "NOT_REGISTERED",
                4: "UNKNOWN",
            }
            if not self.module_connected:
                self.network_registration = "UNVERIFIED"
            elif isinstance(creg_code, int) and creg_code in creg_map:
                self.network_registration = creg_map[creg_code]
            else:
                self.network_registration = str(packet.get("reg") or "UNVERIFIED")

            csq = packet.get("csq")
            self.signal_csq = csq if isinstance(csq, int) and 0 <= csq <= 99 else None
            self.signal_dbm = csq_to_dbm(self.signal_csq)
            self.last_modem_response = str(packet.get("raw") or ("AT OK" if self.module_connected else "NO_MODEM_RESPONSE"))
            self.last_checked_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            self.availability = self._compute_availability()

            req_id = str(packet.get("req") or "")
            waiter = self.pending_probes.get(req_id)
            if waiter:
                waiter["payload"] = packet
                waiter["event"].set()
            elif len(self.pending_probes) == 1:
                only = next(iter(self.pending_probes.values()))
                only["payload"] = packet
                only["event"].set()

    def on_firmware_sms_result(self, packet):
        """Handle {"type":"gsm_sms_result", ...} packet emitted by Arduino firmware."""
        with self.lock:
            req_id = str(packet.get("id") or "")
            status = str(packet.get("status") or ("SUBMITTED_TO_NETWORK" if packet.get("ok") else "FAILED"))
            raw = str(packet.get("raw") or packet.get("error") or "")
            self.last_modem_response = raw or status
            self.last_sms_status = status
            self.last_sms_timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            if status == "HARDWARE_UNAVAILABLE":
                self.availability = "HARDWARE_UNAVAILABLE"

            waiter = self.pending_sends.get(req_id)
            if waiter:
                waiter["payload"] = packet
                waiter["event"].set()
            elif len(self.pending_sends) == 1:
                only = next(iter(self.pending_sends.values()))
                only["payload"] = packet
                only["event"].set()

    def probe_modem(self, timeout=6.0):
        """Run genuine AT, AT+CPIN?, AT+CSQ, AT+CREG? probe through Arduino UNO."""
        if not self.is_enabled():
            with self.lock:
                self.availability = "NOT_CONFIGURED"
                self.last_modem_response = "SIM800L disabled (SIM800L_ENABLED=false)"
            return False, self.get_status()

        if not self.serial_svc or not getattr(self.serial_svc, "is_connected", False):
            with self.lock:
                self.module_connected = False
                self.availability = "HARDWARE_UNAVAILABLE"
                self.last_modem_response = "Arduino UNO USB serial not connected"
                self.last_checked_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            return False, self.get_status()

        req_id = uuid.uuid4().hex[:8]
        evt = threading.Event()
        with self.lock:
            self.pending_probes[req_id] = {"event": evt, "payload": None}

        try:
            sent, msg = self.serial_svc.send_command({"cmd": "gsm_check", "req": req_id})
            if not sent:
                with self.lock:
                    self.availability = "HARDWARE_UNAVAILABLE"
                    self.last_modem_response = f"Serial send failed: {msg}"
                return False, self.get_status()

            signaled = evt.wait(timeout=timeout)
            if not signaled:
                with self.lock:
                    self.module_connected = False
                    self.availability = "HARDWARE_UNAVAILABLE"
                    self.last_modem_response = "Firmware GSM probe timed out (no AT telemetry response)"
                    self.last_checked_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                return False, self.get_status()

            st = self.get_status()
            return st["availability"] == "READY", st
        finally:
            with self.lock:
                self.pending_probes.pop(req_id, None)

    def send_sms(self, recipient_e164, message_body, attempt_id, timeout=18.0):
        """
        Send a genuine SMS via Arduino + SIM800L.
        Returns dict: {ok, status, request_id, response, error, uncertain_timeout}
        """
        if not self.is_enabled():
            with self.lock:
                self.availability = "NOT_CONFIGURED"
                self.last_sms_status = "NOT_CONFIGURED"
            return {
                "ok": False,
                "status": "NOT_CONFIGURED",
                "request_id": None,
                "response": "SIM800L_ENABLED=false",
                "error": "SIM800L hardware GSM is not enabled in configuration",
                "uncertain_timeout": False,
            }

        if not self.serial_svc or not getattr(self.serial_svc, "is_connected", False):
            with self.lock:
                self.module_connected = False
                self.availability = "HARDWARE_UNAVAILABLE"
                self.last_sms_status = "HARDWARE_UNAVAILABLE"
                self.last_modem_response = "USB Serial disconnected"
            return {
                "ok": False,
                "status": "HARDWARE_UNAVAILABLE",
                "request_id": None,
                "response": "Arduino UNO USB serial is disconnected",
                "error": "HARDWARE GSM UNAVAILABLE (Arduino UNO COM port not connected)",
                "uncertain_timeout": False,
            }

        req_id = str(attempt_id)[:12]
        evt = threading.Event()
        with self.lock:
            self.pending_sends[req_id] = {"event": evt, "payload": None}
            self.last_sms_status = "SENDING"

        # Single-line SMS text fit for AT+CMGS buffer in UNO SRAM
        compact_msg = re.sub(r"\s+", " ", message_body).strip()[:145]
        try:
            sent, err = self.serial_svc.send_command({
                "cmd": "send_sms",
                "id": req_id,
                "phone": recipient_e164,
                "msg": compact_msg,
            })
            if not sent:
                with self.lock:
                    self.last_sms_status = "HARDWARE_UNAVAILABLE"
                return {
                    "ok": False,
                    "status": "HARDWARE_UNAVAILABLE",
                    "request_id": None,
                    "response": err,
                    "error": f"Serial write failed: {err}",
                    "uncertain_timeout": False,
                }

            signaled = evt.wait(timeout=timeout)
            if not signaled:
                with self.lock:
                    self.last_sms_status = "FAILED"
                    self.last_modem_response = f"SIM800L AT+CMGS timed out after {timeout}s"
                return {
                    "ok": False,
                    "status": "FAILED",
                    "request_id": None,
                    "response": f"Timed out after {timeout}s awaiting +CMGS / OK",
                    "error": "SIM800L response timeout; duplicate delivery cannot be ruled out if +CMGS was already sent",
                    "uncertain_timeout": True,
                }

            payload = self.pending_sends[req_id]["payload"] or {}
            ok = bool(payload.get("ok"))
            status = str(payload.get("status") or ("SUBMITTED_TO_NETWORK" if ok else "FAILED"))
            cmgs_ref = payload.get("cmgs_ref")
            raw_resp = str(payload.get("raw") or "")
            error_msg = payload.get("error")
            uncertain = bool(payload.get("uncertain_timeout", False))

            if "sim" in payload:
                self.sim_status = str(payload.get("sim") or self.sim_status)
            if "creg" in payload:
                self.on_firmware_gsm_status(payload)

            with self.lock:
                self.last_sms_status = status
                self.last_sms_timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                if raw_resp:
                    self.last_modem_response = raw_resp

            return {
                "ok": ok,
                "status": status,
                "request_id": str(cmgs_ref) if cmgs_ref is not None else None,
                "response": raw_resp,
                "error": error_msg,
                "uncertain_timeout": uncertain,
            }
        finally:
            with self.lock:
                self.pending_sends.pop(req_id, None)

    def get_status(self):
        with self.lock:
            avail = self._compute_availability()
            self.availability = avail
            return {
                "enabled": self.is_enabled(),
                "module_connected": self.module_connected,
                "sim_status": self.sim_status,
                "network_registration": self.network_registration,
                "signal_csq": self.signal_csq,
                "signal_dbm": self.signal_dbm,
                "availability": avail,
                "last_modem_response": self.last_modem_response,
                "last_sms_status": self.last_sms_status,
                "last_sms_timestamp": self.last_sms_timestamp,
                "last_checked_at": self.last_checked_at,
                "pins": "SoftwareSerial D6 (RX) / D7 (TX) @ 9600 baud",
            }


class Msg91Channel:
    """
    Official MSG91 Flow API v5 Cloud SMS Adapter.
    Docs: POST https://control.msg91.com/api/v5/flow/
    Headers: authkey, Content-Type: application/json, Accept: application/json
    """

    FLOW_ENDPOINT = "https://control.msg91.com/api/v5/flow/"

    def __init__(self):
        self.lock = threading.RLock()
        self.last_api_response = "Not called yet"
        self.last_http_status = None
        self.last_request_id = None
        self.last_dlr_status = "PENDING"
        self.last_sms_timestamp = None
        self.last_error = None
        self.connection_state = "API_UNCONFIGURED" if not self.is_configured() else "READY"

    def _creds(self):
        load_env_file()
        return {
            "provider": os.environ.get("SMS_PROVIDER", "msg91").strip().lower() or "msg91",
            "api_key": os.environ.get("SMS_API_KEY", "").strip(),
            "sender_id": os.environ.get("SMS_SENDER_ID", "").strip(),
            "template_id": os.environ.get("SMS_TEMPLATE_ID", "").strip(),
            "dlt_entity_id": os.environ.get("SMS_DLT_ENTITY_ID", "").strip(),
            "dlt_te_id": os.environ.get("SMS_DLT_TE_ID", "").strip(),
            "webhook_secret": os.environ.get("SMS_WEBHOOK_SECRET", "").strip(),
        }

    def is_configured(self):
        c = self._creds()
        return bool(c["api_key"] and c["sender_id"] and c["template_id"])

    def missing_fields(self):
        c = self._creds()
        missing = []
        if not c["api_key"]:
            missing.append("SMS_API_KEY")
        if not c["sender_id"]:
            missing.append("SMS_SENDER_ID")
        if not c["template_id"]:
            missing.append("SMS_TEMPLATE_ID")
        return missing

    def send_sms(self, msg91_mobile, event_name, vehicle_id, severity, timestamp_str, message_body, crqid, timeout=8.0):
        """
        Dispatch SMS via MSG91 Flow v5 API.
        Never marks HTTP 200 as DELIVERED — marks PROVIDER_ACCEPTED until DLR webhook arrives.
        """
        c = self._creds()
        missing = self.missing_fields()
        if missing:
            err = f"MSG91 API unconfigured. Missing env var(s): {', '.join(missing)}"
            with self.lock:
                self.connection_state = "API_UNCONFIGURED"
                self.last_error = err
                self.last_api_response = err
            return {
                "ok": False,
                "status": "API_UNCONFIGURED",
                "request_id": None,
                "http_status": None,
                "response": err,
                "error": err,
                "uncertain_timeout": False,
            }

        payload = {
            "template_id": c["template_id"],
            "sender": c["sender_id"],
            "recipients": [
                {
                    "mobiles": str(msg91_mobile),
                    "CRQID": str(crqid)[:50],
                    "VAR1": str(event_name),
                    "VAR2": str(vehicle_id),
                    "VAR3": str(severity),
                    "VAR4": str(timestamp_str),
                    "VAR5": str(message_body),
                    "event_name": str(event_name),
                    "vehicle_id": str(vehicle_id),
                    "severity": str(severity),
                    "timestamp": str(timestamp_str),
                }
            ],
        }
        if c["dlt_te_id"]:
            payload["DLT_TE_ID"] = c["dlt_te_id"]
        if c["dlt_entity_id"]:
            payload["pe_id"] = c["dlt_entity_id"]

        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "authkey": c["api_key"],
        }
        if c["dlt_te_id"]:
            headers["DLT_TE_ID"] = c["dlt_te_id"]

        req = urllib.request.Request(
            self.FLOW_ENDPOINT,
            data=json.dumps(payload).encode("utf-8"),
            headers=headers,
            method="POST",
        )

        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                http_code = resp.getcode()
                raw_text = resp.read().decode("utf-8", errors="replace")

            try:
                parsed = json.loads(raw_text) if raw_text.strip() else {}
            except json.JSONDecodeError:
                parsed = {"raw": raw_text}

            msg_type = str(parsed.get("type", "")).lower()
            req_id = parsed.get("request_id") or (parsed.get("message") if msg_type == "success" else None)

            with self.lock:
                self.last_http_status = http_code
                self.last_api_response = raw_text[:400]
                self.last_sms_timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

            if 200 <= http_code < 300 and msg_type == "success" and req_id:
                with self.lock:
                    self.connection_state = "READY"
                    self.last_request_id = str(req_id)
                    self.last_dlr_status = "PROVIDER_ACCEPTED (Awaiting DLR)"
                    self.last_error = None
                return {
                    "ok": True,
                    "status": "PROVIDER_ACCEPTED",
                    "request_id": str(req_id),
                    "http_status": http_code,
                    "response": raw_text[:500],
                    "error": None,
                    "uncertain_timeout": False,
                }

            err_msg = str(parsed.get("message") or parsed.get("errors") or f"Unexpected MSG91 response (HTTP {http_code})")
            with self.lock:
                self.connection_state = "ERROR"
                self.last_error = err_msg
            return {
                "ok": False,
                "status": "FAILED",
                "request_id": str(req_id) if req_id else None,
                "http_status": http_code,
                "response": raw_text[:500],
                "error": err_msg,
                "uncertain_timeout": False,
            }

        except urllib.error.HTTPError as he:
            raw_err = ""
            try:
                raw_err = he.read().decode("utf-8", errors="replace")
            except Exception:
                pass
            if he.code in (401, 403):
                detail = f"MSG91 Authentication Failed (HTTP {he.code}): Check SMS_API_KEY / Sender ID"
            elif he.code == 429:
                detail = "MSG91 Rate Limit Exceeded (HTTP 429)"
            else:
                detail = f"MSG91 HTTP {he.code}: {raw_err[:200] or he.reason}"
            with self.lock:
                self.connection_state = "ERROR"
                self.last_http_status = he.code
                self.last_api_response = raw_err[:400] or detail
                self.last_error = detail
                self.last_sms_timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            return {
                "ok": False,
                "status": "FAILED",
                "request_id": None,
                "http_status": he.code,
                "response": raw_err[:500] or detail,
                "error": detail,
                "uncertain_timeout": False,
            }

        except (socket.timeout, TimeoutError) as te:
            detail = f"MSG91 API request timed out after {timeout}s ({te}); duplicate delivery cannot be ruled out"
            with self.lock:
                self.connection_state = "TIMEOUT"
                self.last_error = detail
                self.last_api_response = detail
            return {
                "ok": False,
                "status": "FAILED",
                "request_id": None,
                "http_status": None,
                "response": detail,
                "error": detail,
                "uncertain_timeout": True,
            }

        except urllib.error.URLError as ue:
            detail = f"Network unreachable to MSG91 ({ue.reason})"
            with self.lock:
                self.connection_state = "OFFLINE"
                self.last_error = detail
                self.last_api_response = detail
            return {
                "ok": False,
                "status": "FAILED",
                "request_id": None,
                "http_status": None,
                "response": detail,
                "error": detail,
                "uncertain_timeout": False,
            }

        except Exception as exc:
            detail = f"MSG91 client exception: {exc}"
            with self.lock:
                self.connection_state = "ERROR"
                self.last_error = detail
                self.last_api_response = detail
            return {
                "ok": False,
                "status": "FAILED",
                "request_id": None,
                "http_status": None,
                "response": detail,
                "error": detail,
                "uncertain_timeout": False,
            }

    def process_webhook_dlr(self, payload):
        """
        Process official MSG91 DLR Webhook payload (array or dict) and persist delivery state.
        Returns count of matched attempts updated.
        """
        items = payload if isinstance(payload, list) else [payload]
        matched_total = 0
        for item in items:
            if not isinstance(item, dict):
                continue
            req_id = item.get("requestId") or item.get("request_id")
            reports = item.get("report")
            if not isinstance(reports, list):
                reports = [item]

            for rep in reports:
                if not isinstance(rep, dict):
                    continue
                raw_status = str(rep.get("status", ""))
                desc = str(rep.get("desc") or rep.get("description") or "").upper()
                crqid = rep.get("CRQID") or rep.get("crqid") or item.get("CRQID")
                number = rep.get("number") or rep.get("mobile")
                failed_reason = rep.get("failedReason") or rep.get("reason")
                delivered = (raw_status == "1" or desc == "DELIVERED")
                if not delivered and not failed_reason:
                    failed_reason = desc or f"Status code {raw_status}"

                matched = database.record_sms_delivery_report({
                    "request_id": str(req_id) if req_id else None,
                    "crqid": str(crqid) if crqid else None,
                    "channel": "MSG91",
                    "recipient_phone": number,
                    "raw_status": raw_status,
                    "description": desc,
                    "delivered": delivered,
                    "failed_reason": failed_reason if not delivered else None,
                    "raw_payload": item,
                })
                matched_total += matched
                if matched > 0:
                    try:
                        conn = database.get_connection()
                        with conn:
                            cur = conn.cursor()
                            cur.execute("SELECT event_id, event_type FROM sms_attempts sa JOIN sms_events se ON se.event_id = sa.event_id WHERE sa.request_id = ? LIMIT 1", (str(req_id),))
                            linked = cur.fetchone()
                        if linked:
                            database.update_alert_sms_status_for_event(
                                linked["event_type"],
                                "DELIVERED" if delivered else "FAILED",
                                sms_event_id=linked["event_id"],
                            )
                    except Exception:
                        pass

                with self.lock:
                    if not req_id or str(req_id) == str(self.last_request_id):
                        self.last_dlr_status = "DELIVERED" if delivered else f"FAILED ({failed_reason})"

        return matched_total

    def get_status(self):
        c = self._creds()
        missing = self.missing_fields()
        configured = len(missing) == 0
        key = c["api_key"]
        preview = f"****{key[-4:]}" if len(key) >= 8 else ("(set)" if key else "")
        with self.lock:
            conn_state = self.connection_state if configured else "API_UNCONFIGURED"
            return {
                "provider": c["provider"].upper(),
                "endpoint": self.FLOW_ENDPOINT,
                "configured": configured,
                "missing_fields": missing,
                "api_key_configured": bool(key),
                "api_key_preview": preview,
                "sender_id": c["sender_id"],
                "template_id": c["template_id"],
                "dlt_entity_id": c["dlt_entity_id"],
                "dlt_te_id": c["dlt_te_id"],
                "webhook_secret_configured": bool(c["webhook_secret"]),
                "connection_state": conn_state,
                "last_api_response": self.last_api_response,
                "last_http_status": self.last_http_status,
                "last_request_id": self.last_request_id,
                "delivery_report_status": self.last_dlr_status,
                "last_sms_timestamp": self.last_sms_timestamp,
                "last_error": self.last_error,
            }


class EmergencyAlertManager:
    """
    Central Dual-Channel Emergency Alert Orchestrator.
    Handles failover, idempotency, anti-spam active hazard latches, and controlled retries.
    """

    def __init__(self, sim_channel=None, cloud_channel=None):
        self.sim800l = sim_channel or Sim800lChannel()
        self.msg91 = cloud_channel or Msg91Channel()
        self.lock = threading.RLock()
        self.event_listeners = []

        # Anti-duplicate latch: event_type -> {'active': bool, 'last_sent_ts': float}
        self.hazard_latch = {}
        self.event_cooldown_sec = 60.0

        # Live Dual Status summary for dashboard
        self.last_dual_state = {
            "preferred_channel": "SIM800L",
            "fallback_channel": "MSG91",
            "current_sending_channel": "IDLE",
            "primary_failure_reason": None,
            "backup_result": None,
            "final_alert_status": "IDLE",
            "duplicate_risk_note": None,
            "last_event_id": None,
            "last_event_type": None,
            "last_updated": None,
        }

        self._retry_running = False
        self._retry_thread = None

    def attach_serial_service(self, serial_svc):
        self.sim800l.attach_serial_service(serial_svc)

    def add_listener(self, callback):
        with self.lock:
            if callback not in self.event_listeners:
                self.event_listeners.append(callback)

    def _notify_ui(self, event_payload):
        with self.lock:
            cbs = list(self.event_listeners)
        for cb in cbs:
            try:
                cb(event_payload)
            except Exception:
                pass

    def start_retry_worker(self):
        if self._retry_running:
            return
        self._retry_running = True
        self._retry_thread = threading.Thread(target=self._retry_loop, name="DriverSafe-SMS-Retry", daemon=True)
        self._retry_thread.start()

    def stop_retry_worker(self):
        self._retry_running = False

    def _retry_loop(self):
        while self._retry_running:
            try:
                now_iso = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                due = database.get_due_sms_retries(now_iso)
                for ev in due:
                    if not self._retry_running:
                        break
                    self._retry_event(ev)
            except Exception as e:
                logger.debug("Retry loop notice: %s", e)
            time.sleep(10.0)

    def get_settings(self):
        load_env_file()
        cfg = database.get_all_config()
        contacts = database.get_emergency_contacts()
        primary_row = next((c for c in contacts if c["role"] == "PRIMARY"), None)
        secondary_row = next((c for c in contacts if c["role"] == "SECONDARY"), None)

        cc = (primary_row["country_code"] if primary_row and primary_row.get("country_code") else None) \
             or cfg.get("emergency_country_code") \
             or os.environ.get("EMERGENCY_COUNTRY_CODE", "91")

        primary_num = (primary_row["phone_number"] if primary_row and primary_row.get("phone_number") else None) \
                      or cfg.get("emergency_primary_number") \
                      or os.environ.get("EMERGENCY_PRIMARY_NUMBER", "")

        secondary_num = (secondary_row["phone_number"] if secondary_row and secondary_row.get("phone_number") else None) \
                        or cfg.get("emergency_secondary_number") \
                        or os.environ.get("EMERGENCY_SECONDARY_NUMBER", "")

        routing_mode = cfg.get("sms_routing_mode") or os.environ.get("SMS_ROUTING_MODE", "SIM800L_PRIMARY_API_FALLBACK")
        if routing_mode not in ALLOWED_ROUTING_MODES:
            routing_mode = "SIM800L_PRIMARY_API_FALLBACK"

        fallback_enabled = str(cfg.get("sms_fallback_enabled", os.environ.get("SMS_FALLBACK_ENABLED", "true"))).lower() == "true"
        alerts_enabled = str(cfg.get("emergency_sms_enabled", "false")).lower() == "true"
        sim_enabled = self.sim800l.is_enabled()
        crit_events_raw = cfg.get("sms_critical_both_events", "ACCIDENT,EYE_CLOSED")
        crit_events = [x.strip() for x in crit_events_raw.split(",") if x.strip()]

        return {
            "alerts_enabled": alerts_enabled,
            "country_code": cc,
            "primary_contact": primary_num,
            "primary_enabled": bool(primary_row["enabled"]) if primary_row else True,
            "secondary_contact": secondary_num,
            "secondary_enabled": bool(secondary_row["enabled"]) if secondary_row else True,
            "routing_mode": routing_mode,
            "fallback_enabled": fallback_enabled,
            "sim800l_enabled": sim_enabled,
            "critical_both_events": crit_events,
            "template_text": cfg.get("sms_template_text", DEFAULT_TEMPLATE),
            "vehicle_id": cfg.get("vehicle_id", "EXHAUST-PROTO-01"),
        }

    def save_settings(self, data):
        """Validate emergency contact numbers & update persistent routing/contact configuration."""
        settings = self.get_settings()
        cc = re.sub(r"\D", "", str(data.get("country_code", settings["country_code"]) or "91")) or "91"
        primary = str(data.get("primary_contact", settings["primary_contact"]) or "").strip()
        secondary = str(data.get("secondary_contact", settings["secondary_contact"]) or "").strip()
        primary_enabled = bool(data.get("primary_enabled", settings["primary_enabled"]))
        secondary_enabled = bool(data.get("secondary_enabled", settings["secondary_enabled"]))

        # Validate non-empty contact numbers cleanly
        if primary:
            ok, e164_p, _, err = validate_and_format_phone(primary, cc)
            if not ok:
                return False, f"Primary contact invalid: {err}"
            primary = e164_p
        if secondary:
            ok, e164_s, _, err = validate_and_format_phone(secondary, cc)
            if not ok:
                return False, f"Secondary contact invalid: {err}"
            secondary = e164_s

        routing_mode = str(data.get("routing_mode", settings["routing_mode"]))
        if routing_mode not in ALLOWED_ROUTING_MODES:
            return False, f"Invalid routing_mode: {routing_mode}"

        alerts_enabled = bool(data.get("alerts_enabled", settings["alerts_enabled"]))
        fallback_enabled = bool(data.get("fallback_enabled", settings["fallback_enabled"]))
        sim_enabled = bool(data.get("sim800l_enabled", settings["sim800l_enabled"]))
        crit_events = data.get("critical_both_events", settings["critical_both_events"])
        if isinstance(crit_events, list):
            crit_str = ",".join(str(x).strip().upper() for x in crit_events if str(x).strip())
        else:
            crit_str = str(crit_events)
        tpl = str(data.get("template_text", settings["template_text"]) or DEFAULT_TEMPLATE)
        veh = str(data.get("vehicle_id", settings["vehicle_id"]) or "EXHAUST-PROTO-01")

        database.upsert_emergency_contact("PRIMARY", "Primary Emergency Contact", cc, primary, primary_enabled)
        database.upsert_emergency_contact("SECONDARY", "Secondary Emergency Contact", cc, secondary, secondary_enabled)

        database.update_config_dict({
            "emergency_country_code": cc,
            "emergency_primary_number": primary,
            "emergency_sms_phone": primary,
            "emergency_secondary_number": secondary,
            "emergency_sms_enabled": "true" if alerts_enabled else "false",
            "sms_routing_mode": routing_mode,
            "sms_fallback_enabled": "true" if fallback_enabled else "false",
            "sms_sim800l_enabled": "true" if sim_enabled else "false",
            "sms_critical_both_events": crit_str,
            "sms_template_text": tpl,
            "vehicle_id": veh,
        })

        return True, "Emergency SMS & contact settings saved"

    def _authorized_recipients(self, settings, override_number=None):
        """Return validated list of authorized recipient tuples (e164, msg91_mobile, role)."""
        cc = settings["country_code"]
        recipients = []
        if override_number is not None and str(override_number).strip():
            # Security safeguard: override must match one of the authorized configured contacts if configured
            ok, e164, mob, err = validate_and_format_phone(override_number, cc)
            if not ok:
                return [], err
            configured_valid = []
            for num in (settings["primary_contact"], settings["secondary_contact"]):
                if num:
                    v, ce, _, _ = validate_and_format_phone(num, cc)
                    if v:
                        configured_valid.append(ce)
            if configured_valid and e164 not in configured_valid:
                return [], "Recipient blocked: only authorized configured emergency contacts are permitted"
            return [(e164, mob, "AUTHORIZED")], None

        if settings["primary_enabled"] and settings["primary_contact"]:
            ok, e164, mob, err = validate_and_format_phone(settings["primary_contact"], cc)
            if not ok:
                return [], f"Primary contact validation failed: {err}"
            recipients.append((e164, mob, "PRIMARY"))

        if settings["secondary_enabled"] and settings["secondary_contact"]:
            ok, e164, mob, err = validate_and_format_phone(settings["secondary_contact"], cc)
            if not ok:
                return [], f"Secondary contact validation failed: {err}"
            if not any(r[0] == e164 for r in recipients):
                recipients.append((e164, mob, "SECONDARY"))

        if not recipients:
            return [], "No valid emergency contact phone number configured"
        return recipients, None

    def _channel_order(self, routing_mode, event_type, critical_events, fallback_enabled):
        if routing_mode == "API_PRIMARY_SIM800L_FALLBACK":
            return "MSG91", ("SIM800L" if fallback_enabled else None), False
        if routing_mode == "BOTH_CRITICAL":
            use_both = str(event_type).upper() in [c.upper() for c in critical_events]
            if use_both:
                return "SIM800L", "MSG91", True
            return "SIM800L", ("MSG91" if fallback_enabled else None), False
        return "SIM800L", ("MSG91" if fallback_enabled else None), False

    def _send_via_channel(self, channel_name, event_dict, recipient_e164, recipient_msg91, attempt_num=1):
        crqid = f"{event_dict['event_id']}_{channel_name}_{attempt_num}".replace("-", "")[:48]
        attempt_id = database.create_sms_attempt(
            event_dict["event_id"], channel_name, attempt_number=attempt_num, status="SENDING", crqid=crqid
        )
        with self.lock:
            self.last_dual_state["current_sending_channel"] = channel_name
            self.last_dual_state["last_updated"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        if channel_name == "SIM800L":
            res = self.sim800l.send_sms(recipient_e164, event_dict["message_body"], attempt_id=str(attempt_id))
            database.update_sms_attempt(
                attempt_id,
                status=res["status"],
                request_id=res.get("request_id"),
                modem_response=res.get("response"),
                error_reason=res.get("error"),
                duplicate_uncertain=1 if res.get("uncertain_timeout") else 0,
            )
            return res

        res = self.msg91.send_sms(
            msg91_mobile=recipient_msg91,
            event_name=event_dict["event_type"],
            vehicle_id=event_dict["vehicle_id"],
            severity=event_dict["severity"],
            timestamp_str=event_dict["timestamp_str"],
            message_body=event_dict["message_body"],
            crqid=crqid,
        )
        database.update_sms_attempt(
            attempt_id,
            status=res["status"],
            request_id=res.get("request_id"),
            provider_response=res.get("response"),
            http_status=res.get("http_status"),
            error_reason=res.get("error"),
            duplicate_uncertain=1 if res.get("uncertain_timeout") else 0,
        )
        return res

    def dispatch_alert(self, event_type, severity, sensor_source, trigger_value="", is_test=False,
                       force_mode=None, recipient_override=None, idempotency_key=None):
        """
        Execute dual-channel SMS routing with idempotency & failover.
        Runs synchronously on caller or worker thread and returns structured event report.
        """
        settings = self.get_settings()
        recipients, r_err = self._authorized_recipients(settings, override_number=recipient_override)
        now_dt = datetime.now()
        ts_str = now_dt.strftime("%Y-%m-%d %H:%M:%S")
        routing_mode = force_mode or settings["routing_mode"]
        if routing_mode not in ALLOWED_ROUTING_MODES:
            routing_mode = "SIM800L_PRIMARY_API_FALLBACK"

        if r_err:
            return {"ok": False, "status": "FAILED", "error": r_err, "events": []}

        preferred, fallback, send_both = self._channel_order(
            routing_mode, event_type, settings["critical_both_events"], settings["fallback_enabled"]
        )
        if force_mode == "FORCE_SIM800L":
            preferred, fallback, send_both = "SIM800L", None, False
        elif force_mode == "FORCE_MSG91":
            preferred, fallback, send_both = "MSG91", None, False
        elif force_mode == "DUAL_TEST":
            preferred, fallback, send_both = "SIM800L", "MSG91", True

        results = []
        for e164_num, msg91_num, role in recipients:
            ev_id = f"SMS-{uuid.uuid4().hex[:12].upper()}"
            idem = idempotency_key or f"{event_type}:{e164_num}:{uuid.uuid4().hex[:8]}"
            if len(recipients) > 1 and idempotency_key:
                idem = f"{idempotency_key}:{role}"

            existing = database.get_sms_event_by_idempotency(idem)
            if existing:
                results.append({"ok": existing["final_status"] in ("SUBMITTED_TO_NETWORK", "PROVIDER_ACCEPTED", "DELIVERED"), "duplicate_blocked": True, **existing})
                continue

            msg_body = render_emergency_message(
                settings["template_text"], event_type, settings["vehicle_id"], severity, ts_str, is_test=is_test
            )

            ev_record = {
                "event_id": ev_id,
                "idempotency_key": idem,
                "event_type": event_type,
                "severity": severity,
                "sensor_source": sensor_source,
                "vehicle_id": settings["vehicle_id"],
                "trigger_value": trigger_value,
                "recipient_phone": e164_num,
                "message_body": msg_body,
                "routing_mode": routing_mode,
                "preferred_channel": preferred,
                "fallback_channel": fallback,
                "active_channel": preferred,
                "final_status": "QUEUED",
                "timestamp_str": ts_str,
                "is_test": is_test,
                "max_retries": 0 if is_test else 2,
            }
            database.create_sms_event(ev_record)
            database.update_alert_sms_status_for_event(event_type, "PENDING", sms_event_id=ev_id)

            with self.lock:
                self.last_dual_state.update({
                    "preferred_channel": preferred,
                    "fallback_channel": fallback or "DISABLED",
                    "current_sending_channel": preferred,
                    "primary_failure_reason": None,
                    "backup_result": None,
                    "final_alert_status": "SENDING",
                    "duplicate_risk_note": None,
                    "last_event_id": ev_id,
                    "last_event_type": event_type,
                    "last_updated": ts_str,
                })
            self._notify_ui({
                "type": "SMS_UPDATE",
                "event": {
                    "ok": False,
                    "event_id": ev_id,
                    "event_type": event_type,
                    "role": role,
                    "recipient": e164_num,
                    "final_status": "QUEUED",
                    "sms_status": "PENDING",
                    "is_test": is_test,
                }
            })

            p_res = self._send_via_channel(preferred, ev_record, e164_num, msg91_num, attempt_num=1)

            primary_fail = None if p_res["ok"] else (p_res.get("error") or p_res.get("status"))
            dup_note = "Primary channel timed out after submission; duplicate SMS delivery cannot be ruled out" if p_res.get("uncertain_timeout") else None
            backup_res = None
            b_res = None
            final_status = p_res["status"]

            if send_both and fallback:
                b_res = self._send_via_channel(fallback, ev_record, e164_num, msg91_num, attempt_num=1)
                backup_res = f"{fallback}: {b_res['status']}" + (f" ({b_res['error']})" if b_res.get("error") else "")
                if p_res["ok"] and b_res["ok"]:
                    final_status = p_res["status"]
                elif b_res["ok"]:
                    final_status = b_res["status"]
                    ev_record["active_channel"] = fallback
                elif p_res["ok"]:
                    final_status = p_res["status"]
                else:
                    final_status = "FAILED"
            elif not p_res["ok"] and fallback:
                # Automatic Failover
                database.update_sms_event(
                    ev_id,
                    final_status="FALLBACK_ATTEMPTED",
                    primary_failure_reason=primary_fail,
                    duplicate_risk_note=dup_note,
                )
                b_res = self._send_via_channel(fallback, ev_record, e164_num, msg91_num, attempt_num=1)
                backup_res = f"{fallback}: {b_res['status']}" + (f" ({b_res['error']})" if b_res.get("error") else "")
                if b_res["ok"]:
                    final_status = b_res["status"]
                    ev_record["active_channel"] = fallback
                else:
                    final_status = "FAILED"
                    if b_res.get("uncertain_timeout") and not dup_note:
                        dup_note = "Fallback channel timed out after submission; duplicate SMS delivery cannot be ruled out"

            next_retry = None
            if final_status == "FAILED" and not is_test:
                next_retry = (datetime.now() + timedelta(seconds=30)).strftime("%Y-%m-%d %H:%M:%S")

            database.update_sms_event(
                ev_id,
                active_channel=ev_record["active_channel"],
                final_status=final_status,
                primary_failure_reason=primary_fail,
                backup_result=backup_res,
                duplicate_risk_note=dup_note,
                next_retry_at=next_retry,
            )

            overall_ok = bool(p_res["ok"] or (b_res and b_res["ok"]))
            with self.lock:
                self.last_dual_state.update({
                    "current_sending_channel": "IDLE",
                    "primary_failure_reason": primary_fail,
                    "backup_result": backup_res,
                    "final_alert_status": final_status,
                    "duplicate_risk_note": dup_note,
                    "last_event_id": ev_id,
                    "last_event_type": event_type,
                    "last_updated": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                })

            summary_sms_status = map_sms_delivery_state(final_status)
            database.update_alert_sms_status_for_event(event_type, summary_sms_status, sms_event_id=ev_id)

            summary = {
                "ok": overall_ok,
                "event_id": ev_id,
                "event_type": event_type,
                "role": role,
                "recipient": e164_num,
                "final_status": final_status,
                "sms_status": summary_sms_status,
                "primary_channel": preferred,
                "primary_result": p_res,
                "fallback_channel": fallback,
                "fallback_result": b_res,
                "primary_failure_reason": primary_fail,
                "backup_result": backup_res,
                "duplicate_risk_note": dup_note,
                "is_test": is_test,
            }
            results.append(summary)
            self._notify_ui({"type": "SMS_UPDATE", "event": summary})

        return {
            "ok": any(r.get("ok") for r in results),
            "status": results[0]["final_status"] if results else "FAILED",
            "events": results,
        }

    def _retry_event(self, ev):
        """Controlled retry worker for failed non-test emergency SMS events."""
        settings = self.get_settings()
        ok, e164, mob, _ = validate_and_format_phone(ev["recipient_phone"], settings["country_code"])
        if not ok:
            database.update_sms_event(ev["event_id"], next_retry_at=None)
            return

        retry_num = int(ev.get("retry_count", 0)) + 1
        attempt_idx = retry_num + 1
        ev_dict = {
            **ev,
            "timestamp_str": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        }
        pref = ev["preferred_channel"]
        res = self._send_via_channel(pref, ev_dict, e164, mob, attempt_num=attempt_idx)
        chosen_ch = pref
        if not res["ok"] and ev.get("fallback_channel"):
            res2 = self._send_via_channel(ev["fallback_channel"], ev_dict, e164, mob, attempt_num=attempt_idx)
            if res2["ok"]:
                res = res2
                chosen_ch = ev["fallback_channel"]

        if res["ok"]:
            database.update_sms_event(
                ev["event_id"],
                active_channel=chosen_ch,
                final_status=res["status"],
                retry_count=retry_num,
                next_retry_at=None,
            )
        else:
            next_at = (datetime.now() + timedelta(seconds=60)).strftime("%Y-%m-%d %H:%M:%S") if retry_num < ev.get("max_retries", 2) else None
            database.update_sms_event(
                ev["event_id"],
                retry_count=retry_num,
                final_status="FAILED",
                next_retry_at=next_at,
            )
        self._notify_ui({"type": "SMS_UPDATE", "event_id": ev["event_id"]})

    def handle_hardware_transition(self, packet):
        """
        Evaluate a live genuine Arduino packet for safety transitions and dispatch emergency SMS asynchronously.
        Enforces duplicate prevention while one hazard remains active.
        """
        if not packet or packet.get("is_simulated"):
            return

        settings = self.get_settings()
        now = time.time()

        # Check active hazard conditions vs recovery
        hazards = {
            "ACCIDENT": (
                bool(packet.get("accident_detected")),
                "CRITICAL",
                "SW-420 Vibration (D9)",
                f"Impact={packet.get('vibration_raw')}",
            ),
            "EYE_CLOSED": (
                bool(packet.get("eye_closed")) or packet.get("alert") == "EYE_CLOSED",
                "CRITICAL",
                "Eye Blink Sensor (A0)",
                f"Raw={packet.get('eye_raw')}",
            ),
            "OBSTACLE": (
                bool(packet.get("ir_obstacle") == 1 or packet.get("irObstacle") is True),
                "CRITICAL",
                "IR Obstacle Sensor (D8)",
                "Digital=LOW (Obstacle)",
            ),
            "ALCOHOL": (
                bool(packet.get("alcohol_detected")),
                "WARNING",
                "MQ-3 Alcohol Sensor (A1)",
                f"Raw={packet.get('mq3_raw')}",
            ),
            "GAS": (
                bool(packet.get("gas_detected")),
                "WARNING",
                "MQ-135 Gas Sensor (A2)",
                f"Raw={packet.get('mq135_raw')}",
            ),
        }

        to_dispatch = []
        with self.lock:
            for ev_type, (is_active, sev, src, trig) in hazards.items():
                latch = self.hazard_latch.setdefault(ev_type, {"active": False, "last_sent_ts": 0.0})
                if not is_active:
                    latch["active"] = False
                    continue

                if not latch["active"]:
                    latch["active"] = True
                    if not settings["alerts_enabled"]:
                        continue
                    # Cooldown guard prevents rapid retrigger oscillation spam
                    if (now - latch["last_sent_ts"]) < self.event_cooldown_sec:
                        continue
                    latch["last_sent_ts"] = now
                    idem_key = f"HW-{ev_type}-{int(now // self.event_cooldown_sec)}"
                    to_dispatch.append((ev_type, sev, src, trig, idem_key))

        for ev_type, sev, src, trig, idem_key in to_dispatch:
            threading.Thread(
                target=self.dispatch_alert,
                kwargs={
                    "event_type": ev_type,
                    "severity": sev,
                    "sensor_source": src,
                    "trigger_value": trig,
                    "is_test": False,
                    "idempotency_key": idem_key,
                },
                daemon=True,
            ).start()

    def run_test_sms(self, channel_mode, recipient_override=None):
        """
        Execute genuine test SMS for SIM800L, MSG91, or DUAL without fabricating success.
        """
        mode_map = {
            "SIM800L": "FORCE_SIM800L",
            "MSG91": "FORCE_MSG91",
            "DUAL": "DUAL_TEST",
        }
        chosen = mode_map.get(str(channel_mode).upper(), "DUAL_TEST")
        if chosen == "FORCE_SIM800L":
            self.sim800l.probe_modem(timeout=5.5)
        return self.dispatch_alert(
            event_type=f"MANUAL_TEST_{str(channel_mode).upper()}",
            severity="TEST",
            sensor_source="DriverSafe OS Diagnostics",
            trigger_value="Operator Manual Test",
            is_test=True,
            force_mode=chosen,
            recipient_override=recipient_override,
        )

    def get_full_status(self):
        return {
            "sim800l": self.sim800l.get_status(),
            "cloud": self.msg91.get_status(),
            "dual_alert": dict(self.last_dual_state),
            "settings": self.get_settings(),
        }


alert_manager = EmergencyAlertManager()
