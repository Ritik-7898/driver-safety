"""
DriverSafe OS - Hardware Serial & Telematics Communication Service
Author: Team Exhaust (Captain: Ritik Gupta | Member: Pratham Jothe)

Architecture:
  - Non-blocking USB Serial reader daemon for Arduino UNO R3 (115200 Baud)
  - Auto-detection and manual port selection for Windows COM ports
  - Real-time JSON telemetry normalization and validation
  - Dual-layer storage persistence (SQLite WAL + MongoDB Atlas)
  - Server-Sent Events (SSE) broadcast distribution
  - Watchdog heartbeat & connection state machine (CONNECTED, CONNECTING, DISCONNECTED, RECONNECTING, ERROR, NO_DATA)
  - Safety hazard detection and emergency audit trail logging
"""

import threading
import time
import json
import logging
import math
from datetime import datetime

try:
    import serial
    import serial.tools.list_ports
    SERIAL_AVAILABLE = True
except ImportError:
    SERIAL_AVAILABLE = False

import database

logging.basicConfig(level=logging.INFO, format="[%(asctime)s] [%(levelname)s] [%(name)s] %(message)s")
logger = logging.getLogger("DriverSafe-Serial")

SENSOR_HEALTH_ONLINE = "ONLINE"
SENSOR_HEALTH_OFFLINE = "OFFLINE"
SENSOR_HEALTH_STALE = "STALE"
SENSOR_HEALTH_INVALID = "INVALID DATA"
SENSOR_HEALTH_CONNECTING = "CONNECTING"
SENSOR_HEALTH_NOT_CONFIGURED = "NOT CONFIGURED"

# Verified hardware pinout for ESP32 DevKit V1 (primary) with Arduino UNO R3 fallback map
UNO_PIN_MAP = {
    "ir": ("D8", "Digital In (Active-LOW)"),
    "eye": ("A0", "Analog In (0-1023)"),
    "mq3": ("A1", "Analog In (0-1023)"),
    "mq135": ("A2", "Analog In (0-1023)"),
    "vibration": ("D9", "Digital In (Active-HIGH)"),
    "ultrasonic": ("D11 / D12", "Distance Echo (cm)"),
}

SENSOR_SPECS = [
    {
        "key": "ir",
        "name": "IR Sensor",
        "display_name": "Object Detection (IR Sensor)",
        "pin": "GPIO 27",
        "signal_type": "Digital In (Active-LOW, 3.3V)",
        "unit": "state",
        "default_configured": True,
    },
    {
        "key": "eye",
        "name": "Eye Blink Sensor",
        "display_name": "Driver Eye Monitoring (Eye Blink)",
        "pin": "GPIO 34",
        "signal_type": "Analog In (ADC1 0-4095)",
        "unit": "ADC",
        "default_configured": True,
    },
    {
        "key": "mq3",
        "name": "MQ-3",
        "display_name": "Alcohol Detection (MQ-3)",
        "pin": "GPIO 35",
        "signal_type": "Analog In (ADC1 0-4095)",
        "unit": "ADC",
        "default_configured": True,
    },
    {
        "key": "mq135",
        "name": "MQ-135",
        "display_name": "Air Quality (MQ-135)",
        "pin": "GPIO 32",
        "signal_type": "Analog In (ADC1 0-4095)",
        "unit": "ADC",
        "default_configured": True,
    },
    {
        "key": "vibration",
        "name": "SW-420",
        "display_name": "Vibration Detection (SW-420)",
        "pin": "GPIO 26",
        "signal_type": "Digital In (Active-HIGH, 3.3V)",
        "unit": "state",
        "default_configured": True,
    },
    {
        "key": "ultrasonic",
        "name": "Ultrasonic Sensor",
        "display_name": "Obstacle Distance (HC-SR04)",
        "pin": "GPIO 13 / GPIO 14",
        "signal_type": "Distance Echo (cm)",
        "unit": "cm",
        "default_configured": False,
    },
]

class HardwareSerialService:
    def __init__(self, target_baud=115200):
        self.target_baud = target_baud
        self.current_port = None
        self.selected_port = None
        self.ser = None
        self.is_connected = False
        self.connection_state = "DISCONNECTED" # CONNECTED, CONNECTING, DISCONNECTED, RECONNECTING, ERROR
        self.data_state = "NO_DATA"            # LIVE, NO_DATA, STALE, DEVICE_DISCONNECTED
        self.last_packet_time = 0
        self.last_rx_iso = None
        self.last_reading = None
        self.packet_count = 0
        self.invalid_packet_count = 0
        self.recent_invalid_packets = []
        self.available_channels = []
        self.rx_buffer = ""
        self._awaiting_sync = True
        self.error_message = None
        self.manual_disconnect = False

        self.running = False
        self.thread = None
        self.listeners = [] # Callbacks for real-time subscribers (SSE)
        self.lock = threading.RLock()
        self._conn_lock = threading.RLock()

        # Per-sensor health & timeout diagnostics (single monotonic clock source)
        self.active_device_id = "ESP32_DEVKIT_V1"
        self.last_detected_device = None
        self.last_wifi_status = {"enabled": False, "connected": False, "ssid": None, "ip": None, "rssi": None, "mode": "USB_PRIMARY"}
        self.sensor_stale_timeout_ms = 3500
        self.sensor_offline_timeout_ms = 7000
        self.ultrasonic_configured = False
        self.us_danger_cm = 30.0
        self.us_warn_cm = 60.0
        self.last_successful_comm_mono = None
        self.last_successful_comm_iso = None
        self.sensor_tracker = self._init_sensor_tracker()
        self.reload_diagnostics_config()

        # Discrete State Transition Tracker (Prevents redundant 350ms log flooding)
        self.state_tracker = {
            'motor_speed': None,
            'motor_state': None,
            'buzzer_on': None,
            'eye_closed': None,
            'ir_obstacle': None,
            'alcohol_detected': None,
            'gas_detected': None,
            'accident_detected': None,
            'ultrasonic_zone': None,
            'ultrasonic_distance': None,
            'alert': None
        }
        self.activity_logs = []  # Ring buffer of recent discrete hardware events (max 100)

    def add_listener(self, callback):
        """Register a callback for real-time telemetry streaming."""
        with self.lock:
            if callback not in self.listeners:
                self.listeners.append(callback)

    def remove_listener(self, callback):
        """Remove a callback."""
        with self.lock:
            if callback in self.listeners:
                self.listeners.remove(callback)

    def notify_listeners(self, telemetry_data):
        """Broadcast live telemetry to registered listeners."""
        with self.lock:
            callbacks = list(self.listeners)
        for cb in callbacks:
            try:
                cb(telemetry_data)
            except Exception as e:
                logger.debug("Error in listener callback: %s", e)

    def list_ports(self):
        """Scan system COM ports and return descriptive list."""
        if not SERIAL_AVAILABLE:
            return []

        results = []
        try:
            for p in serial.tools.list_ports.comports():
                desc = p.description or ""
                hwid = p.hwid or ""
                is_bluetooth = ("bluetooth" in desc.lower() or "bthenum" in hwid.lower())
                # Match ESP32 (CP210x/CH340/Espressif) & Arduino USB-UART bridges (never match Bluetooth SPP)
                is_esp32 = (not is_bluetooth) and any(k in desc.lower() or k in hwid.lower() for k in [
                    "esp32", "cp210", "silicon labs", "ch340", "ch9102", "vid:pid=10c4", "vid:pid=1a86", "vid:pid=303a"
                ])
                is_arduino = (not is_bluetooth) and (is_esp32 or any(k in desc.lower() or k in hwid.lower() for k in [
                    "arduino", "ftdi", "usb serial", "vid:pid=0403:6001", "vid:pid=2341"
                ]))
                is_active = (self.is_connected and self.current_port == p.device)
                results.append({
                    "port": p.device,
                    "description": desc,
                    "hwid": hwid,
                    "is_esp32": is_esp32,
                    "is_arduino": is_arduino,
                    "is_bluetooth": is_bluetooth,
                    "active": is_active
                })
        except Exception as e:
            logger.error("Error listing COM ports: %s", e)
        return results

    def find_arduino_port(self):
        """Auto-detect Arduino UNO or FTDI/CH340 USB COM port (ignores COM1 and Bluetooth SPP links)."""
        if not SERIAL_AVAILABLE:
            return None

        ports = self.list_ports()
        # 1. Prioritize ports identified as Arduino or USB Serial (excluding COM1 & Bluetooth)
        for p in ports:
            if p["is_arduino"] and not p.get("is_bluetooth") and p["port"].upper() != "COM1":
                return p["port"]

        # 2. Fallback: Any physical non-COM1, non-Bluetooth serial port
        comm_ports = [
            p["port"] for p in ports
            if p["port"].upper() != "COM1" and not p.get("is_bluetooth")
        ]
        if comm_ports:
            return comm_ports[0]

        return None

    def _classify_serial_error(self, port_name, exc):
        """Translate low-level pyserial/Windows errors into clear actionable messages."""
        msg = str(exc)
        low = msg.lower()
        if "access is denied" in low or "permissionerror" in low or "in use" in low or "busy" in low:
            return f"Port {port_name} is already in use or access denied. Close Arduino IDE Serial Monitor or any other app using {port_name}."
        if "filenotfounderror" in low or "could not open port" in low or "does not exist" in low or "cannot find the file" in low:
            return f"Port {port_name} was not found. Verify the Arduino UNO R3 USB cable is securely plugged in."
        return f"Serial error on {port_name}: {msg}"

    def _record_invalid_packet(self, reason, raw_snippet):
        """Log and track malformed/incomplete packets without crashing."""
        self.invalid_packet_count += 1
        snippet = (raw_snippet or "")[:160]
        logger.warning("Invalid serial packet #%d (%s): %s", self.invalid_packet_count, reason, snippet)
        entry = {
            "timestamp": datetime.now().strftime("%H:%M:%S"),
            "reason": reason,
            "snippet": snippet
        }
        self.recent_invalid_packets.insert(0, entry)
        if len(self.recent_invalid_packets) > 15:
            self.recent_invalid_packets.pop()

    def _init_sensor_tracker(self):
        tracker = {}
        for spec in SENSOR_SPECS:
            tracker[spec["key"]] = {
                "key": spec["key"],
                "name": spec["name"],
                "display_name": spec["display_name"],
                "pin": spec["pin"],
                "signal_type": spec["signal_type"],
                "unit": spec["unit"],
                "configured": spec["default_configured"],
                "seen_connected": False,
                "last_received_mono": None,
                "last_received_iso": None,
                "last_valid_mono": None,
                "last_valid_iso": None,
                "last_valid_value": None,
                "last_hb_mono": None,
                "no_echo": False,
                "current_invalid": False,
                "missing_in_latest": False,
                "last_invalid_mono": None,
                "last_invalid_raw": None,
                "last_error_reason": None,
                "error_count": 0,
            }
        return tracker

    def reload_diagnostics_config(self):
        """Sync configurable sensor timeouts & optional-module flags from SQLite config."""
        try:
            cfg = database.get_diagnostics_config()
            all_cfg = database.get_all_config()
            with self.lock:
                self.sensor_stale_timeout_ms = cfg["stale_timeout_ms"]
                self.sensor_offline_timeout_ms = cfg["offline_timeout_ms"]
                self.ultrasonic_configured = bool(cfg["ultrasonic_configured"])
                try:
                    danger = float(all_cfg.get("us_danger_cm", 30))
                    warn = float(all_cfg.get("us_warn_cm", 60))
                    self.us_danger_cm = max(5.0, min(200.0, danger))
                    self.us_warn_cm = max(self.us_danger_cm + 5.0, min(300.0, warn))
                except (TypeError, ValueError):
                    self.us_danger_cm = 30.0
                    self.us_warn_cm = 60.0
                if "ultrasonic" in self.sensor_tracker:
                    self.sensor_tracker["ultrasonic"]["configured"] = (
                        self.ultrasonic_configured or self.sensor_tracker["ultrasonic"]["seen_connected"]
                    )
        except Exception:
            pass

    @staticmethod
    def _validate_analog_value(raw_val, present, max_adc=1023):
        if not present or raw_val is None:
            return False, None, True, "Missing reading (no field in packet)"
        if isinstance(raw_val, bool):
            return False, None, False, f"Invalid boolean for analog ADC ({raw_val})"
        if isinstance(raw_val, str) and not raw_val.strip():
            return False, None, False, "Invalid empty string for analog ADC"
        try:
            fv = float(raw_val)
            if math.isnan(fv) or math.isinf(fv):
                return False, None, False, f"Invalid non-finite ADC reading ({raw_val})"
            iv = int(round(fv))
            if iv < 0 or iv > max_adc:
                return False, None, False, f"Out-of-range ADC reading ({raw_val}; expected 0-{max_adc})"
            return True, iv, False, None
        except (TypeError, ValueError):
            return False, None, False, f"Non-numeric ADC value ({raw_val!r})"

    @staticmethod
    def _validate_binary_value(raw_val, present):
        if not present or raw_val is None:
            return False, None, True, "Missing digital state (no field in packet)"
        if isinstance(raw_val, bool):
            return True, (1 if raw_val else 0), False, None
        if isinstance(raw_val, str):
            stripped = raw_val.strip()
            if not stripped:
                return False, None, False, "Invalid empty binary state"
            raw_val = stripped
        try:
            fv = float(raw_val)
            if math.isnan(fv) or math.isinf(fv):
                return False, None, False, f"Invalid NaN binary state ({raw_val})"
            if fv == 0.0 or fv == 1.0:
                return True, int(fv), False, None
            return False, None, False, f"Invalid binary sensor state ({raw_val}; expected 0 or 1)"
        except (TypeError, ValueError):
            return False, None, False, f"Non-numeric binary sensor state ({raw_val!r})"

    @staticmethod
    def _validate_distance_value(raw_val, connected_flag, allow_zero=False):
        if connected_flag is False and raw_val is None:
            return False, None, True, None
        if raw_val is None:
            return False, None, (not bool(connected_flag)), ("Missing ultrasonic distance while connected" if connected_flag else None)
        if isinstance(raw_val, bool):
            return False, None, False, f"Invalid boolean ultrasonic distance ({raw_val})"
        if isinstance(raw_val, str) and not raw_val.strip():
            return False, None, False, "Invalid empty ultrasonic reading"
        try:
            fv = float(raw_val)
            if math.isnan(fv) or math.isinf(fv):
                return False, None, False, f"Invalid NaN ultrasonic distance ({raw_val})"
            if (fv < 0.0 if allow_zero else fv <= 0.0) or fv > 500.0:
                return False, None, False, f"Invalid ultrasonic distance ({raw_val} cm; expected (0, 500])"
            return True, round(fv, 2), False, None
        except (TypeError, ValueError):
            return False, None, False, f"Non-numeric ultrasonic distance ({raw_val!r})"

    def get_sensor_diagnostics(self, now_mono=None):
        """Return single-time-source diagnostics for all 6 safety sensors & controller link."""
        with self.lock:
            now_m = time.monotonic() if now_mono is None else float(now_mono)
            port_open = bool(self.is_connected and self.ser and getattr(self.ser, 'is_open', False))
            conn_state = str(self.connection_state or "DISCONNECTED").upper()
            d_state = str(self.data_state or "NO_DATA").upper()
            stale_ms = int(self.sensor_stale_timeout_ms)
            offline_ms = int(self.sensor_offline_timeout_ms)

            sensors_out = []
            counts = {
                "total_configured": 0,
                "online": 0,
                "offline": 0,
                "stale": 0,
                "invalid_data": 0,
                "connecting": 0,
                "not_configured": 0,
            }

            for spec in SENSOR_SPECS:
                key = spec["key"]
                tr = self.sensor_tracker[key]
                is_configured = (
                    (self.ultrasonic_configured or tr["seen_connected"] or tr["current_invalid"])
                    if key == "ultrasonic" else True
                )
                age_ms = (
                    max(0, round((now_m - tr["last_valid_mono"]) * 1000))
                    if tr["last_valid_mono"] is not None else None
                )

                if not is_configured:
                    h_state = SENSOR_HEALTH_NOT_CONFIGURED
                    timeout_status = "Not Configured"
                    counts["not_configured"] += 1
                else:
                    counts["total_configured"] += 1
                    if conn_state in ("CONNECTING", "RECONNECTING") or (
                        port_open and d_state == "NO_DATA" and tr["last_valid_mono"] is None and not tr["current_invalid"]
                    ):
                        h_state = SENSOR_HEALTH_CONNECTING
                        timeout_status = "Awaiting First Packet"
                        counts["connecting"] += 1
                    elif not port_open or conn_state in ("DISCONNECTED", "ERROR") or d_state == "DEVICE_DISCONNECTED":
                        h_state = SENSOR_HEALTH_OFFLINE
                        timeout_status = "Controller USB Disconnected"
                        counts["offline"] += 1
                    elif tr["current_invalid"]:
                        h_state = SENSOR_HEALTH_INVALID
                        timeout_status = tr["last_error_reason"] or "Invalid Sensor Payload"
                        counts["invalid_data"] += 1
                    elif tr.get("no_echo"):
                        hb_mono = tr.get("last_hb_mono") if tr.get("last_hb_mono") is not None else tr["last_valid_mono"]
                        if hb_mono is None:
                            h_state = SENSOR_HEALTH_OFFLINE
                            timeout_status = "Missing From Active Stream"
                            counts["offline"] += 1
                        else:
                            hb_age_ms = max(0, round((now_m - hb_mono) * 1000))
                            if hb_age_ms >= offline_ms:
                                h_state = SENSOR_HEALTH_OFFLINE
                                timeout_status = f"Timed Out ({round(hb_age_ms / 1000.0, 1)}s >= {round(offline_ms / 1000.0, 1)}s)"
                                counts["offline"] += 1
                            elif d_state == "STALE" or hb_age_ms >= stale_ms:
                                h_state = SENSOR_HEALTH_STALE
                                timeout_status = f"Stale Timeout ({round(hb_age_ms / 1000.0, 1)}s >= {round(stale_ms / 1000.0, 1)}s)"
                                counts["stale"] += 1
                            else:
                                h_state = SENSOR_HEALTH_ONLINE
                                timeout_status = f"No Echo / Out of Range ({hb_age_ms}ms ago)"
                                counts["online"] += 1
                    elif tr["last_valid_mono"] is None:
                        h_state = SENSOR_HEALTH_OFFLINE
                        timeout_status = "Missing From Active Stream"
                        counts["offline"] += 1
                    else:
                        wall_age_ms = (
                            max(0, round((time.time() - self.last_packet_time) * 1000))
                            if d_state == "STALE" and self.last_packet_time > 0
                            else 0
                        )
                        eff_age_ms = max(age_ms, wall_age_ms) if d_state == "STALE" else age_ms
                        if eff_age_ms >= offline_ms:
                            h_state = SENSOR_HEALTH_OFFLINE
                            timeout_status = f"Timed Out ({round(eff_age_ms / 1000.0, 1)}s >= {round(offline_ms / 1000.0, 1)}s)"
                            counts["offline"] += 1
                        elif d_state == "STALE" or tr["missing_in_latest"] or eff_age_ms >= stale_ms:
                            h_state = SENSOR_HEALTH_STALE
                            timeout_status = (
                                "Missing in Latest Frame"
                                if (tr["missing_in_latest"] and d_state != "STALE" and eff_age_ms < stale_ms)
                                else f"Stale Timeout ({round(eff_age_ms / 1000.0, 1)}s >= {round(stale_ms / 1000.0, 1)}s)"
                            )
                            counts["stale"] += 1
                        else:
                            h_state = SENSOR_HEALTH_ONLINE
                            timeout_status = f"Fresh ({eff_age_ms}ms ago)"
                            counts["online"] += 1

                use_uno_pins = (self.last_detected_device == "ARDUINO_UNO_R3")
                eff_pin, eff_sig = UNO_PIN_MAP.get(key, (spec["pin"], spec["signal_type"])) if use_uno_pins else (spec["pin"], spec["signal_type"])

                sensors_out.append({
                    "key": key,
                    "name": spec["name"],
                    "display_name": spec["display_name"],
                    "pin": eff_pin,
                    "signal_type": eff_sig,
                    "unit": spec["unit"],
                    "configured": bool(is_configured),
                    "health_state": h_state,
                    "no_echo": bool(tr.get("no_echo")),
                    "last_received_iso": tr["last_received_iso"],
                    "last_valid_iso": tr["last_valid_iso"],
                    "last_valid_value": tr["last_valid_value"],
                    "age_ms": age_ms,
                    "timeout_status": timeout_status,
                    "is_timed_out": h_state in (SENSOR_HEALTH_STALE, SENSOR_HEALTH_OFFLINE),
                    "error_count": tr["error_count"],
                    "last_error_reason": tr["last_error_reason"],
                    "last_invalid_raw": tr["last_invalid_raw"],
                })

            denom = counts["total_configured"]
            avail_pct = round((counts["online"] / denom) * 100.0, 1) if denom > 0 else 0.0
            counts["availability_pct"] = avail_pct
            counts["last_successful_comm_iso"] = self.last_successful_comm_iso

            return {
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "server_monotonic_ms": round(now_m * 1000),
                "arduino_link": {
                    "connected": port_open,
                    "connection_state": conn_state,
                    "data_state": d_state,
                    "port": self.current_port if self.is_connected else (self.selected_port or "COM5"),
                    "baud_rate": self.target_baud,
                    "valid_packets": self.packet_count,
                    "invalid_packets": self.invalid_packet_count,
                    "last_rx_iso": self.last_rx_iso,
                },
                "config": {
                    "stale_timeout_ms": stale_ms,
                    "offline_timeout_ms": offline_ms,
                    "ultrasonic_configured": self.ultrasonic_configured,
                },
                "summary": counts,
                "sensors": sensors_out,
            }

    def connect_to_port(self, port_name, baud_rate=None):
        """Manually connect to a specific COM port (prevents duplicate connections and races)."""
        if not SERIAL_AVAILABLE:
            return False, "pyserial is not installed"

        baud = int(baud_rate or self.target_baud)

        with self._conn_lock:
            # Prevent duplicate connections if already open on the same port & baud
            if self.is_connected and self.ser and self.ser.is_open and self.current_port == port_name and self.target_baud == baud:
                return True, f"Already connected to {port_name} at {baud} baud"

            with self.lock:
                self.manual_disconnect = False
                self.selected_port = port_name
                self.target_baud = baud
                self.connection_state = "CONNECTING"
                self.error_message = None

            logger.info("Connecting to requested port %s @ %d baud...", port_name, baud)
            # Close existing connection if switching ports or baud
            if self.ser:
                try:
                    if self.ser.is_open:
                        self.ser.close()
                except Exception:
                    pass
                self.ser = None

            try:
                ser_conn = serial.Serial(port_name, baud, timeout=0.25)
                time.sleep(2.4) # Allow Arduino UNO R3 bootloader + setup() to complete before flushing
                self.rx_buffer = ""
                self._awaiting_sync = True
                try:
                    ser_conn.reset_input_buffer()
                except Exception:
                    pass
                self.ser = ser_conn
                self.current_port = port_name
                self.is_connected = True
                self.connection_state = "CONNECTED"
                self.data_state = "NO_DATA" # Port open; awaiting first valid NDJSON packet
                self.error_message = None
            except Exception as e:
                err_msg = self._classify_serial_error(port_name, e)
                self.is_connected = False
                self.ser = None
                self.connection_state = "ERROR"
                self.data_state = "DEVICE_DISCONNECTED"
                self.error_message = err_msg
                logger.error("Failed to connect to %s: %s", port_name, err_msg)
                return False, err_msg

        database.update_device_status(self.active_device_id, 'ONLINE', port=port_name)
        self._add_activity_log("HARDWARE", "INFO", f"Serial port {port_name} opened @ {baud} baud ({self.active_device_id}; awaiting valid telemetry)", 0, "STANDBY", "NORMAL")
        logger.info("Connected to %s successfully @ %d baud.", port_name, baud)
        return True, f"Connected to {port_name} at {baud} baud"

    def disconnect_port(self):
        """Manually disconnect and close COM port."""
        with self._conn_lock:
            with self.lock:
                self.manual_disconnect = True
                self.is_connected = False
                self.connection_state = "DISCONNECTED"
                self.data_state = "DEVICE_DISCONNECTED"
                self.rx_buffer = ""
                ser_ref = self.ser
                self.ser = None
                self.current_port = None
            if ser_ref:
                try:
                    if ser_ref.is_open:
                        ser_ref.close()
                except Exception:
                    pass
        database.update_device_status(self.active_device_id, 'OFFLINE')
        self._add_activity_log("HARDWARE", "INFO", "Hardware serial port disconnected by user", 0, "STANDBY", "NORMAL")
        logger.info("Hardware serial port disconnected by user.")
        return True, "Disconnected successfully"

    def start(self):
        """Start the background serial listener thread."""
        if not SERIAL_AVAILABLE:
            logger.warning("pyserial is not available. Hardware Serial service running in standby.")
            return

        if self.running:
            return

        self.running = True
        self.thread = threading.Thread(target=self._run_loop, name="DriverSafe-Serial-Thread", daemon=True)
        self.thread.start()
        logger.info("Hardware Serial listener service started.")

    def stop(self):
        """Stop serial listener service."""
        self.running = False
        self.disconnect_port()
        logger.info("Hardware Serial listener service stopped.")

    def _run_loop(self):
        """Main serial polling loop with NDJSON chunk buffering and safe reconnect."""
        while self.running:
            # 1. Automatic connection if disconnected and not manually stopped
            if not self.is_connected and not self.manual_disconnect:
                if self._conn_lock.acquire(blocking=False):
                    target_port = None
                    try:
                        if not self.is_connected and not self.manual_disconnect:
                            target_port = self.selected_port or self.find_arduino_port()
                            if target_port:
                                self.connection_state = "CONNECTING"
                                logger.info("Auto-connecting to Arduino on %s @ %d baud...", target_port, self.target_baud)
                                ser_conn = serial.Serial(target_port, self.target_baud, timeout=0.25)
                                time.sleep(2.4) # Allow Arduino UNO R3 bootloader + setup() to complete
                                self.rx_buffer = ""
                                self._awaiting_sync = True
                                try:
                                    ser_conn.reset_input_buffer()
                                except Exception:
                                    pass
                                self.ser = ser_conn
                                self.current_port = target_port
                                self.is_connected = True
                                self.connection_state = "CONNECTED"
                                self.data_state = "NO_DATA"
                                self.error_message = None
                                database.update_device_status(self.active_device_id, 'ONLINE', port=target_port)
                                logger.info("Auto-connected to controller on %s @ %d baud.", target_port, self.target_baud)
                            else:
                                self.connection_state = "DISCONNECTED"
                                self.data_state = "DEVICE_DISCONNECTED"
                                self.error_message = "No ESP32 / USB serial controller detected (expected COM5). Verify USB cable is plugged in."
                                database.update_device_status(self.active_device_id, 'OFFLINE')
                    except Exception as e:
                        err_msg = self._classify_serial_error(target_port or "COM5", e)
                        logger.warning("Auto-connect error on %s: %s", target_port or "COM5", err_msg)
                        self.is_connected = False
                        self.ser = None
                        self.connection_state = "DISCONNECTED"
                        self.data_state = "DEVICE_DISCONNECTED"
                        self.error_message = err_msg
                        database.update_device_status(self.active_device_id, 'OFFLINE')
                    finally:
                        self._conn_lock.release()
                if not self.is_connected:
                    time.sleep(2.5)
                    continue

            # 2. Read incoming serial chunks and extract complete newline-terminated NDJSON packets
            ser_ref = self.ser
            if self.is_connected and ser_ref and ser_ref.is_open:
                try:
                    waiting = ser_ref.in_waiting
                    if waiting > 0:
                        raw_bytes = ser_ref.read(waiting)
                        chunk = raw_bytes.decode('utf-8', errors='ignore')
                        if chunk:
                            self.rx_buffer += chunk
                            if len(self.rx_buffer) > 8192:
                                self._record_invalid_packet("RX buffer overflow (no newline)", self.rx_buffer[-120:])
                                self.rx_buffer = ""
                            while '\n' in self.rx_buffer:
                                line, self.rx_buffer = self.rx_buffer.split('\n', 1)
                                cleaned = line.strip()
                                if not cleaned:
                                    # Ignore empty or whitespace-only lines cleanly
                                    continue
                                if self._awaiting_sync:
                                    self._awaiting_sync = False
                                    if not cleaned.lstrip('\x00').startswith('{'):
                                        # Discard partial line fragment from mid-stream port open
                                        continue
                                self._handle_raw_packet(cleaned)
                    else:
                        time.sleep(0.02)

                    # Watchdog: Separate device connection from telemetry freshness
                    now = time.time()
                    stale_sec = max(1.0, float(self.sensor_stale_timeout_ms) / 1000.0)
                    if self.last_packet_time > 0 and (now - self.last_packet_time > stale_sec):
                        if self.data_state == "LIVE":
                            self.data_state = "STALE"
                            with self.lock:
                                self.last_reading = None
                            logger.warning("Telemetry stalled (>%.1fs). Cleared stale reading and marked data_state as STALE.", stale_sec)

                    # Check USB bus presence if no packet for > 5.0 seconds
                    if self.last_packet_time > 0 and (now - self.last_packet_time > 5.0):
                        available_ports = [p["port"] for p in self.list_ports()]
                        if self.current_port not in available_ports:
                            logger.warning("COM port %s disconnected from USB bus.", self.current_port)
                            self.is_connected = False
                            self.connection_state = "RECONNECTING"
                            self.data_state = "DEVICE_DISCONNECTED"
                            self.error_message = f"USB device on {self.current_port} disconnected. Attempting reconnect..."
                            self._add_activity_log("HARDWARE", "CRITICAL", f"Arduino USB disconnected from {self.current_port}", 0, "STANDBY", "DISCONNECTED")
                            try:
                                self.ser.close()
                            except Exception:
                                pass
                            self.ser = None
                            database.update_device_status('ARDUINO_UNO_R3', 'OFFLINE')

                except Exception as e:
                    err_msg = self._classify_serial_error(self.current_port or "COM5", e)
                    logger.warning("Serial read error on %s: %s", self.current_port, err_msg)
                    self.is_connected = False
                    self.connection_state = "RECONNECTING" if not self.manual_disconnect else "ERROR"
                    self.data_state = "DEVICE_DISCONNECTED"
                    self.error_message = err_msg
                    if self.ser:
                        try:
                            self.ser.close()
                        except Exception:
                            pass
                    self.ser = None
                    database.update_device_status('ARDUINO_UNO_R3', 'OFFLINE')
                    time.sleep(2.0)
            else:
                time.sleep(0.5)

    def _handle_raw_packet(self, line):
        """Validate and ingest incoming NDJSON packet from firmware without fabricating missing fields."""
        if not line:
            return
        cleaned = line.lstrip('\x00').strip()
        if not cleaned:
            return
        if not cleaned.startswith('{') or not cleaned.endswith('}'):
            self._record_invalid_packet("Incomplete or non-JSON frame", cleaned)
            return

        try:
            packet = json.loads(cleaned)
        except json.JSONDecodeError as je:
            self._record_invalid_packet(f"JSONDecodeError: {je.msg}", cleaned)
            return

        if not isinstance(packet, dict):
            self._record_invalid_packet("JSON root is not an object", cleaned)
            return

        if packet.get('is_simulated') in (1, True, '1', 'true', 'True'):
            self._record_invalid_packet("Rejected simulated payload", cleaned)
            return

        # Check for ping/command responses and SIM800L GSM AT engine responses (not telemetry frames)
        if packet.get('type') == 'gsm_status':
            import sms_service
            sms_service.alert_manager.sim800l.on_firmware_gsm_status(packet)
            self._add_activity_log("GSM", "INFO", f"SIM800L Probe: {packet.get('raw', 'checked')}", 0, self.last_reading.get('motor_state', 'STANDBY') if self.last_reading else 'STANDBY', "NORMAL")
            return

        if packet.get('type') == 'gsm_sms_result':
            import sms_service
            sms_service.alert_manager.sim800l.on_firmware_sms_result(packet)
            sev = "INFO" if packet.get('ok') else "WARN"
            self._add_activity_log("GSM_SMS", sev, f"SIM800L SMS {packet.get('status')}: {packet.get('raw') or packet.get('error', '')}", 0, self.last_reading.get('motor_state', 'STANDBY') if self.last_reading else 'STANDBY', "NORMAL")
            return

        if packet.get('status') in ('PONG', 'OK') or packet.get('type') == 'config':
            logger.info("Received Arduino command response: %s", packet)
            self._add_activity_log("HARDWARE", "INFO", f"Arduino command ACK: {json.dumps(packet)}", 0, self.last_reading.get('motor_state', 'STANDBY') if self.last_reading else 'STANDBY', "NORMAL")
            return

        # Normalize packet supporting nested schema (sensors, motor, buzzer, event) and flat keys
        sensors_obj = packet.get('sensors') if isinstance(packet.get('sensors'), dict) else {}
        ir_obj = sensors_obj.get('ir') if isinstance(sensors_obj.get('ir'), dict) else {}
        eye_obj = sensors_obj.get('eye') if isinstance(sensors_obj.get('eye'), dict) else {}
        mq3_obj = sensors_obj.get('mq3') if isinstance(sensors_obj.get('mq3'), dict) else {}
        mq135_obj = sensors_obj.get('mq135') if isinstance(sensors_obj.get('mq135'), dict) else {}
        vib_obj = sensors_obj.get('vibration') if isinstance(sensors_obj.get('vibration'), dict) else {}
        motor_obj = packet.get('motor') if isinstance(packet.get('motor'), dict) else {}
        buzzer_obj = packet.get('buzzer') if isinstance(packet.get('buzzer'), dict) else {}
        event_obj = packet.get('event') if isinstance(packet.get('event'), dict) else {}

        def _parse_int_range(val, min_v, max_v):
            if val is None or isinstance(val, bool):
                return None
            try:
                num = float(val)
                if num != num or math.isinf(num):  # NaN / Inf
                    return None
                iv = int(round(num))
                return iv if min_v <= iv <= max_v else None
            except (TypeError, ValueError):
                return None

        def _parse_float_range(val, min_v, max_v):
            if val is None or isinstance(val, bool):
                return None
            try:
                fv = float(val)
                if fv != fv or math.isinf(fv):  # NaN / Inf
                    return None
                return round(fv, 2) if min_v <= fv <= max_v else None
            except (TypeError, ValueError):
                return None

        def _pick_raw_key(pairs):
            for obj, key in pairs:
                if isinstance(obj, dict) and key in obj:
                    return True, obj[key]
            return False, None

        now_mono = time.monotonic()
        now_iso = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        channel_errors = {}
        raw_inputs = {}

        # Controller architecture detection (ESP32 12-bit ADC 0-4095 vs UNO 10-bit ADC 0-1023)
        dev_raw = str(packet.get('device') or packet.get('device_id') or packet.get('deviceId') or '').upper()
        if 'ESP32' in dev_raw or packet.get('adc_max') == 4095 or packet.get('adc_bits') == 12:
            is_esp32 = True
            self.last_detected_device = 'ESP32_DEVKIT_V1'
            self.active_device_id = 'ESP32_DEVKIT_V1'
        elif 'UNO' in dev_raw or 'ARDUINO' in dev_raw:
            is_esp32 = False
            self.last_detected_device = 'ARDUINO_UNO_R3'
            self.active_device_id = 'ARDUINO_UNO_R3'
        else:
            is_esp32 = (self.last_detected_device == 'ESP32_DEVKIT_V1')
        adc_max = 4095 if is_esp32 else 1023

        # 1. Eye Blink Sensor (GPIO 34 on ESP32 / A0 on UNO — 0 itself IS valid!)
        eye_present, eye_raw_candidate = _pick_raw_key([
            (eye_obj, 'raw'), (packet, 'eye_value'), (packet, 'eyeRaw'), (packet, 'eye_raw')
        ])
        eye_status_in = packet.get('eye_status') or eye_obj.get('eyeState') or packet.get('eye_state')
        eye_ok, eye_raw, eye_missing, eye_err = self._validate_analog_value(eye_raw_candidate, eye_present, max_adc=adc_max)
        if eye_present:
            raw_inputs['eye_raw'] = eye_raw_candidate
        if not eye_ok and not eye_missing:
            channel_errors['eye'] = eye_err
        if eye_raw is None and eye_status_in not in ('OPEN', 'CLOSED', 'PROLONGED CLOSURE'):
            eye_closed = None
            eye_state_str = "INVALID_DATA" if (not eye_missing and eye_err) else "NO_DATA"
        else:
            eye_closed = bool(eye_status_in in ('CLOSED', 'PROLONGED CLOSURE') or eye_obj.get('status') == 'ACTIVE' or packet.get('eyeClosed') is True)
            eye_state_str = 'PROLONGED CLOSURE' if str(eye_status_in or '').upper() == 'PROLONGED CLOSURE' else ('CLOSED' if eye_closed else 'OPEN')
        eye_closure_ms_val = _parse_int_range(packet.get('eye_closure_ms', eye_obj.get('closureMs')), 0, 600000) or 0

        # 2. IR Obstacle Sensor (D8 — Binary 0/1; 0 IS valid CLEAR!)
        ir_present, ir_bin_candidate = _pick_raw_key([
            (ir_obj, 'obstacleDetected'), (packet, 'ir_obstacle'), (packet, 'irObstacle'), (ir_obj, 'raw'), (packet, 'irRaw'), (packet, 'ir_raw')
        ])
        ir_raw_present, ir_raw_candidate = _pick_raw_key([
            (ir_obj, 'raw'), (packet, 'irRaw'), (packet, 'ir_raw')
        ])
        ir_raw = _parse_int_range(ir_raw_candidate, 0, 1023)
        ir_status_in = packet.get('ir_status') or ir_obj.get('status')
        if ir_present and ir_bin_candidate is not None:
            ir_ok, ir_obstacle, ir_missing, ir_err = self._validate_binary_value(ir_bin_candidate, True)
            raw_inputs['ir_obstacle'] = ir_bin_candidate
            if not ir_ok and not ir_missing:
                channel_errors['ir'] = ir_err
        elif ir_status_in in ('OBSTACLE', 'ACTIVE', 'CLEAR'):
            ir_ok, ir_missing, ir_err = True, False, None
            ir_obstacle = 1 if ir_status_in in ('OBSTACLE', 'ACTIVE') else 0
        elif ir_status_in is not None:
            ir_ok, ir_obstacle, ir_missing, ir_err = False, None, False, f"Invalid IR status ({ir_status_in!r})"
            channel_errors['ir'] = ir_err
        else:
            ir_ok, ir_obstacle, ir_missing, ir_err = False, None, True, "Missing IR field"
        ir_status_str = 'INVALID_DATA' if (not ir_missing and ir_err) else ('OBSTACLE' if ir_obstacle == 1 else ('CLEAR' if ir_obstacle == 0 else "NO_DATA"))

        # 3. MQ-3 Alcohol Sensor (GPIO 35 on ESP32 / A1 on UNO)
        mq3_present, mq3_raw_candidate = _pick_raw_key([
            (mq3_obj, 'raw'), (packet, 'alcohol_value'), (packet, 'mq3Raw'), (packet, 'mq3_raw')
        ])
        mq3_ok, mq3_raw, mq3_missing, mq3_err = self._validate_analog_value(mq3_raw_candidate, mq3_present, max_adc=adc_max)
        if mq3_present:
            raw_inputs['mq3_raw'] = mq3_raw_candidate
        if not mq3_ok and not mq3_missing:
            channel_errors['mq3'] = mq3_err
        mq3_st_in = str(packet.get('alcohol_status') or mq3_obj.get('status') or '').upper().strip()
        if mq3_raw is None and packet.get('alcohol_status') is None:
            alcohol_detected = None
            alcohol_status_str = "INVALID_DATA" if (not mq3_missing and mq3_err) else "NO_DATA"
        else:
            if mq3_obj.get('alcoholDetected') is not None:
                alcohol_detected = bool(mq3_obj.get('alcoholDetected'))
            elif 'alcohol_detected' in packet or 'alcoholDetected' in packet:
                alcohol_detected = bool(packet.get('alcohol_detected') if 'alcohol_detected' in packet else packet.get('alcoholDetected'))
            elif mq3_st_in in ('DETECTED', 'ACTIVE', 'NORMAL', 'CLEAR'):
                alcohol_detected = mq3_st_in in ('DETECTED', 'ACTIVE')
            else:
                alcohol_detected = bool(mq3_raw is not None and mq3_raw >= (1600 if is_esp32 else 400))
            alcohol_status_str = 'ACTIVE' if alcohol_detected else 'NORMAL'

        # 4. MQ-135 Air Quality Sensor (GPIO 32 on ESP32 / A2 on UNO)
        mq135_present, mq135_raw_candidate = _pick_raw_key([
            (mq135_obj, 'raw'), (packet, 'gas_value'), (packet, 'mq135Raw'), (packet, 'mq135_raw')
        ])
        mq135_ok, mq135_raw, mq135_missing, mq135_err = self._validate_analog_value(mq135_raw_candidate, mq135_present, max_adc=adc_max)
        if mq135_present:
            raw_inputs['mq135_raw'] = mq135_raw_candidate
        if not mq135_ok and not mq135_missing:
            channel_errors['mq135'] = mq135_err
        mq135_st_in = str(packet.get('gas_status') or mq135_obj.get('status') or '').upper().strip()
        if mq135_raw is None and packet.get('gas_status') is None:
            gas_detected = None
            gas_status_str = "INVALID_DATA" if (not mq135_missing and mq135_err) else "NO_DATA"
        else:
            if mq135_obj.get('gasDetected') is not None:
                gas_detected = bool(mq135_obj.get('gasDetected'))
            elif 'gas_detected' in packet or 'gasDetected' in packet:
                gas_detected = bool(packet.get('gas_detected') if 'gas_detected' in packet else packet.get('gasDetected'))
            elif mq135_st_in in ('DETECTED', 'ACTIVE', 'NORMAL', 'CLEAR'):
                gas_detected = mq135_st_in in ('DETECTED', 'ACTIVE')
            else:
                gas_detected = bool(mq135_raw is not None and mq135_raw >= (1600 if is_esp32 else 400))
            gas_status_str = 'ACTIVE' if gas_detected else 'NORMAL'

        # 5. SW-420 Vibration Sensor (D9 — Digital 0/1; 0 IS valid STABLE!)
        vib_present, vib_raw_candidate = _pick_raw_key([
            (vib_obj, 'raw'), (packet, 'vibrationRaw'), (packet, 'vibration_raw'), (packet, 'accidentDetected')
        ])
        vib_status_in = packet.get('vibration_status') or vib_obj.get('status')
        if vib_present and vib_raw_candidate is not None:
            vib_ok, vib_raw, vib_missing, vib_err = self._validate_binary_value(vib_raw_candidate, True)
            raw_inputs['vibration_raw'] = vib_raw_candidate
            if not vib_ok and not vib_missing:
                channel_errors['vibration'] = vib_err
        elif vib_status_in in ('IMPACT', 'ACTIVE', 'STABLE'):
            vib_ok, vib_missing, vib_err = True, False, None
            vib_raw = 1 if vib_status_in in ('IMPACT', 'ACTIVE') else 0
        elif vib_status_in is not None:
            vib_ok, vib_raw, vib_missing, vib_err = False, None, False, f"Invalid SW-420 state ({vib_status_in!r})"
            channel_errors['vibration'] = vib_err
        else:
            vib_ok, vib_raw, vib_missing, vib_err = False, None, True, "Missing SW-420 field"

        if vib_raw is None and vib_obj.get('accidentDetected') is None and vib_status_in not in ('IMPACT', 'ACTIVE', 'STABLE'):
            accident_detected = None
            vib_status_str = "INVALID_DATA" if (not vib_missing and vib_err) else "NO_DATA"
        else:
            accident_detected = bool(vib_obj.get('accidentDetected') is True or vib_status_in in ('IMPACT', 'ACTIVE') or packet.get('accidentDetected') is True or vib_raw == 1)
            vib_status_str = 'IMPACT' if accident_detected else 'STABLE'

        # 6. Optional Ultrasonic Sensor HC-SR04 (TRIG D11 / ECHO D12)
        us_obj = packet.get('ultrasonic') if isinstance(packet.get('ultrasonic'), dict) else {}
        us_present, us_dist_candidate = _pick_raw_key([
            (us_obj, 'distance_cm'), (packet, 'ultrasonic_distance'), (packet, 'ultrasonicDistance')
        ])
        us_status_present, us_status_candidate = _pick_raw_key([
            (us_obj, 'status'), (packet, 'ultrasonic_status'), (packet, 'ultrasonicStatus')
        ])
        us_obs_present, us_obs_candidate = _pick_raw_key([
            (us_obj, 'obstacle'), (us_obj, 'obstacle_detected'),
            (packet, 'ultrasonic_obstacle'), (packet, 'ultrasonicObstacle')
        ])
        us_status_raw = (
            str(us_status_candidate).strip().upper().replace('-', '_').replace(' ', '_')
            if us_status_present and us_status_candidate is not None and str(us_status_candidate).strip()
            else None
        )
        no_echo_tokens = {'NO_ECHO', 'NOECHO', 'OUT_OF_RANGE', 'OUTOFRANGE', 'TIMEOUT', 'MAX_RANGE', 'NO_TARGET'}
        invalid_us_tokens = {'INVALID', 'INVALID_RANGE', 'BAD_ECHO', 'ERROR'}
        offline_us_tokens = {'OFFLINE', 'DISCONNECTED', 'NOT_CONNECTED', 'NOT_CONFIGURED'}
        valid_zone_tokens = {'CRITICAL', 'DANGER', 'WARNING', 'WARN', 'SAFE', 'NORMAL', 'OK', 'CLEAR'}

        us_obs_bool = None
        if us_obs_present and us_obs_candidate is not None:
            if isinstance(us_obs_candidate, bool):
                us_obs_bool = us_obs_candidate
            elif isinstance(us_obs_candidate, (int, float)) and us_obs_candidate in (0, 1):
                us_obs_bool = bool(int(us_obs_candidate))
            elif isinstance(us_obs_candidate, str) and us_obs_candidate.strip().lower() in ('1', 'true', 'yes', '0', 'false', 'no'):
                us_obs_bool = us_obs_candidate.strip().lower() in ('1', 'true', 'yes')

        us_no_echo = bool(us_status_raw in no_echo_tokens or us_status_raw in invalid_us_tokens)
        if us_status_raw in offline_us_tokens or us_obj.get('connected') is False:
            us_flag = False
            us_no_echo = False
            us_ok, us_dist, us_missing, us_err = False, None, True, None
        elif us_no_echo:
            us_flag = True
            us_ok, us_dist, us_missing, us_err = False, None, False, None
            if us_present:
                raw_inputs['ultrasonic_distance'] = us_dist_candidate
            if us_status_raw:
                raw_inputs['ultrasonic_status'] = us_status_raw
        else:
            us_flag = us_obj.get('connected') if 'connected' in us_obj else (
                True if (
                    (us_present and us_dist_candidate is not None)
                    or (us_status_raw in valid_zone_tokens)
                ) else False
            )
            allow_zero_cm = bool(us_status_raw in valid_zone_tokens or us_obs_bool is True)
            us_ok, us_dist, us_missing, us_err = self._validate_distance_value(
                us_dist_candidate if us_present else None,
                us_flag,
                allow_zero=allow_zero_cm
            )
            if us_present and us_flag:
                raw_inputs['ultrasonic_distance'] = us_dist_candidate
            if us_status_raw:
                raw_inputs['ultrasonic_status'] = us_status_raw
            if not us_ok and not us_missing:
                channel_errors['ultrasonic'] = us_err

        us_connected = bool(us_flag is True and us_ok and us_dist is not None)
        us_channel_active = bool(us_connected or us_no_echo)
        if us_obs_bool is not None:
            raw_inputs['ultrasonic_obstacle'] = us_obs_bool

        if us_no_echo:
            us_zone = 'INVALID' if us_status_raw in invalid_us_tokens else 'NO_ECHO'
            us_obstacle = bool(us_obs_bool) if us_obs_bool is not None else False
        elif us_connected:
            if us_dist <= self.us_danger_cm:
                us_zone = 'CRITICAL'
            elif us_dist <= self.us_warn_cm:
                us_zone = 'WARNING'
            else:
                us_zone = 'SAFE'
            us_obstacle = us_obs_bool if us_obs_bool is not None else bool(us_dist <= self.us_warn_cm)
        else:
            us_zone = 'INVALID' if 'ultrasonic' in channel_errors else 'OFFLINE'
            us_obstacle = us_obs_bool if us_obs_bool is not None else None

        # Reject unrelated non-telemetry JSON objects cleanly before mutating sensor tracker
        has_telemetry_shape = bool(raw_inputs) or any(
            k in packet for k in (
                'sensors', 'eye_value', 'eye_raw', 'eyeRaw',
                'alcohol_value', 'mq3_raw', 'mq3Raw',
                'gas_value', 'mq135_raw', 'mq135Raw',
                'ir_status', 'ir_obstacle', 'irObstacle',
                'vibration_raw', 'vibrationRaw', 'vibration_status',
                'ultrasonic', 'ultrasonic_distance', 'ultrasonic_status', 'ultrasonic_obstacle'
            )
        )
        if not has_telemetry_shape:
            self._record_invalid_packet("Missing required sensor telemetry fields", cleaned)
            return

        # Update per-sensor health tracker using single monotonic clock
        with self.lock:
            def _apply_sensor_sample(s_key, is_ok, val, is_miss, err_msg, is_no_echo=False):
                tr = self.sensor_tracker[s_key]
                tr["last_received_mono"] = now_mono
                tr["last_received_iso"] = now_iso
                if s_key == "ultrasonic" and (us_flag is True or is_no_echo or (not is_miss and err_msg)):
                    tr["seen_connected"] = True
                    tr["configured"] = True
                if is_no_echo:
                    tr["no_echo"] = True
                    tr["last_hb_mono"] = now_mono
                    tr["current_invalid"] = False
                    tr["missing_in_latest"] = False
                    tr["last_error_reason"] = None
                    tr["last_invalid_raw"] = None
                elif is_ok and val is not None:
                    tr["no_echo"] = False
                    tr["last_hb_mono"] = now_mono
                    tr["last_valid_mono"] = now_mono
                    tr["last_valid_iso"] = now_iso
                    tr["last_valid_value"] = val
                    tr["current_invalid"] = False
                    tr["missing_in_latest"] = False
                    tr["last_error_reason"] = None
                    tr["last_invalid_raw"] = None
                elif not is_miss and err_msg:
                    tr["no_echo"] = False
                    tr["current_invalid"] = True
                    tr["missing_in_latest"] = False
                    tr["last_invalid_mono"] = now_mono
                    tr["last_invalid_raw"] = str(raw_inputs.get(
                        {"eye": "eye_raw", "ir": "ir_obstacle", "mq3": "mq3_raw", "mq135": "mq135_raw", "vibration": "vibration_raw", "ultrasonic": "ultrasonic_distance"}[s_key]
                    ))[:48]
                    tr["last_error_reason"] = err_msg
                    tr["error_count"] += 1
                else:
                    tr["no_echo"] = False
                    tr["current_invalid"] = False
                    tr["missing_in_latest"] = True

            _apply_sensor_sample("eye", eye_raw is not None, eye_raw, eye_missing, eye_err)
            _apply_sensor_sample("ir", ir_obstacle is not None, ir_obstacle, ir_missing, ir_err)
            _apply_sensor_sample("mq3", mq3_raw is not None, mq3_raw, mq3_missing, mq3_err)
            _apply_sensor_sample("mq135", mq135_raw is not None, mq135_raw, mq135_missing, mq135_err)
            _apply_sensor_sample("vibration", vib_raw is not None, vib_raw, vib_missing, vib_err)
            _apply_sensor_sample("ultrasonic", us_connected, us_dist, us_missing, us_err, is_no_echo=us_no_echo)

        # Reject frames with zero valid sensor channels cleanly, while pushing updated health diagnostics to SSE
        if eye_raw is None and ir_obstacle is None and mq3_raw is None and mq135_raw is None and vib_raw is None and not us_channel_active:
            self._record_invalid_packet("No valid or in-range sensor values in packet", cleaned)
            self.notify_listeners({
                "type": "SENSOR_HEALTH_UPDATE",
                "diagnostics": self.get_sensor_diagnostics(now_mono=now_mono),
                "channel_errors": channel_errors,
                "raw_inputs": raw_inputs,
            })
            return

        # Track overall last successful hardware communication timestamp
        self.last_successful_comm_mono = now_mono
        self.last_successful_comm_iso = now_iso

        # 6b. Ultrasonic normalized sub-payload
        ultrasonic_payload = {
            'enabled': us_channel_active,
            'connected': us_channel_active,
            'connection_status': 'ONLINE' if us_channel_active else ('INVALID DATA' if 'ultrasonic' in channel_errors else 'OFFLINE'),
            'status': us_zone,
            'firmware_status': us_status_raw,
            'distance_cm': us_dist if us_connected else None,
            'obstacle': us_obstacle,
            'no_echo': us_no_echo,
            'last_reading_at': now_iso if us_channel_active else None,
            'ping_ms': _parse_float_range(us_obj.get('ping_ms'), 0.0, 1000.0) if us_connected else None,
            'valid_rate_pct': us_obj.get('valid_rate_pct', 100 if us_connected else 0),
            'error_count': us_obj.get('error_count', self.sensor_tracker['ultrasonic']['error_count']),
            'jitter_status': us_obj.get('jitter_status', 'NO_ECHO' if us_no_echo else ('STABLE' if us_connected else ('INVALID DATA' if 'ultrasonic' in channel_errors else 'NOT CONNECTED')))
        }

        max_obj = packet.get('max30102') if isinstance(packet.get('max30102'), dict) else {}
        max_bpm_candidate = max_obj.get('bpm') if max_obj.get('bpm') is not None else packet.get('heart_rate')
        max_bpm = _parse_int_range(max_bpm_candidate, 25, 240)
        max_connected = bool(max_obj.get('connected') is True and max_bpm is not None)
        max30102_payload = {
            'connected': max_connected,
            'bpm': max_bpm if max_connected else None
        }

        # 7. Motor Actuator
        motor_state = motor_obj.get('state') or packet.get('motor_status') or packet.get('motorState') or packet.get('motor_state') or 'STANDBY'
        motor_speed_candidate = motor_obj.get('speed') if motor_obj.get('speed') is not None else (
            packet.get('motorSpeed') if packet.get('motorSpeed') is not None else packet.get('motor_speed')
        )
        motor_speed = _parse_int_range(motor_speed_candidate, 0, 255)
        motor_dir = motor_obj.get('direction') or ('FORWARD' if (motor_speed is not None and motor_speed > 0) else 'STOPPED')
        motor_mode = motor_obj.get('mode') or ('NORMAL' if motor_speed == 150 else ('REDUCED' if motor_speed == 80 else 'SAFETY_STOP'))

        # 8. Buzzer Actuator
        if packet.get('buzzer_status') is not None:
            buzzer_on = packet.get('buzzer_status') == 'ON'
        elif buzzer_obj.get('on') is not None:
            buzzer_on = bool(buzzer_obj.get('on'))
        elif packet.get('buzzerOn') is not None:
            buzzer_on = bool(packet.get('buzzerOn'))
        else:
            buzzer_on = bool(packet.get('buzzer') == 1 or packet.get('buzzer_state') == 1)
        buzzer_val = 1 if buzzer_on else 0

        # 9. Condition Alert & Metadata
        raw_sys_status = event_obj.get('active') or packet.get('alert') or packet.get('system_status') or 'NORMAL'
        alert_val = 'NORMAL' if raw_sys_status == 'ACTIVE' else raw_sys_status
        severity_val = event_obj.get('severity', 'NORMAL' if alert_val == 'NORMAL' else ('WARN' if alert_val in ('ALCOHOL', 'GAS') else 'CRITICAL'))
        device_id = packet.get('deviceId', packet.get('device_id', 'DRIVERSAFE_UNO_01'))
        uptime_ms = packet.get('uptimeMs', 0)

        # Valid telemetry accepted -> Update connection & data freshness metrics
        now = time.time()
        self.last_packet_time = now
        self.last_rx_iso = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        self.is_connected = True
        self.connection_state = "CONNECTED"
        self.data_state = "LIVE"
        self.error_message = None
        self.packet_count += 1

        # Wi-Fi diagnostics & explicit motor-enable state (strictly real telemetry; never fabricated)
        wifi_obj = packet.get('wifi') if isinstance(packet.get('wifi'), dict) else {}
        wifi_connected = bool(wifi_obj.get('connected', packet.get('wifi_connected', False)))
        wifi_ssid = wifi_obj.get('ssid', packet.get('wifi_ssid'))
        wifi_ip = wifi_obj.get('ip', packet.get('wifi_ip'))
        wifi_rssi = _parse_int_range(wifi_obj.get('rssi', packet.get('wifi_rssi')), -120, 0)
        wifi_payload = {
            'enabled': bool(wifi_connected or wifi_obj.get('enabled') or packet.get('wifi_enabled')),
            'connected': wifi_connected,
            'ssid': str(wifi_ssid) if wifi_ssid else None,
            'ip': str(wifi_ip) if wifi_ip else None,
            'rssi': wifi_rssi,
            'mode': 'USB_PRIMARY'
        }
        self.last_wifi_status = wifi_payload
        motor_enabled_val = bool(packet.get('motor_enabled')) if 'motor_enabled' in packet else bool(motor_speed is not None and motor_speed > 0)

        # Build dynamically detected available sensor channels
        channels = []
        if is_esp32:
            if eye_raw is not None: channels.append("Eye Blink (GPIO 34)")
            if ir_raw is not None or ir_obstacle is not None: channels.append("IR Obstacle (GPIO 27)")
            if mq3_raw is not None: channels.append("MQ-3 Alcohol (GPIO 35)")
            if mq135_raw is not None: channels.append("MQ-135 Gas (GPIO 32)")
            if vib_raw is not None: channels.append("SW-420 Vibration (GPIO 26)")
            if motor_speed is not None: channels.append("L298N Motor (GPIO 18/19/23)")
            channels.append("Piezo Buzzer (GPIO 25)")
            if us_channel_active: channels.append("Ultrasonic HC-SR04 (GPIO 13/14)")
        else:
            if eye_raw is not None: channels.append("Eye Blink (A0)")
            if ir_raw is not None or ir_obstacle is not None: channels.append("IR Obstacle (D8)")
            if mq3_raw is not None: channels.append("MQ-3 Alcohol (A1)")
            if mq135_raw is not None: channels.append("MQ-135 Gas (A2)")
            if vib_raw is not None: channels.append("SW-420 Vibration (D9)")
            if motor_speed is not None: channels.append("L298N Motor (D3/D4/D5)")
            channels.append("Piezo Buzzer (D10)")
            if us_channel_active: channels.append("Ultrasonic HC-SR04 (D11/D12)")
        if max_connected: channels.append("MAX30102 (I2C)")
        self.available_channels = channels

        # Build fully qualified, structured telemetry record
        normalized = {
            'type': 'telemetry',
            'controller_type': 'ESP32_DEVKIT_V1' if is_esp32 else 'ARDUINO_UNO_R3',
            'adc_max': adc_max,
            'device_id': device_id if device_id != 'DRIVERSAFE_UNO_01' else ('ESP32_DEVKIT_V1' if is_esp32 else device_id),
            'deviceId': device_id if device_id != 'DRIVERSAFE_UNO_01' else ('ESP32_DEVKIT_V1' if is_esp32 else device_id),
            'vehicle_id': 1,
            'uptime_ms': uptime_ms,
            'uptimeMs': uptime_ms,
            'timestamp': datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            'is_simulated': 0,

            # Structured nested representations (strict null when absent)
            'sensors': {
                'ir': {
                    'raw': ir_raw,
                    'status': 'NO_DATA' if ir_obstacle is None else ('ACTIVE' if ir_obstacle == 1 else 'CLEAR'),
                    'obstacleDetected': ir_obstacle == 1 if ir_obstacle is not None else None,
                    'available': ir_obstacle is not None
                },
                'eye': {
                    'raw': eye_raw,
                    'status': 'NO_DATA' if eye_closed is None else ('ACTIVE' if eye_closed else 'CLEAR'),
                    'eyeState': eye_state_str,
                    'available': eye_raw is not None
                },
                'mq3': {
                    'raw': mq3_raw,
                    'status': 'NO_DATA' if alcohol_detected is None else ('ACTIVE' if alcohol_detected else 'CLEAR'),
                    'alcoholDetected': alcohol_detected,
                    'available': mq3_raw is not None
                },
                'mq135': {
                    'raw': mq135_raw,
                    'status': 'NO_DATA' if gas_detected is None else ('ACTIVE' if gas_detected else 'CLEAR'),
                    'gasDetected': gas_detected,
                    'available': mq135_raw is not None
                },
                'vibration': {
                    'raw': vib_raw,
                    'status': 'NO_DATA' if accident_detected is None else ('ACTIVE' if accident_detected else 'CLEAR'),
                    'accidentDetected': accident_detected,
                    'available': vib_raw is not None
                }
            },
            'ultrasonic': ultrasonic_payload,
            'ultrasonic_distance': ultrasonic_payload['distance_cm'],
            'ultrasonic_status': ultrasonic_payload['status'],
            'ultrasonic_obstacle': ultrasonic_payload['obstacle'],
            'ultrasonic_no_echo': ultrasonic_payload['no_echo'],
            'max30102': max30102_payload,
            'available_channels': channels,
            'motor': {
                'state': motor_state,
                'direction': motor_dir,
                'speed': motor_speed,
                'mode': motor_mode,
                'reason': alert_val
            },
            'buzzer': {
                'on': buzzer_on,
                'status': 'ACTIVE' if buzzer_on else 'INACTIVE'
            },
            'event': {
                'active': alert_val,
                'severity': severity_val
            },

            # Master Spec Keys
            'device': packet.get('device', 'ESP32_DEVKIT_V1' if is_esp32 else 'Arduino_UNO_R3'),
            'connection': True,
            'motor_enabled': motor_enabled_val,
            'wifi': wifi_payload,
            'wifi_connected': wifi_payload['connected'],
            'wifi_ssid': wifi_payload['ssid'],
            'wifi_ip': wifi_payload['ip'],
            'wifi_rssi': wifi_payload['rssi'],
            'gsm_network': packet.get('gsm_network'),
            'eye_value': eye_raw,
            'eye_status': eye_state_str,
            'alcohol_value': mq3_raw,
            'alcohol_status': alcohol_status_str,
            'gas_value': mq135_raw,
            'gas_status': gas_status_str,
            'ir_status': ir_status_str,
            'vibration_status': vib_status_str,
            'motor_status': motor_state,
            'buzzer_status': 'ON' if buzzer_on else 'OFF',
            'system_status': 'ACTIVE' if alert_val == 'NORMAL' else alert_val,

            # Flat keys for dual compatibility
            'eye_raw': eye_raw,
            'eyeRaw': eye_raw,
            'eye_state': eye_state_str,
            'eye_closed': eye_closed,
            'eyeClosed': eye_closed,
            'eye_closure_ms': eye_closure_ms_val,
            'ir_raw': ir_raw,
            'irRaw': ir_raw,
            'ir_obstacle': ir_obstacle,
            'irObstacle': ir_obstacle == 1,
            'mq3_raw': mq3_raw,
            'mq3Raw': mq3_raw,
            'alcohol_detected': alcohol_detected,
            'alcoholDetected': alcohol_detected,
            'mq135_raw': mq135_raw,
            'mq135Raw': mq135_raw,
            'gas_detected': gas_detected,
            'gasDetected': gas_detected,
            'vibration_raw': vib_raw,
            'vibrationRaw': vib_raw,
            'accident_detected': accident_detected,
            'accidentDetected': accident_detected,
            'motor_state': motor_state,
            'motor_status': packet.get('motor_status') or ('RUNNING' if (motor_speed is not None and motor_speed > 0) else 'STOPPED'),
            'motorState': motor_state,
            'motor_speed': motor_speed,
            'requested_speed': _parse_int_range(packet.get('requested_speed'), 0, 255),
            'motor_mode': str(packet.get('motor_mode') or ('AUTO' if motor_speed is not None else 'STANDBY')).upper(),
            'safety_override': bool(packet.get('safety_override', False)),
            'safety_override_reason': packet.get('safety_override_reason'),
            'motorSpeed': motor_speed,
            'motor_reason': packet.get('alert_message') or f"Safety Condition: {alert_val}",
            'buzzer_state': buzzer_val,
            'buzzer': buzzer_val,
            'buzzerOn': buzzer_on,
            'alert': alert_val,
            'alert_code': packet.get('alert_code') or alert_val,
            'alert_message': packet.get('alert_message') or '',
            'eye_status': packet.get('eye_status'),
            'ir_status': packet.get('ir_status'),
            'mq3_status': packet.get('mq3_status'),
            'mq135_status': packet.get('mq135_status'),
            'vibration_status': packet.get('vibration_status'),
            'eye_threshold': _parse_int_range(packet.get('eye_threshold'), 0, 4095),
            'mq3_threshold': _parse_int_range(packet.get('mq3_threshold'), 0, 4095),
            'mq135_threshold': _parse_int_range(packet.get('mq135_threshold'), 0, 4095),
            'raw_inputs': raw_inputs,
            'channel_errors': channel_errors,
            'sensor_diagnostics': self.get_sensor_diagnostics(now_mono=now_mono)
        }

        # Check and record discrete state transitions into activity log
        self._check_state_transitions(normalized)

        # Forward genuine hardware state transitions to Dual-Channel Emergency Alert Manager
        try:
            import sms_service
            sms_service.alert_manager.handle_hardware_transition(normalized)
        except Exception as sms_err:
            logger.debug("EmergencyAlertManager transition notice: %s", sms_err)

        # Include recent activity logs in payload
        normalized['recent_activity'] = self.get_activity_logs(10)

        self.last_reading = normalized

        # Save to SQLite WAL database and queue to MongoDB Atlas
        try:
            database.save_telemetry_reading(normalized)
        except Exception as e:
            logger.error("Error saving telemetry reading: %s", e)

        # Broadcast live packet to all SSE/WebSocket subscribers
        self.notify_listeners(normalized)

    def _add_activity_log(self, category, severity, message, motor_speed=0, motor_state='STOPPED', alert='NORMAL'):
        """Append a discrete hardware transition event to the rolling log and persist to DB."""
        now_ts = datetime.now().strftime("%H:%M:%S")
        now_dt = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        entry = {
            "id": int(time.time() * 1000),
            "timestamp": now_ts,
            "datetime": now_dt,
            "category": category,
            "severity": severity,
            "message": message,
            "motor_speed": motor_speed,
            "motor_state": motor_state,
            "alert": alert
        }
        with self.lock:
            self.activity_logs.append(entry)
            if len(self.activity_logs) > 100:
                self.activity_logs.pop(0)

        # Persist alert transitions to SQLite safety_alerts table
        if severity in ("WARN", "CRITICAL", "RECOVERY"):
            try:
                database.create_safety_alert({
                    'severity': severity,
                    'sensor': category,
                    'pin': 'ARDUINO',
                    'event': message,
                    'trigger_value': str(alert),
                    'threshold': 'HARDWARE_TRANSITION',
                    'trigger_reason': message,
                    'motor_state': motor_state,
                    'source': 'HARDWARE'
                })
            except Exception as e:
                logger.error("Error creating safety alert: %s", e)

    def _check_state_transitions(self, p):
        """Detect and log state changes without repeating every 350ms frame."""
        st = self.state_tracker
        cur_speed = p.get('motor_speed', 0)
        cur_state = p.get('motor_state', 'STOPPED')
        cur_buzzer = (p.get('buzzer') == 1 or p.get('buzzerOn') is True)
        cur_eye = p.get('eye_closed', False)
        cur_ir = (p.get('ir_obstacle') == 1 or p.get('irObstacle') is True)
        cur_alc = p.get('alcohol_detected', False)
        cur_gas = p.get('gas_detected', False)
        cur_acc = p.get('accident_detected', False)
        cur_us_zone = (p.get('ultrasonic') or {}).get('status') or p.get('ultrasonic_status') or 'OFFLINE'
        cur_us_dist = p.get('ultrasonic_distance')
        cur_alert = p.get('alert', 'NORMAL')

        # First packet: initialize baseline state
        if st['motor_speed'] is None:
            st['motor_speed'] = cur_speed
            st['motor_state'] = cur_state
            st['buzzer_on'] = cur_buzzer
            st['eye_closed'] = cur_eye
            st['ir_obstacle'] = cur_ir
            st['alcohol_detected'] = cur_alc
            st['gas_detected'] = cur_gas
            st['accident_detected'] = cur_acc
            st['ultrasonic_zone'] = cur_us_zone
            st['ultrasonic_distance'] = cur_us_dist
            st['alert'] = cur_alert

            init_msg = f"Hardware telemetry connected – Motor {cur_state} ({cur_speed} PWM), Alert: {cur_alert}"
            self._add_activity_log("SYSTEM", "INFO", init_msg, cur_speed, cur_state, cur_alert)
            return

        # 1. Motor Speed / State Change
        prev_speed = st['motor_speed'] or 0
        eff_speed = cur_speed or 0
        if cur_speed != st['motor_speed'] or cur_state != st['motor_state']:
            if eff_speed == 0 and prev_speed > 0:
                msg = f"Motor emergency stop – Speed 0 PWM (STOPPED) [Trigger: {cur_alert}]"
                sev = "CRITICAL" if cur_alert != "NORMAL" else "INFO"
            elif eff_speed == 150 and prev_speed < 150:
                msg = f"Motor resumed NORMAL – Speed 150 PWM (FORWARD) [Path Clear]"
                sev = "RECOVERY"
            elif eff_speed == 80:
                msg = f"Motor speed throttled – Speed 80 PWM (REDUCED) [Trigger: {cur_alert}]"
                sev = "WARN"
            else:
                msg = f"Motor changed to {cur_state} – Speed {eff_speed} PWM [Alert: {cur_alert}]"
                sev = "INFO"
            self._add_activity_log("MOTOR", sev, msg, eff_speed, cur_state, cur_alert)
            st['motor_speed'] = cur_speed
            st['motor_state'] = cur_state

        # 2. Eye Blink Sensor (A0) Transition
        if cur_eye != st['eye_closed']:
            if cur_eye:
                msg = f"Eye sensor detected CLOSED (Raw: {p.get('eye_raw')} < 300) – Driver Drowsiness Interlock"
                self._add_activity_log("SENSOR_EYE", "CRITICAL", msg, cur_speed, cur_state, cur_alert)
            else:
                msg = f"Eye sensor OPEN restored (Raw: {p.get('eye_raw')} >= 300) – Driver Alert"
                self._add_activity_log("SENSOR_EYE", "RECOVERY", msg, cur_speed, cur_state, cur_alert)
            st['eye_closed'] = cur_eye

        # 3. IR Obstacle Sensor (D8) Transition
        if cur_ir != st['ir_obstacle']:
            if cur_ir:
                msg = f"Front obstacle detected (IR Pin D8 LOW) – Emergency Stop Engaged"
                self._add_activity_log("SENSOR_IR", "CRITICAL", msg, cur_speed, cur_state, cur_alert)
            else:
                msg = f"Front obstacle cleared (IR Pin D8 HIGH) – Forward Obstacle Resolved"
                self._add_activity_log("SENSOR_IR", "RECOVERY", msg, cur_speed, cur_state, cur_alert)
            st['ir_obstacle'] = cur_ir

        # 4. MQ-3 Alcohol Sensor (A1) Transition
        if cur_alc != st['alcohol_detected']:
            if cur_alc:
                msg = f"Alcohol vapor detected (MQ-3 Pin A1 Raw: {p.get('mq3_raw')} > 400) – Speed restricted to 80 PWM"
                self._add_activity_log("SENSOR_MQ3", "WARN", msg, cur_speed, cur_state, cur_alert)
            else:
                msg = f"Alcohol vapor dissipated (MQ-3 Pin A1 Raw: {p.get('mq3_raw')}) – Alcohol Alert Cleared"
                self._add_activity_log("SENSOR_MQ3", "RECOVERY", msg, cur_speed, cur_state, cur_alert)
            st['alcohol_detected'] = cur_alc

        # 5. MQ-135 Gas Sensor (A2) Transition
        if cur_gas != st['gas_detected']:
            if cur_gas:
                msg = f"Hazardous gas concentration detected (MQ-135 Pin A2 Raw: {p.get('mq135_raw')} > 400) – Cabin Gas Warning"
                self._add_activity_log("SENSOR_MQ135", "WARN", msg, cur_speed, cur_state, cur_alert)
            else:
                msg = f"Cabin air quality restored (MQ-135 Pin A2 Raw: {p.get('mq135_raw')}) – Gas Warning Cleared"
                self._add_activity_log("SENSOR_MQ135", "RECOVERY", msg, cur_speed, cur_state, cur_alert)
            st['gas_detected'] = cur_gas

        # 6. Vibration Sensor (D9) Transition
        if cur_acc != st['accident_detected']:
            if cur_acc:
                msg = f"Mechanical impact detected (SW-420 Pin D9 HIGH) – Accident Interlock Engaged"
                self._add_activity_log("SENSOR_VIB", "CRITICAL", msg, cur_speed, cur_state, cur_alert)
            else:
                msg = f"Impact sensor normalized (SW-420 Pin D9 LOW)"
                self._add_activity_log("SENSOR_VIB", "INFO", msg, cur_speed, cur_state, cur_alert)
            st['accident_detected'] = cur_acc

        # 7. Acoustic Buzzer (D10) Transition
        if cur_buzzer != st['buzzer_on']:
            if cur_buzzer:
                msg = f"Buzzer ALARM ACTIVATED (Pin D10 HIGH) [Reason: {cur_alert}]"
                self._add_activity_log("BUZZER", "WARN", msg, cur_speed, cur_state, cur_alert)
            else:
                msg = f"Buzzer silenced (Pin D10 LOW)"
                self._add_activity_log("BUZZER", "INFO", msg, cur_speed, cur_state, cur_alert)
            st['buzzer_on'] = cur_buzzer

        # 8. Ultrasonic Distance Zone Transition (HC-SR04 D11/D12)
        if cur_us_zone != st.get('ultrasonic_zone'):
            prev_us_zone = st.get('ultrasonic_zone')
            dist_lbl = f"{cur_us_dist:.1f} cm" if isinstance(cur_us_dist, (int, float)) else "unknown distance"
            if cur_us_zone == 'CRITICAL':
                msg = f"Ultrasonic HC-SR04 CRITICAL obstacle at {dist_lbl} (Pin D11/D12)"
                self._add_activity_log("ULTRASONIC", "CRITICAL", msg, cur_speed, cur_state, cur_alert)
            elif cur_us_zone == 'WARNING':
                msg = f"Ultrasonic HC-SR04 WARNING obstacle ahead at {dist_lbl} (Pin D11/D12)"
                self._add_activity_log("ULTRASONIC", "WARN", msg, cur_speed, cur_state, cur_alert)
            elif cur_us_zone == 'SAFE' and prev_us_zone in ('WARNING', 'CRITICAL'):
                msg = f"Ultrasonic HC-SR04 front corridor clear ({dist_lbl})"
                self._add_activity_log("ULTRASONIC", "RECOVERY", msg, cur_speed, cur_state, cur_alert)
            st['ultrasonic_zone'] = cur_us_zone
        st['ultrasonic_distance'] = cur_us_dist

        # 9. Alert State Transition
        if cur_alert != st['alert']:
            st['alert'] = cur_alert

    def get_activity_logs(self, limit=50):
        """Retrieve recent discrete transition event logs (chronological or latest first)."""
        with self.lock:
            return list(reversed(self.activity_logs[-limit:]))

    def send_command(self, cmd_dict):
        """Transmit JSON command to Arduino over Serial."""
        if not self.is_connected or not self.ser or not self.ser.is_open:
            return False, "Hardware serial is not connected"

        try:
            cmd_str = json.dumps(cmd_dict, separators=(',', ':')) + "\n"
            self.ser.write(cmd_str.encode('utf-8'))
            self.ser.flush()
            logger.info("Command transmitted to Arduino: %s", cmd_str.strip())
            return True, "Command sent successfully"
        except Exception as e:
            logger.error("Failed to transmit command: %s", e)
            return False, str(e)

    def get_status(self):
        """Return live connection and packet diagnostics state."""
        now = time.time()
        sec_since = round(now - self.last_packet_time, 1) if self.last_packet_time > 0 else None
        port_open = bool(self.is_connected and self.ser and self.ser.is_open)
        return {
            "pyserial_installed": SERIAL_AVAILABLE,
            "arduino_device": "Connected" if (port_open and self.packet_count > 0) else ("Port Open (Awaiting Data)" if port_open else "Disconnected"),
            "controller_type": self.active_device_id,
            "adc_max": 4095 if (self.last_detected_device == "ESP32_DEVKIT_V1" or self.active_device_id == "ESP32_DEVKIT_V1") else 1023,
            "wifi": self.last_wifi_status,
            "connected": port_open,
            "serial_port_open": port_open,
            "connection_state": self.connection_state,
            "data_state": self.data_state,
            "port": self.current_port if self.is_connected else (self.selected_port or "COM5"),
            "baud_rate": self.target_baud,
            "packets_received": self.packet_count,
            "valid_packets": self.packet_count,
            "invalid_packets": self.invalid_packet_count,
            "recent_invalid_packets": self.recent_invalid_packets[:10],
            "available_channels": self.available_channels,
            "last_packet_time": self.last_packet_time,
            "last_rx_iso": self.last_rx_iso,
            "seconds_since_last_packet": sec_since,
            "error_message": self.error_message,
            "sensor_diagnostics": self.get_sensor_diagnostics(),
            "latest_reading": self.last_reading
        }

# Global hardware serial service instance
hardware_service = HardwareSerialService()
try:
    import sms_service
    sms_service.alert_manager.attach_serial_service(hardware_service)
except Exception:
    pass
