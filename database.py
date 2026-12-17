"""
DriverSafe OS - SQLite Database Engine
Author: Team Exhaust (Captain: Ritik Gupta | Member: Pratham Jothe)
Provides persistent storage, schema management, and query helpers for:
  - Users & Authentication
  - Registered Vehicles & Hardware Devices
  - Telemetry & Sensor Readings
  - GPS Tracking Records
  - Safety Alerts & Audit Logs
  - Emergency Events
  - System Configuration & Thresholds
"""

import sqlite3
import os
import json
import time
import uuid
from datetime import datetime

DB_FILE = os.environ.get("DRIVERSAFE_DB_PATH") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "driversafe.db")

def get_connection():
    """Create a thread-safe connection with dictionary-like row factory."""
    conn = sqlite3.connect(DB_FILE, timeout=10.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA synchronous=NORMAL;")
    return conn

def init_db():
    """Initialize all required tables and seed baseline system entries."""
    conn = get_connection()
    with conn:
        cursor = conn.cursor()

        # 1. Users Table (Admin & Operator profiles — salted hashes only)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'OPERATOR',
                full_name TEXT NOT NULL,
                mobile_number TEXT DEFAULT '',
                age INTEGER,
                license_number TEXT DEFAULT '',
                gender TEXT DEFAULT '',
                profile_image TEXT DEFAULT '',
                assigned_vehicle_id INTEGER,
                assigned_vehicle TEXT DEFAULT '',
                status TEXT NOT NULL DEFAULT 'ACTIVE',
                preferred_language TEXT NOT NULL DEFAULT 'en',
                preferred_theme TEXT NOT NULL DEFAULT 'default',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        for col_name, col_type in [
            ("mobile_number", "TEXT DEFAULT ''"),
            ("age", "INTEGER"),
            ("license_number", "TEXT DEFAULT ''"),
            ("gender", "TEXT DEFAULT ''"),
            ("profile_image", "TEXT DEFAULT ''"),
            ("assigned_vehicle_id", "INTEGER"),
            ("assigned_vehicle", "TEXT DEFAULT ''"),
            ("status", "TEXT NOT NULL DEFAULT 'ACTIVE'"),
            ("preferred_language", "TEXT NOT NULL DEFAULT 'en'"),
            ("preferred_theme", "TEXT NOT NULL DEFAULT 'default'"),
            ("updated_at", "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
        ]:
            try:
                cursor.execute(f"ALTER TABLE users ADD COLUMN {col_name} {col_type}")
            except Exception:
                pass

        # 1b. Auth Sessions Table (Server-side hashed tokens with expiration & revocation)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS auth_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                token_hash TEXT UNIQUE NOT NULL,
                user_id INTEGER NOT NULL,
                remember_me INTEGER DEFAULT 0,
                expires_at TEXT NOT NULL,
                created_at TEXT NOT NULL,
                last_seen_at TEXT NOT NULL,
                revoked INTEGER DEFAULT 0
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_auth_sessions_token ON auth_sessions(token_hash);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_auth_sessions_user ON auth_sessions(user_id);")

        # 1c. Vehicle Monitoring Sessions Table (Explicit Start/Stop operator sessions)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS monitoring_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_code TEXT UNIQUE NOT NULL,
                operator_user_id INTEGER NOT NULL,
                operator_id TEXT NOT NULL,
                operator_name TEXT NOT NULL,
                assigned_vehicle_id INTEGER,
                assigned_vehicle TEXT DEFAULT '',
                started_at TEXT NOT NULL,
                ended_at TEXT,
                status TEXT NOT NULL DEFAULT 'ACTIVE',
                alerts_count INTEGER DEFAULT 0
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_mon_sessions_op ON monitoring_sessions(operator_user_id);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_mon_sessions_status ON monitoring_sessions(status);")

        # 2. Vehicles Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS vehicles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                vin TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                make_model TEXT NOT NULL,
                license_plate TEXT NOT NULL,
                driver_name TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'ACTIVE',
                last_seen TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 3. Hardware Devices Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS devices (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                device_id TEXT UNIQUE NOT NULL,
                device_type TEXT NOT NULL,
                firmware_ver TEXT NOT NULL,
                port_name TEXT,
                baud_rate INTEGER DEFAULT 115200,
                status TEXT NOT NULL DEFAULT 'OFFLINE',
                last_heartbeat TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 4. Sensor Readings Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS sensor_readings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                device_id TEXT NOT NULL,
                vehicle_id INTEGER DEFAULT 1,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                eye_raw INTEGER,
                eye_state TEXT,
                eye_closure_ms INTEGER DEFAULT 0,
                ir_obstacle INTEGER,
                mq3_raw INTEGER,
                mq135_raw INTEGER,
                vibration_raw INTEGER DEFAULT 0,
                distance_cm REAL,
                speed_kmh REAL DEFAULT 0.0,
                motor_state TEXT,
                motor_speed INTEGER DEFAULT 0,
                motor_reason TEXT,
                alert TEXT,
                buzzer_state INTEGER DEFAULT 0,
                is_simulated INTEGER DEFAULT 0,
                raw_json TEXT
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_telemetry_time ON sensor_readings(timestamp);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_telemetry_sim ON sensor_readings(is_simulated);")

        # Safely migrate existing tables if columns are missing
        for col_name, col_type in [
            ("vibration_raw", "INTEGER DEFAULT 0"),
            ("motor_speed", "INTEGER DEFAULT 0"),
            ("alert", "TEXT")
        ]:
            try:
                cursor.execute(f"ALTER TABLE sensor_readings ADD COLUMN {col_name} {col_type}")
            except Exception:
                pass

        # 5. GPS Records Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS gps_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                vehicle_id INTEGER DEFAULT 1,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                latitude REAL,
                longitude REAL,
                speed_kmh REAL DEFAULT 0.0,
                heading REAL DEFAULT 0.0,
                altitude REAL DEFAULT 0.0,
                satellites INTEGER DEFAULT 0,
                fix_quality TEXT DEFAULT 'NO_FIX',
                is_simulated INTEGER DEFAULT 0
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_gps_time ON gps_records(timestamp);")

        # 6. Safety Alerts & Audit Log Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS safety_alerts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                vehicle_id INTEGER DEFAULT 1,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                severity TEXT NOT NULL,
                sensor TEXT NOT NULL,
                pin TEXT,
                event TEXT NOT NULL,
                trigger_value TEXT,
                threshold TEXT,
                trigger_reason TEXT,
                motor_state TEXT,
                acknowledged INTEGER DEFAULT 0,
                acknowledged_at TIMESTAMP,
                source TEXT DEFAULT 'HARDWARE'
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_alerts_time ON safety_alerts(timestamp);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_alerts_ack ON safety_alerts(acknowledged);")
        for col_name, col_type in [
            ("operator_user_id", "INTEGER"),
            ("operator_id", "TEXT"),
            ("operator_name", "TEXT"),
            ("session_id", "INTEGER"),
            ("session_code", "TEXT"),
            ("alert_uid", "TEXT"),
            ("priority", "TEXT DEFAULT 'INFO'"),
            ("active_key", "TEXT"),
            ("acknowledged_by", "TEXT"),
            ("resolved", "INTEGER DEFAULT 0"),
            ("resolved_at", "TIMESTAMP"),
            ("resolved_by", "TEXT"),
            ("sms_status", "TEXT DEFAULT 'NOT_REQUIRED'"),
            ("sms_event_id", "TEXT")
        ]:
            try:
                cursor.execute(f"ALTER TABLE safety_alerts ADD COLUMN {col_name} {col_type}")
            except Exception:
                pass
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_alerts_op ON safety_alerts(operator_user_id);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_alerts_session ON safety_alerts(session_id);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_alerts_priority ON safety_alerts(priority);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_alerts_resolved ON safety_alerts(resolved);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_alerts_active_key ON safety_alerts(active_key);")

        # Safely backfill priority & unique alert_uid on legacy alert rows without altering historical content
        cursor.execute("""
            UPDATE safety_alerts
            SET alert_uid = COALESCE(NULLIF(alert_uid, ''), 'ALRT-' || printf('%06d', id)),
                priority = CASE
                    WHEN UPPER(COALESCE(priority, '')) IN ('CRITICAL', 'WARNING', 'INFO') AND alert_uid IS NOT NULL AND alert_uid != '' THEN priority
                    WHEN UPPER(COALESCE(severity, '')) IN ('CRITICAL', 'ACCIDENT', 'EYE_CLOSED', 'OBSTACLE') THEN 'CRITICAL'
                    WHEN UPPER(COALESCE(severity, '')) IN ('WARN', 'WARNING', 'DANGER') THEN 'WARNING'
                    ELSE 'INFO'
                END,
                resolved = COALESCE(resolved, 0),
                sms_status = COALESCE(NULLIF(sms_status, ''), 'NOT_REQUIRED')
            WHERE alert_uid IS NULL OR alert_uid = '' OR priority IS NULL OR priority = '' OR resolved IS NULL OR sms_status IS NULL OR sms_status = ''
        """)

        # 7. Emergency Events Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS emergency_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                vehicle_id INTEGER DEFAULT 1,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                event_type TEXT NOT NULL,
                details TEXT,
                latitude REAL,
                longitude REAL,
                sms_sent INTEGER DEFAULT 0,
                resolved INTEGER DEFAULT 0,
                resolved_at TIMESTAMP
            )
        """)

        # 8. Device Connectivity Log
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS device_connectivity (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                device_id TEXT NOT NULL,
                event_type TEXT NOT NULL,
                details TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 9. System Configuration Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS system_config (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                description TEXT,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 10. Authorized Emergency Contacts Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS emergency_contacts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                role TEXT UNIQUE NOT NULL,
                label TEXT NOT NULL,
                country_code TEXT DEFAULT '91',
                phone_number TEXT DEFAULT '',
                enabled INTEGER DEFAULT 1,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 11. Dual-Channel SMS Events Table (Idempotent Audit & Failover Ledger)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS sms_events (
                event_id TEXT PRIMARY KEY,
                idempotency_key TEXT UNIQUE NOT NULL,
                event_type TEXT NOT NULL,
                severity TEXT NOT NULL,
                sensor_source TEXT NOT NULL,
                vehicle_id TEXT DEFAULT 'EXHAUST-PROTO-01',
                trigger_value TEXT,
                recipient_phone TEXT NOT NULL,
                message_body TEXT NOT NULL,
                routing_mode TEXT NOT NULL,
                preferred_channel TEXT NOT NULL,
                fallback_channel TEXT,
                active_channel TEXT,
                final_status TEXT NOT NULL,
                primary_failure_reason TEXT,
                backup_result TEXT,
                duplicate_risk_note TEXT,
                retry_count INTEGER DEFAULT 0,
                max_retries INTEGER DEFAULT 2,
                next_retry_at TEXT,
                is_test INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_sms_events_created ON sms_events(created_at DESC);")

        # 12. Individual Channel Transmission Attempts Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS sms_attempts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                event_id TEXT NOT NULL,
                channel TEXT NOT NULL,
                attempt_number INTEGER DEFAULT 1,
                status TEXT NOT NULL,
                request_id TEXT,
                crqid TEXT,
                modem_response TEXT,
                provider_response TEXT,
                http_status INTEGER,
                error_reason TEXT,
                duplicate_uncertain INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_sms_attempts_event ON sms_attempts(event_id);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_sms_attempts_req ON sms_attempts(request_id);")

        # 13. SMS Provider Delivery Reports (DLR Webhook Records)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS sms_delivery_reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                request_id TEXT,
                crqid TEXT,
                channel TEXT DEFAULT 'MSG91',
                recipient_phone TEXT,
                raw_status TEXT,
                description TEXT,
                delivered INTEGER DEFAULT 0,
                failed_reason TEXT,
                raw_payload TEXT,
                received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_sms_dlr_req ON sms_delivery_reports(request_id);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_sms_dlr_crqid ON sms_delivery_reports(crqid);")

        # 14. Smart Safety Recommendations Table (Persistent Real-Time Action Guidance & History)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS smart_recommendations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                rec_uid TEXT UNIQUE NOT NULL,
                rec_key TEXT NOT NULL,
                vehicle_id INTEGER DEFAULT 1,
                sensor TEXT NOT NULL,
                pin TEXT DEFAULT 'SYS',
                title TEXT NOT NULL,
                reason TEXT NOT NULL,
                suggested_action TEXT NOT NULL,
                severity TEXT NOT NULL,
                status TEXT DEFAULT 'ACTIVE',
                trigger_value TEXT DEFAULT '',
                operator_user_id INTEGER,
                operator_id TEXT,
                operator_name TEXT,
                session_id INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                resolved_at TIMESTAMP
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_smart_recs_key_status ON smart_recommendations(rec_key, status);")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_smart_recs_created ON smart_recommendations(created_at DESC);")

        # Seed baseline vehicle if empty
        cursor.execute("SELECT COUNT(*) FROM vehicles")
        if cursor.fetchone()[0] == 0:
            cursor.execute("""
                INSERT INTO vehicles (vin, name, make_model, license_plate, driver_name, status)
                VALUES ('EXHAUST-2026-ALPHA', 'DriverSafe Lab Unit 1', 'Test Bench Rover Mk-I', 'MH-04-EX-2026', 'Pratham Jothe', 'ACTIVE')
            """)

        # Seed baseline devices if empty & ensure ESP32_DEVKIT_V1 record exists
        cursor.execute("SELECT COUNT(*) FROM devices")
        if cursor.fetchone()[0] == 0:
            cursor.executemany("""
                INSERT INTO devices (device_id, device_type, firmware_ver, port_name, baud_rate, status)
                VALUES (?, ?, ?, ?, ?, ?)
            """, [
                ('ESP32_DEVKIT_V1', 'Primary Safety Microcontroller (ESP32 DevKit V1)', '2.4.0', 'COM5', 115200, 'OFFLINE'),
                ('ARDUINO_UNO_R3', 'Legacy Safety Microcontroller (Arduino UNO R3)', '2.4.0', 'COM5', 115200, 'OFFLINE'),
                ('ESP32_TELEMATICS', 'Secondary GNSS/Cellular Co-Processor', '1.2.0', 'UART2', 115200, 'OFFLINE'),
                ('UBLOX_MAX_M10S', 'Dedicated GNSS Satellite Module', 'M10.1', 'I2C/UART', 9600, 'OFFLINE')
            ])
        else:
            cursor.execute("UPDATE devices SET baud_rate = 115200 WHERE device_id = 'ARDUINO_UNO_R3' AND baud_rate = 9600")
            cursor.execute("SELECT 1 FROM devices WHERE device_id = 'ESP32_DEVKIT_V1'")
            if not cursor.fetchone():
                cursor.execute("""
                    INSERT INTO devices (device_id, device_type, firmware_ver, port_name, baud_rate, status)
                    VALUES ('ESP32_DEVKIT_V1', 'Primary Safety Microcontroller (ESP32 DevKit V1)', '2.4.0', 'COM5', 115200, 'OFFLINE')
                """)

        # Seed baseline configuration & ensure Dual SMS / ESP32 config keys exist
        defaults = [
            ('controller_profile', 'ESP32_DEVKIT_V1', 'Primary microcontroller profile (ESP32_DEVKIT_V1 or ARDUINO_UNO_R3)'),
            ('adc_resolution_bits', '12', 'ADC resolution bits (12 for ESP32 0-4095, 10 for UNO 0-1023)'),
            ('esp32_wifi_enabled', 'false', 'Optional ESP32 Wi-Fi diagnostics reporting toggle (USB Serial remains primary)'),
            ('esp32_wifi_ssid', '', 'Configured ESP32 Wi-Fi SSID for future remote monitoring'),
            ('esp32_wifi_mode', 'USB_PRIMARY', 'Hardware transport mode (USB_PRIMARY)'),
            ('threshold_eye', '300', 'Eye Blink analog threshold (0-1023 UNO / 0-4095 ESP32)'),
            ('eye_trigger_less', 'true', 'Eye closure trigger direction (true: raw < threshold)'),
            ('eye_closure_ms', '2500', 'Prolonged eye closure duration before motor stop (ms)'),
            ('threshold_mq3', '400', 'MQ-3 alcohol gas threshold (0-1023)'),
            ('threshold_mq135', '400', 'MQ-135 cabin air quality threshold (0-1023)'),
            ('ir_active_low', 'true', 'IR obstacle sensor polarity (true: Active-LOW LM393)'),
            ('us_warn_cm', '60', 'Ultrasonic warning distance buffer (cm)'),
            ('us_danger_cm', '30', 'Ultrasonic emergency cutoff distance (cm)'),
            ('emergency_sms_phone', '', 'Primary SMS alert recipient (legacy alias)'),
            ('emergency_sms_enabled', 'false', 'Automatic emergency SMS transmission toggle'),
            ('emergency_country_code', '91', 'Default dialing country code without +'),
            ('emergency_primary_number', '', 'Primary authorized emergency contact number'),
            ('emergency_secondary_number', '', 'Secondary authorized emergency contact number'),
            ('sms_routing_mode', 'SIM800L_PRIMARY_API_FALLBACK', 'Dual SMS routing policy'),
            ('sms_fallback_enabled', 'true', 'Automatic secondary channel fallback toggle'),
            ('sms_sim800l_enabled', 'false', 'Hardware SIM800L GSM enable toggle'),
            ('sms_critical_both_events', 'ACCIDENT,EYE_CLOSED', 'Events permitted to use BOTH CHANNELS when configured'),
            ('sms_template_text', "DRIVERSAFE OS EMERGENCY ALERT\n\nSafety Event: {{event_name}}\nVehicle: {{vehicle_id}}\nSeverity: {{severity}}\nTime: {{timestamp}}\n\nPlease contact the driver immediately.", 'Configurable emergency SMS message template'),
            ('vehicle_id', 'EXHAUST-PROTO-01', 'Vehicle identifier for emergency alerts'),
            ('sensor_stale_timeout_ms', '3500', 'Milliseconds before unchanged/missing channel telemetry is marked STALE'),
            ('sensor_offline_timeout_ms', '7000', 'Milliseconds before timed-out sensor channel is marked OFFLINE'),
            ('ultrasonic_configured', 'false', 'Whether optional HC-SR04 Ultrasonic module is installed/configured')
        ]
        cursor.executemany("INSERT OR IGNORE INTO system_config (key, value, description) VALUES (?, ?, ?)", defaults)

        # One-time migration: align legacy default ultrasonic thresholds (50/20 -> 60/30 cm) for HC-SR04
        cursor.execute("SELECT value FROM system_config WHERE key = 'us_hcsr04_thresholds_migrated'")
        if not cursor.fetchone():
            cursor.execute("SELECT value FROM system_config WHERE key = 'us_warn_cm'")
            w_row = cursor.fetchone()
            cursor.execute("SELECT value FROM system_config WHERE key = 'us_danger_cm'")
            d_row = cursor.fetchone()
            if w_row and str(w_row[0]) == '50' and d_row and str(d_row[0]) == '20':
                cursor.execute("UPDATE system_config SET value = '60' WHERE key = 'us_warn_cm'")
                cursor.execute("UPDATE system_config SET value = '30' WHERE key = 'us_danger_cm'")
            cursor.execute(
                "INSERT OR REPLACE INTO system_config (key, value, description) VALUES (?, ?, ?)",
                ('us_hcsr04_thresholds_migrated', 'true', 'Migrated legacy ultrasonic 50/20 defaults to HC-SR04 60/30 cm')
            )

        # Ensure primary & secondary emergency contact rows exist
        cursor.executemany(
            "INSERT OR IGNORE INTO emergency_contacts (role, label, country_code, phone_number, enabled) VALUES (?, ?, ?, ?, ?)",
            [
                ('PRIMARY', 'Primary Emergency Contact', '91', '', 1),
                ('SECONDARY', 'Secondary Emergency Contact', '91', '', 1)
            ]
        )

    conn.close()

# --- TELEMETRY READINGS HELPERS ---

def save_telemetry_reading(reading):
    """
    Save an incoming telemetry packet to the database.
    reading is a dict containing eye_raw, mq3_raw, etc.
    """
    conn = get_connection()
    try:
        with conn:
            conn.execute("""
                INSERT INTO sensor_readings (
                    device_id, vehicle_id, eye_raw, eye_state, eye_closure_ms,
                    ir_obstacle, mq3_raw, mq135_raw, vibration_raw, distance_cm, speed_kmh,
                    motor_state, motor_speed, motor_reason, alert, buzzer_state, is_simulated, raw_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                reading.get('device_id', 'ARDUINO_UNO_R3'),
                reading.get('vehicle_id', 1),
                reading.get('eye_raw'),
                reading.get('eye_state', 'OPEN'),
                reading.get('eye_closure_ms', 0),
                reading.get('ir_obstacle'),
                reading.get('mq3_raw'),
                reading.get('mq135_raw'),
                reading.get('vibration_raw', 0),
                reading.get('distance_cm'),
                reading.get('speed_kmh', 0.0),
                reading.get('motor_state', 'STANDBY'),
                reading.get('motor_speed', 0),
                reading.get('motor_reason', 'Nominal'),
                reading.get('alert', 'NORMAL'),
                1 if reading.get('buzzer') else 0,
                1 if reading.get('is_simulated') else 0,
                json.dumps(reading)
            ))
            # Update device heartbeat
            conn.execute("""
                UPDATE devices SET last_heartbeat = CURRENT_TIMESTAMP, status = 'ONLINE'
                WHERE device_id = ?
            """, (reading.get('device_id', 'ARDUINO_UNO_R3'),))

        # Forward reading to MongoDB Atlas Cloud
        try:
            from mongo_service import mongo_service
            mongo_service.save_reading(reading)
        except Exception as me:
            pass
    finally:
        conn.close()

def get_latest_telemetry(include_simulated=False):
    """Fetch the latest recorded sensor reading."""
    conn = get_connection()
    try:
        cursor = conn.cursor()
        if include_simulated:
            cursor.execute("SELECT * FROM sensor_readings ORDER BY id DESC LIMIT 1")
        else:
            cursor.execute("SELECT * FROM sensor_readings WHERE is_simulated = 0 ORDER BY id DESC LIMIT 1")
        row = cursor.fetchone()
        return dict(row) if row else None
    finally:
        conn.close()

def get_telemetry_history(limit=30, include_simulated=False):
    """Fetch recent telemetry samples for waveform sparklines."""
    conn = get_connection()
    try:
        cursor = conn.cursor()
        if include_simulated:
            cursor.execute("SELECT * FROM sensor_readings ORDER BY id DESC LIMIT ?", (limit,))
        else:
            cursor.execute("SELECT * FROM sensor_readings WHERE is_simulated = 0 ORDER BY id DESC LIMIT ?", (limit,))
        rows = cursor.fetchall()
        # Return chronological order (oldest to newest)
        return [dict(r) for r in reversed(rows)]
    finally:
        conn.close()

# --- GPS HELPERS ---

def save_gps_record(gps_data):
    """Save vehicle GPS coordinate record."""
    conn = get_connection()
    try:
        with conn:
            conn.execute("""
                INSERT INTO gps_records (
                    vehicle_id, latitude, longitude, speed_kmh, heading,
                    altitude, satellites, fix_quality, is_simulated
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                gps_data.get('vehicle_id', 1),
                gps_data.get('latitude'),
                gps_data.get('longitude'),
                gps_data.get('speed_kmh', 0.0),
                gps_data.get('heading', 0.0),
                gps_data.get('altitude', 0.0),
                gps_data.get('satellites', 0),
                gps_data.get('fix_quality', '3D_FIX'),
                1 if gps_data.get('is_simulated') else 0
            ))

        # Forward GPS to MongoDB Atlas Cloud
        try:
            from mongo_service import mongo_service
            mongo_service.save_gps(gps_data)
        except Exception:
            pass
    finally:
        conn.close()

def get_latest_gps(include_simulated=False):
    """Fetch latest recorded vehicle location."""
    conn = get_connection()
    try:
        cursor = conn.cursor()
        if include_simulated:
            cursor.execute("SELECT * FROM gps_records ORDER BY id DESC LIMIT 1")
        else:
            cursor.execute("SELECT * FROM gps_records WHERE is_simulated = 0 ORDER BY id DESC LIMIT 1")
        row = cursor.fetchone()
        return dict(row) if row else None
    finally:
        conn.close()

def get_gps_history(limit=50, include_simulated=False):
    """Fetch GPS breadcrumb trajectory trail."""
    conn = get_connection()
    try:
        cursor = conn.cursor()
        if include_simulated:
            cursor.execute("SELECT * FROM gps_records ORDER BY id DESC LIMIT ?", (limit,))
        else:
            cursor.execute("SELECT * FROM gps_records WHERE is_simulated = 0 ORDER BY id DESC LIMIT ?", (limit,))
        rows = cursor.fetchall()
        return [dict(r) for r in reversed(rows)]
    finally:
        conn.close()

# --- ALERTS & AUDIT LOG HELPERS ---

def normalize_alert_priority(severity=None, event=None, sensor=None):
    """Classify alert severity/event context cleanly into CRITICAL, WARNING, or INFO."""
    sev = str(severity or '').upper().strip()
    ev = str(event or '').upper().strip()
    sen = str(sensor or '').upper().strip()

    if sev in ('CRITICAL',) or any(k in ev for k in ('ACCIDENT', 'PROLONGED', 'DROWSINESS', 'OBSTACLE', 'EMERGENCY STOP', 'CLOSE OBSTACLE', 'CRITICAL')):
        if 'RESTORED' in ev or 'CLEARED' in ev or 'RECOVERY' in sev or 'RESOLVED' in ev:
            return 'INFO'
        if 'CAUTION' in ev and sev != 'CRITICAL':
            return 'WARNING'
        return 'CRITICAL'
    if sev in ('WARN', 'WARNING', 'DANGER') or any(k in ev for k in ('WARNING', 'ALCOHOL', 'GAS', 'CAUTION', 'CLOSED')):
        if 'NORMAL' in ev or 'CLEARED' in ev or 'RESTORED' in ev or 'RECOVERY' in sev:
            return 'INFO'
        return 'WARNING'
    if sev in ('RECOVERY', 'INFO', 'SAFE', 'NORMAL'):
        return 'INFO'
    if 'VIBRATION' in sen and 'IMPACT' in ev:
        return 'CRITICAL'
    return 'INFO'


def _derive_active_key(sensor, priority, event='', explicit_key=None):
    if explicit_key:
        return str(explicit_key).strip()[:120]
    s = str(sensor or 'SYSTEM').upper().strip()
    if 'EYE' in s or 'DROWS' in s:
        base = 'eye'
    elif 'MQ-3' in s or 'MQ3' in s or 'ALCOHOL' in s:
        base = 'mq3'
    elif 'MQ-135' in s or 'MQ135' in s or 'AIR' in s or 'GAS' in s:
        base = 'mq135'
    elif 'VIB' in s or 'SW-420' in s or 'IMPACT' in s:
        base = 'vibration'
    elif 'ULTRA' in s or 'CLEARANCE' in s or 'DISTANCE' in s:
        base = 'ultrasonic'
    elif 'IR' in s or 'OBJECT' in s or 'OBSTACLE' in s:
        base = 'ir'
    elif 'SMS' in s or 'GSM' in s or 'CELLULAR' in s:
        base = 'sms'
    elif 'ARDUINO' in s or 'CONTROLLER' in s or 'HARDWARE' in s:
        base = 'arduino'
    else:
        base = re_sub_slug(s) if 're_sub_slug' in globals() else s.lower().replace(' ', '_')[:32]
    return f"{base}:{priority}"


def _serialize_alert_row(row):
    d = dict(row)
    aid = d.get('id')
    if not d.get('alert_uid'):
        d['alert_uid'] = f"ALRT-{aid:06d}" if isinstance(aid, int) else f"ALRT-{uuid.uuid4().hex[:8].upper()}"
    d['priority'] = normalize_alert_priority(d.get('priority') or d.get('severity'), d.get('event'), d.get('sensor'))
    d['title'] = d.get('event') or 'Safety Event'
    d['description'] = d.get('trigger_reason') or 'Threshold condition met'
    d['acknowledged'] = 1 if d.get('acknowledged') else 0
    d['resolved'] = 1 if d.get('resolved') else 0
    d['sms_status'] = (d.get('sms_status') or 'NOT_REQUIRED').upper()
    return d


def create_safety_alert_detailed(alert, dedup_active=True):
    """
    Create a persistent alert with priority classification and active-event deduplication.
    If an unresolved alert already exists for the same active_key & priority, update its latest
    reading and reuse it rather than flooding duplicate alert rows.
    """
    conn = get_connection()
    try:
        op_user_id = alert.get('operator_user_id')
        op_id = alert.get('operator_id')
        op_name = alert.get('operator_name')
        sess_id = alert.get('session_id')
        sess_code = alert.get('session_code')
        veh_id = alert.get('vehicle_id', 1)

        priority = normalize_alert_priority(
            alert.get('priority') or alert.get('severity'),
            alert.get('event') or alert.get('title'),
            alert.get('sensor')
        )
        raw_sev = str(alert.get('severity') or priority).upper().strip()
        active_key = _derive_active_key(
            alert.get('sensor'),
            priority,
            alert.get('event') or alert.get('title') or '',
            alert.get('active_key')
        )
        sms_status = str(alert.get('sms_status') or ('PENDING' if alert.get('sms_pending') else 'NOT_REQUIRED')).upper().strip()
        sms_event_id = alert.get('sms_event_id')

        with conn:
            cursor = conn.cursor()
            if sess_id is None:
                cursor.execute(
                    "SELECT * FROM monitoring_sessions WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1"
                )
                active_sess = cursor.fetchone()
                if active_sess:
                    sess_id = active_sess['id']
                    sess_code = active_sess['session_code']
                    if op_user_id is None:
                        op_user_id = active_sess['operator_user_id']
                        op_id = active_sess['operator_id']
                        op_name = active_sess['operator_name']
                    if active_sess['assigned_vehicle_id']:
                        veh_id = active_sess['assigned_vehicle_id']

            if dedup_active and priority in ('CRITICAL', 'WARNING') and active_key:
                cursor.execute("""
                    SELECT * FROM safety_alerts
                    WHERE active_key = ? AND priority = ? AND COALESCE(resolved, 0) = 0
                    ORDER BY id DESC LIMIT 1
                """, (active_key, priority))
                existing = cursor.fetchone()
                if existing:
                    cursor.execute("""
                        UPDATE safety_alerts
                        SET trigger_value = ?, trigger_reason = COALESCE(?, trigger_reason),
                            motor_state = COALESCE(?, motor_state),
                            timestamp = CURRENT_TIMESTAMP
                        WHERE id = ?
                    """, (
                        str(alert.get('trigger_value', existing['trigger_value'] or 'Nominal')),
                        alert.get('trigger_reason') or alert.get('description'),
                        alert.get('motor_state'),
                        existing['id']
                    ))
                    cursor.execute("SELECT * FROM safety_alerts WHERE id = ?", (existing['id'],))
                    updated_row = cursor.fetchone()
                    return {"id": existing['id'], "alert": _serialize_alert_row(updated_row), "deduplicated": True}

            alert_uid = alert.get('alert_uid') or f"ALRT-{uuid.uuid4().hex[:10].upper()}"
            cursor.execute("""
                INSERT INTO safety_alerts (
                    vehicle_id, severity, sensor, pin, event, trigger_value,
                    threshold, trigger_reason, motor_state, source,
                    operator_user_id, operator_id, operator_name, session_id, session_code,
                    alert_uid, priority, active_key, sms_status, sms_event_id
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                veh_id,
                raw_sev,
                alert.get('sensor', 'Safety Interlock'),
                alert.get('pin', 'N/A'),
                alert.get('event') or alert.get('title') or 'Safety Event',
                str(alert.get('trigger_value', 'Nominal')),
                str(alert.get('threshold', 'N/A')),
                alert.get('trigger_reason') or alert.get('description') or 'Threshold condition met',
                alert.get('motor_state', 'STANDBY'),
                alert.get('source', 'HARDWARE'),
                op_user_id,
                op_id,
                op_name,
                sess_id,
                sess_code,
                alert_uid,
                priority,
                active_key,
                sms_status,
                sms_event_id
            ))
            last_id = cursor.lastrowid
            if sess_id is not None and priority in ('CRITICAL', 'WARNING'):
                cursor.execute(
                    "UPDATE monitoring_sessions SET alerts_count = alerts_count + 1 WHERE id = ?",
                    (sess_id,)
                )
            cursor.execute("SELECT * FROM safety_alerts WHERE id = ?", (last_id,))
            created_row = cursor.fetchone()

        # Forward safety alert to MongoDB Atlas Cloud
        try:
            from mongo_service import mongo_service
            mongo_service.save_alert({
                **alert,
                "id": last_id,
                "alert_uid": alert_uid,
                "priority": priority,
                "operator_id": op_id,
                "operator_name": op_name,
                "session_code": sess_code
            })
        except Exception:
            pass

        return {"id": last_id, "alert": _serialize_alert_row(created_row), "deduplicated": False}
    finally:
        conn.close()


def create_safety_alert(alert):
    """Log an audit safety event or hazard trip and return alert row id (backward-compatible wrapper)."""
    res = create_safety_alert_detailed(alert, dedup_active=bool(alert.get('dedup_active', True)))
    return res["id"]


def get_alert_by_id(alert_id):
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute("SELECT * FROM safety_alerts WHERE id = ?", (alert_id,))
        row = cur.fetchone()
        return _serialize_alert_row(row) if row else None
    finally:
        conn.close()


def get_alerts(severity=None, limit=50, operator_user_id=None, operator_id=None, session_id=None,
               priority=None, sensor=None, resolved=None, search=None, sort='priority'):
    """Retrieve safety alerts with priority sorting, sensor/resolved filters, search, and operator scoping."""
    conn = get_connection()
    try:
        cursor = conn.cursor()
        clauses = []
        params = []
        if priority and str(priority).upper() != 'ALL':
            p_up = str(priority).upper()
            if p_up == 'WARNING':
                clauses.append("(UPPER(COALESCE(priority, '')) = 'WARNING' OR UPPER(severity) IN ('WARN', 'WARNING'))")
            else:
                clauses.append("UPPER(COALESCE(priority, severity)) = ?")
                params.append(p_up)
        elif severity and severity.upper() != 'ALL':
            clauses.append("UPPER(severity) = ?")
            params.append(severity.upper())

        if sensor and str(sensor).upper() != 'ALL':
            clauses.append("LOWER(sensor) LIKE ?")
            params.append(f"%{sensor.strip().lower()}%")
        if resolved is not None and str(resolved).upper() != 'ALL':
            clauses.append("COALESCE(resolved, 0) = ?")
            params.append(1 if str(resolved).lower() in ('1', 'true', 'resolved') else 0)
        if search and str(search).strip():
            q = f"%{str(search).strip().lower()}%"
            clauses.append("(LOWER(COALESCE(alert_uid, '')) LIKE ? OR LOWER(sensor) LIKE ? OR LOWER(event) LIKE ? OR LOWER(COALESCE(trigger_reason, '')) LIKE ?)")
            params.extend([q, q, q, q])
        if operator_user_id is not None:
            clauses.append("operator_user_id = ?")
            params.append(operator_user_id)
        if operator_id:
            clauses.append("LOWER(operator_id) = LOWER(?)")
            params.append(operator_id)
        if session_id is not None:
            clauses.append("session_id = ?")
            params.append(session_id)

        where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        if sort == 'priority':
            order_sql = """
                ORDER BY COALESCE(resolved, 0) ASC,
                CASE UPPER(COALESCE(priority, severity))
                    WHEN 'CRITICAL' THEN 0
                    WHEN 'WARNING' THEN 1
                    WHEN 'WARN' THEN 1
                    ELSE 2
                END ASC,
                id DESC
            """
        else:
            order_sql = "ORDER BY id DESC"
        params.append(limit)
        cursor.execute(f"SELECT * FROM safety_alerts {where_sql} {order_sql} LIMIT ?", params)
        rows = cursor.fetchall()
        return [_serialize_alert_row(r) for r in rows]
    finally:
        conn.close()


def get_alert_priority_summary(operator_user_id=None, operator_id=None):
    conn = get_connection()
    try:
        cur = conn.cursor()
        clauses = ["COALESCE(source, 'HARDWARE') != 'BACKEND'"]
        params = []
        if operator_user_id is not None:
            clauses.append("operator_user_id = ?")
            params.append(operator_user_id)
        if operator_id:
            clauses.append("LOWER(operator_id) = LOWER(?)")
            params.append(operator_id)
        where_sql = "WHERE " + " AND ".join(clauses)
        cur.execute(f"""
            SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN COALESCE(resolved, 0) = 0 AND UPPER(COALESCE(priority, severity)) = 'CRITICAL' THEN 1 ELSE 0 END) AS critical_active,
                SUM(CASE WHEN COALESCE(resolved, 0) = 0 AND UPPER(COALESCE(priority, severity)) IN ('WARNING', 'WARN') THEN 1 ELSE 0 END) AS warning_active,
                SUM(CASE WHEN COALESCE(resolved, 0) = 0 AND UPPER(COALESCE(priority, severity)) NOT IN ('CRITICAL', 'WARNING', 'WARN') THEN 1 ELSE 0 END) AS info_active,
                SUM(CASE WHEN COALESCE(acknowledged, 0) = 0 AND COALESCE(resolved, 0) = 0 THEN 1 ELSE 0 END) AS unacknowledged,
                SUM(CASE WHEN COALESCE(resolved, 0) = 1 THEN 1 ELSE 0 END) AS resolved_count
            FROM safety_alerts {where_sql}
        """, params)
        r = cur.fetchone()
        return {
            "total": int(r["total"] or 0),
            "critical_active": int(r["critical_active"] or 0),
            "warning_active": int(r["warning_active"] or 0),
            "info_active": int(r["info_active"] or 0),
            "unacknowledged": int(r["unacknowledged"] or 0),
            "resolved": int(r["resolved_count"] or 0)
        }
    finally:
        conn.close()


def update_alert_ack_status(alert_id, actor_id=None, operator_user_id=None):
    """Scoped acknowledge helper returning ('OK' | 'NOT_FOUND' | 'FORBIDDEN', updated_alert)."""
    conn = get_connection()
    try:
        with conn:
            cur = conn.cursor()
            cur.execute("SELECT * FROM safety_alerts WHERE id = ?", (alert_id,))
            existing = cur.fetchone()
            if not existing:
                return 'NOT_FOUND', None
            if operator_user_id is not None and existing['operator_user_id'] != operator_user_id:
                return 'FORBIDDEN', None
            cur.execute("""
                UPDATE safety_alerts
                SET acknowledged = 1,
                    acknowledged_at = COALESCE(acknowledged_at, CURRENT_TIMESTAMP),
                    acknowledged_by = COALESCE(?, acknowledged_by)
                WHERE id = ?
            """, (actor_id, alert_id))
            cur.execute("SELECT * FROM safety_alerts WHERE id = ?", (alert_id,))
            updated = cur.fetchone()
        try:
            from mongo_service import mongo_service
            mongo_service.acknowledge_alert(alert_id)
        except Exception:
            pass
        return 'OK', _serialize_alert_row(updated)
    finally:
        conn.close()


def resolve_alert_scoped(alert_id, resolved_by=None, operator_user_id=None):
    """Scoped resolve helper returning ('OK' | 'NOT_FOUND' | 'FORBIDDEN', updated_alert)."""
    conn = get_connection()
    try:
        with conn:
            cur = conn.cursor()
            cur.execute("SELECT * FROM safety_alerts WHERE id = ?", (alert_id,))
            existing = cur.fetchone()
            if not existing:
                return 'NOT_FOUND', None
            if operator_user_id is not None and existing['operator_user_id'] != operator_user_id:
                return 'FORBIDDEN', None
            cur.execute("""
                UPDATE safety_alerts
                SET resolved = 1,
                    resolved_at = COALESCE(resolved_at, CURRENT_TIMESTAMP),
                    resolved_by = COALESCE(?, resolved_by),
                    acknowledged = 1,
                    acknowledged_at = COALESCE(acknowledged_at, CURRENT_TIMESTAMP),
                    acknowledged_by = COALESCE(acknowledged_by, ?)
                WHERE id = ?
            """, (resolved_by, resolved_by, alert_id))
            cur.execute("SELECT * FROM safety_alerts WHERE id = ?", (alert_id,))
            updated = cur.fetchone()
        return 'OK', _serialize_alert_row(updated)
    finally:
        conn.close()


def acknowledge_all_alerts(actor_id=None, operator_user_id=None):
    conn = get_connection()
    try:
        with conn:
            if operator_user_id is not None:
                cur = conn.execute("""
                    UPDATE safety_alerts
                    SET acknowledged = 1,
                        acknowledged_at = COALESCE(acknowledged_at, CURRENT_TIMESTAMP),
                        acknowledged_by = COALESCE(?, acknowledged_by)
                    WHERE COALESCE(acknowledged, 0) = 0 AND operator_user_id = ?
                """, (actor_id, operator_user_id))
            else:
                cur = conn.execute("""
                    UPDATE safety_alerts
                    SET acknowledged = 1,
                        acknowledged_at = COALESCE(acknowledged_at, CURRENT_TIMESTAMP),
                        acknowledged_by = COALESCE(?, acknowledged_by)
                    WHERE COALESCE(acknowledged, 0) = 0
                """, (actor_id,))
            return cur.rowcount
    finally:
        conn.close()


def clear_resolved_alerts():
    """Delete only resolved alerts, keeping all active/unresolved alerts intact."""
    conn = get_connection()
    try:
        with conn:
            cur = conn.execute("DELETE FROM safety_alerts WHERE COALESCE(resolved, 0) = 1")
            return cur.rowcount
    finally:
        conn.close()


def update_alert_sms_status_for_event(event_type_or_sensor, sms_status, sms_event_id=None):
    """Associate SMS delivery status (PENDING, SENT, DELIVERED, FAILED) with matching latest alert."""
    conn = get_connection()
    try:
        ev = str(event_type_or_sensor or '').upper().strip()
        sensor_hint = 'eye' if 'EYE' in ev else ('mq3' if 'ALCOHOL' in ev or 'MQ3' in ev else ('mq135' if 'GAS' in ev or 'MQ135' in ev else ('vibration' if 'ACCIDENT' in ev or 'VIB' in ev else ('ultrasonic' if 'DIST' in ev or 'ULTRA' in ev else ('ir' if 'OBSTACLE' in ev or 'IR' in ev else '')))))
        with conn:
            cur = conn.cursor()
            if sms_event_id:
                cur.execute("SELECT id FROM safety_alerts WHERE sms_event_id = ? ORDER BY id DESC LIMIT 1", (sms_event_id,))
                row = cur.fetchone()
                if row:
                    cur.execute("UPDATE safety_alerts SET sms_status = ? WHERE id = ?", (sms_status, row['id']))
                    return True
            if sensor_hint:
                cur.execute("""
                    SELECT id FROM safety_alerts
                    WHERE LOWER(COALESCE(active_key, '')) LIKE ? OR LOWER(sensor) LIKE ?
                    ORDER BY COALESCE(resolved, 0) ASC, id DESC LIMIT 1
                """, (f"{sensor_hint}%", f"%{sensor_hint}%"))
                row = cur.fetchone()
                if row:
                    cur.execute("UPDATE safety_alerts SET sms_status = ?, sms_event_id = COALESCE(?, sms_event_id) WHERE id = ?", (sms_status, sms_event_id, row['id']))
                    return True
        return False
    finally:
        conn.close()


def acknowledge_alert(alert_id, operator_user_id=None):
    """Mark an alert as acknowledged (scoped to operator when provided)."""
    status, _ = update_alert_ack_status(alert_id, operator_user_id=operator_user_id)
    return status == 'OK'


def clear_alerts():
    """Clear acknowledged alerts or archive history."""
    conn = get_connection()
    try:
        with conn:
            conn.execute("DELETE FROM safety_alerts")

        try:
            from mongo_service import mongo_service
            mongo_service.clear_alerts()
        except Exception:
            pass
        return True
    finally:
        conn.close()

# --- DEVICE MANAGEMENT HELPERS ---

def get_devices():
    """Return all registered hardware devices with computed online status."""
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM devices ORDER BY id ASC")
        rows = cursor.fetchall()
        devices = []
        now = datetime.utcnow()
        for r in rows:
            d = dict(r)
            # Evaluate online status: if last heartbeat is older than 5 seconds, mark OFFLINE
            if d.get('last_heartbeat'):
                try:
                    hb_time = datetime.strptime(d['last_heartbeat'], "%Y-%m-%d %H:%M:%S")
                    diff_sec = (now - hb_time).total_seconds()
                    if diff_sec > 6.0:
                        d['status'] = 'OFFLINE'
                except Exception:
                    pass
            devices.append(d)
        return devices
    finally:
        conn.close()

def update_device_status(device_id, status, port=None):
    """Update hardware status and communication port."""
    conn = get_connection()
    try:
        with conn:
            if port:
                conn.execute("""
                    UPDATE devices SET status = ?, port_name = ?, last_heartbeat = CURRENT_TIMESTAMP
                    WHERE device_id = ?
                """, (status, port, device_id))
            else:
                conn.execute("""
                    UPDATE devices SET status = ?, last_heartbeat = CURRENT_TIMESTAMP
                    WHERE device_id = ?
                """, (status, device_id))
    finally:
        conn.close()

# --- CONFIGURATION HELPERS ---

def get_all_config():
    """Get dictionary of all configuration key-values."""
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT key, value FROM system_config")
        rows = cursor.fetchall()
        return {r['key']: r['value'] for r in rows}
    finally:
        conn.close()

def set_config_value(key, value):
    """Set a single configuration key."""
    conn = get_connection()
    try:
        with conn:
            conn.execute("""
                INSERT INTO system_config (key, value, updated_at)
                VALUES (?, ?, CURRENT_TIMESTAMP)
                ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
            """, (key, str(value)))
    finally:
        conn.close()

def update_config_dict(config_dict):
    """Bulk update configuration parameters."""
    conn = get_connection()
    try:
        with conn:
            for k, v in config_dict.items():
                conn.execute("""
                    INSERT INTO system_config (key, value, updated_at)
                    VALUES (?, ?, CURRENT_TIMESTAMP)
                    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
                """, (k, str(v)))

        try:
            from mongo_service import mongo_service
            mongo_service.save_config("thresholds", config_dict)
        except Exception:
            pass
    finally:
        conn.close()

# --- ANALYTICS SUMMARY HELPERS ---

def get_analytics_summary(period='day', include_simulated=False):
    """
    Calculate real statistical aggregations from actual database records.
    Never returns fabricated metrics.
    """
    conn = get_connection()
    try:
        cursor = conn.cursor()

        # Determine time window
        time_modifier = '-1 day'
        if period == 'week':
            time_modifier = '-7 days'
        elif period == 'month':
            time_modifier = '-30 days'

        sim_clause = "" if include_simulated else "AND is_simulated = 0"

        # Real sensor sample aggregates
        cursor.execute(f"""
            SELECT
                COUNT(*) as total_samples,
                AVG(eye_raw) as avg_eye,
                MIN(eye_raw) as min_eye,
                MAX(eye_raw) as max_eye,
                AVG(mq3_raw) as avg_mq3,
                MIN(mq3_raw) as min_mq3,
                MAX(mq3_raw) as max_mq3,
                AVG(mq135_raw) as avg_mq135,
                MIN(mq135_raw) as min_mq135,
                MAX(mq135_raw) as max_mq135,
                AVG(distance_cm) as avg_distance
            FROM sensor_readings
            WHERE timestamp >= datetime('now', '{time_modifier}') {sim_clause}
        """)
        stats_row = cursor.fetchone()

        # Count safety interlock events (exclude system startup info from hazard counts)
        cursor.execute(f"""
            SELECT
                COUNT(CASE WHEN severity = 'CRITICAL' THEN 1 END) as critical_count,
                COUNT(CASE WHEN severity = 'WARN' OR severity = 'WARNING' THEN 1 END) as warning_count,
                COUNT(CASE WHEN severity = 'RECOVERY' THEN 1 END) as recovery_count,
                COUNT(*) as total_alerts
            FROM safety_alerts
            WHERE timestamp >= datetime('now', '{time_modifier}')
              AND source != 'BACKEND'
        """)
        alert_stats = cursor.fetchone()

        total_samples = stats_row['total_samples'] if stats_row else 0
        eye_obj = {
            "avg": round(stats_row['avg_eye'], 1) if stats_row and stats_row['avg_eye'] is not None else None,
            "min": stats_row['min_eye'] if stats_row else None,
            "max": stats_row['max_eye'] if stats_row else None
        }
        mq3_obj = {
            "avg": round(stats_row['avg_mq3'], 1) if stats_row and stats_row['avg_mq3'] is not None else None,
            "min": stats_row['min_mq3'] if stats_row else None,
            "max": stats_row['max_mq3'] if stats_row else None
        }
        mq135_obj = {
            "avg": round(stats_row['avg_mq135'], 1) if stats_row and stats_row['avg_mq135'] is not None else None,
            "min": stats_row['min_mq135'] if stats_row else None,
            "max": stats_row['max_mq135'] if stats_row else None
        }
        alerts_obj = {
            "critical": alert_stats['critical_count'] if alert_stats else 0,
            "warn": alert_stats['warning_count'] if alert_stats else 0,
            "warning": alert_stats['warning_count'] if alert_stats else 0,
            "recovery": alert_stats['recovery_count'] if alert_stats else 0,
            "total": alert_stats['total_alerts'] if alert_stats else 0
        }

        return {
            "period": period,
            "samples_recorded": total_samples,
            "samples_count": total_samples,
            "eye_metrics": eye_obj,
            "eye_blink": eye_obj,
            "alcohol_mq3": mq3_obj,
            "mq3_alcohol": mq3_obj,
            "gas_mq135": mq135_obj,
            "mq135_gas": mq135_obj,
            "proximity_cm": {
                "avg": round(stats_row['avg_distance'], 1) if stats_row and stats_row['avg_distance'] is not None else None
            },
            "alerts": alerts_obj,
            "alerts_summary": alerts_obj
        }
    finally:
        conn.close()

# --- DUAL-CHANNEL EMERGENCY SMS HELPERS ---

def get_emergency_contacts():
    """Fetch configured emergency contacts."""
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM emergency_contacts ORDER BY CASE WHEN role='PRIMARY' THEN 0 ELSE 1 END, id ASC")
        return [dict(r) for r in cursor.fetchall()]
    finally:
        conn.close()

def upsert_emergency_contact(role, label, country_code, phone_number, enabled=True):
    """Create or update an authorized emergency contact by role (PRIMARY/SECONDARY)."""
    conn = get_connection()
    try:
        with conn:
            conn.execute("""
                INSERT INTO emergency_contacts (role, label, country_code, phone_number, enabled, updated_at)
                VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
                ON CONFLICT(role) DO UPDATE SET
                    label = excluded.label,
                    country_code = excluded.country_code,
                    phone_number = excluded.phone_number,
                    enabled = excluded.enabled,
                    updated_at = CURRENT_TIMESTAMP
            """, (role, label, country_code, phone_number, 1 if enabled else 0))
    finally:
        conn.close()

def get_sms_event_by_idempotency(idempotency_key):
    """Look up an SMS event by idempotency key to prevent duplicate dispatch."""
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM sms_events WHERE idempotency_key = ?", (idempotency_key,))
        row = cursor.fetchone()
        return dict(row) if row else None
    finally:
        conn.close()

def create_sms_event(event_dict):
    """Insert a new emergency SMS event record."""
    conn = get_connection()
    try:
        with conn:
            conn.execute("""
                INSERT INTO sms_events (
                    event_id, idempotency_key, event_type, severity, sensor_source,
                    vehicle_id, trigger_value, recipient_phone, message_body, routing_mode,
                    preferred_channel, fallback_channel, active_channel, final_status,
                    primary_failure_reason, backup_result, duplicate_risk_note,
                    retry_count, max_retries, next_retry_at, is_test
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                event_dict['event_id'],
                event_dict['idempotency_key'],
                event_dict['event_type'],
                event_dict['severity'],
                event_dict['sensor_source'],
                event_dict.get('vehicle_id', 'EXHAUST-PROTO-01'),
                str(event_dict.get('trigger_value', '')),
                event_dict['recipient_phone'],
                event_dict['message_body'],
                event_dict['routing_mode'],
                event_dict['preferred_channel'],
                event_dict.get('fallback_channel'),
                event_dict.get('active_channel'),
                event_dict.get('final_status', 'QUEUED'),
                event_dict.get('primary_failure_reason'),
                event_dict.get('backup_result'),
                event_dict.get('duplicate_risk_note'),
                event_dict.get('retry_count', 0),
                event_dict.get('max_retries', 2),
                event_dict.get('next_retry_at'),
                1 if event_dict.get('is_test') else 0
            ))
    finally:
        conn.close()

def update_sms_event(event_id, **fields):
    """Update status/retry/failure fields on an existing SMS event."""
    if not fields:
        return
    allowed = {
        'active_channel', 'final_status', 'primary_failure_reason', 'backup_result',
        'duplicate_risk_note', 'retry_count', 'next_retry_at'
    }
    updates = {k: v for k, v in fields.items() if k in allowed}
    if not updates:
        return
    clauses = ", ".join(f"{k} = ?" for k in updates.keys())
    values = list(updates.values()) + [event_id]
    conn = get_connection()
    try:
        with conn:
            conn.execute(f"UPDATE sms_events SET {clauses}, updated_at = CURRENT_TIMESTAMP WHERE event_id = ?", values)
    finally:
        conn.close()

def create_sms_attempt(event_id, channel, attempt_number=1, status='QUEUED', crqid=None):
    """Insert an SMS transmission attempt row and return its integer ID."""
    conn = get_connection()
    try:
        with conn:
            cur = conn.execute("""
                INSERT INTO sms_attempts (event_id, channel, attempt_number, status, crqid)
                VALUES (?, ?, ?, ?, ?)
            """, (event_id, channel, attempt_number, status, crqid))
            return cur.lastrowid
    finally:
        conn.close()

def update_sms_attempt(attempt_id, **fields):
    """Update status, request_id, modem/provider response, or error details on an attempt."""
    if not fields:
        return
    allowed = {'status', 'request_id', 'modem_response', 'provider_response', 'http_status', 'error_reason', 'duplicate_uncertain'}
    updates = {k: v for k, v in fields.items() if k in allowed}
    if not updates:
        return
    clauses = ", ".join(f"{k} = ?" for k in updates.keys())
    values = list(updates.values()) + [attempt_id]
    conn = get_connection()
    try:
        with conn:
            conn.execute(f"UPDATE sms_attempts SET {clauses}, updated_at = CURRENT_TIMESTAMP WHERE id = ?", values)
    finally:
        conn.close()

def record_sms_delivery_report(dlr_dict):
    """Persist an incoming provider DLR report and update matching attempt & parent SMS event."""
    conn = get_connection()
    try:
        req_id = dlr_dict.get('request_id')
        crqid = dlr_dict.get('crqid')
        delivered = bool(dlr_dict.get('delivered'))
        raw_status = str(dlr_dict.get('raw_status', ''))
        desc = str(dlr_dict.get('description', ''))
        failed_reason = dlr_dict.get('failed_reason')
        new_status = 'DELIVERED' if delivered else 'FAILED'

        with conn:
            conn.execute("""
                INSERT INTO sms_delivery_reports (
                    request_id, crqid, channel, recipient_phone, raw_status, description, delivered, failed_reason, raw_payload
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                req_id, crqid, dlr_dict.get('channel', 'MSG91'), dlr_dict.get('recipient_phone'),
                raw_status, desc, 1 if delivered else 0, failed_reason, json.dumps(dlr_dict.get('raw_payload', {}))
            ))

            # Match by CRQID first (exact recipient attempt), then request_id
            cursor = conn.cursor()
            match_rows = []
            if crqid:
                cursor.execute("SELECT id, event_id FROM sms_attempts WHERE crqid = ?", (crqid,))
                match_rows = cursor.fetchall()
            if not match_rows and req_id:
                cursor.execute("SELECT id, event_id FROM sms_attempts WHERE request_id = ?", (req_id,))
                match_rows = cursor.fetchall()

            for row in match_rows:
                conn.execute(
                    "UPDATE sms_attempts SET status = ?, error_reason = COALESCE(?, error_reason), updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                    (new_status, failed_reason, row['id'])
                )
                if delivered:
                    conn.execute(
                        "UPDATE sms_events SET final_status = 'DELIVERED', next_retry_at = NULL, updated_at = CURRENT_TIMESTAMP WHERE event_id = ?",
                        (row['event_id'],)
                    )
                else:
                    conn.execute(
                        "UPDATE sms_events SET final_status = 'FAILED', updated_at = CURRENT_TIMESTAMP WHERE event_id = ? AND final_status != 'DELIVERED'",
                        (row['event_id'],)
                    )
            return len(match_rows)
    finally:
        conn.close()

def get_sms_events_with_details(limit=40):
    """Fetch recent SMS events along with their channel attempts and delivery reports."""
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM sms_events ORDER BY created_at DESC, rowid DESC LIMIT ?", (limit,))
        events = [dict(r) for r in cursor.fetchall()]
        for ev in events:
            cursor.execute("SELECT * FROM sms_attempts WHERE event_id = ? ORDER BY id ASC", (ev['event_id'],))
            attempts = [dict(a) for a in cursor.fetchall()]
            ev['attempts'] = attempts
            req_ids = [a['request_id'] for a in attempts if a.get('request_id')]
            crqids = [a['crqid'] for a in attempts if a.get('crqid')]
            dlrs = []
            if req_ids or crqids:
                placeholders_r = ",".join("?" for _ in req_ids) if req_ids else "NULL"
                placeholders_c = ",".join("?" for _ in crqids) if crqids else "NULL"
                params = list(req_ids) + list(crqids)
                cursor.execute(
                    f"SELECT * FROM sms_delivery_reports WHERE request_id IN ({placeholders_r}) OR crqid IN ({placeholders_c}) ORDER BY id DESC",
                    params
                )
                dlrs = [dict(d) for d in cursor.fetchall()]
            ev['delivery_reports'] = dlrs
        return events
    finally:
        conn.close()

def get_due_sms_retries(now_iso):
    """Fetch failed SMS events eligible for controlled retry."""
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT * FROM sms_events
            WHERE final_status IN ('FAILED', 'FALLBACK_ATTEMPTED')
              AND retry_count < max_retries
              AND next_retry_at IS NOT NULL
              AND next_retry_at <= ?
            ORDER BY next_retry_at ASC
            LIMIT 5
        """, (now_iso,))
        return [dict(r) for r in cursor.fetchall()]
    finally:
        conn.close()

# =====================================================================================
# USERS, AUTHENTICATION SESSIONS & VEHICLE MONITORING SESSIONS HELPERS
# =====================================================================================

def count_admins():
    """Return count of existing ADMIN accounts in SQLite."""
    conn = get_connection()
    try:
        row = conn.execute("SELECT COUNT(*) FROM users WHERE role = 'ADMIN'").fetchone()
        return int(row[0]) if row else 0
    finally:
        conn.close()

def get_user_by_username(username):
    """Fetch user record case-insensitively by User ID / Operator ID."""
    if not username:
        return None
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT * FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1",
            (str(username).strip(),)
        ).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()

def get_user_by_id(user_db_id):
    """Fetch user record by internal primary key."""
    conn = get_connection()
    try:
        row = conn.execute("SELECT * FROM users WHERE id = ? LIMIT 1", (user_db_id,)).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()

def resolve_vehicle_label(assigned_vehicle_id=None, assigned_vehicle_text=None):
    """Resolve consistent vehicle ID & display label from registered vehicles table."""
    conn = get_connection()
    try:
        if assigned_vehicle_id is not None and str(assigned_vehicle_id).strip() != '':
            try:
                vid = int(assigned_vehicle_id)
                row = conn.execute("SELECT id, name, license_plate FROM vehicles WHERE id = ?", (vid,)).fetchone()
                if row:
                    return row['id'], f"{row['name']} ({row['license_plate']})"
            except (TypeError, ValueError):
                pass
        if assigned_vehicle_text and str(assigned_vehicle_text).strip():
            txt = str(assigned_vehicle_text).strip()
            row = conn.execute(
                "SELECT id, name, license_plate FROM vehicles WHERE name = ? OR license_plate = ? LIMIT 1",
                (txt, txt)
            ).fetchone()
            if row:
                return row['id'], f"{row['name']} ({row['license_plate']})"
            return None, txt
        return None, ''
    finally:
        conn.close()

def create_user(username, password_hash, role, full_name, mobile_number='', age=None,
                license_number='', gender='', profile_image='', assigned_vehicle_id=None,
                assigned_vehicle='', status='ACTIVE'):
    """Create an ADMIN or OPERATOR account in SQLite."""
    role_norm = 'ADMIN' if str(role).upper() == 'ADMIN' else 'OPERATOR'
    status_norm = 'INACTIVE' if str(status).upper() == 'INACTIVE' else 'ACTIVE'
    veh_id, veh_label = resolve_vehicle_label(assigned_vehicle_id, assigned_vehicle)

    conn = get_connection()
    try:
        with conn:
            cur = conn.execute("""
                INSERT INTO users (
                    username, password_hash, role, full_name, mobile_number, age,
                    license_number, gender, profile_image, assigned_vehicle_id,
                    assigned_vehicle, status
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                str(username).strip(),
                password_hash,
                role_norm,
                str(full_name).strip(),
                str(mobile_number or '').strip(),
                int(age) if age is not None and str(age).strip() != '' else None,
                str(license_number or '').strip(),
                str(gender or '').strip(),
                str(profile_image or '').strip(),
                veh_id,
                veh_label,
                status_norm
            ))
            new_id = cur.lastrowid
        return get_user_by_id(new_id)
    finally:
        conn.close()

def update_user(user_db_id, fields):
    """Update allowed columns on a user record; revokes sessions if deactivated."""
    if not fields:
        return get_user_by_id(user_db_id)

    allowed = {
        'username', 'password_hash', 'full_name', 'mobile_number', 'age',
        'license_number', 'gender', 'profile_image', 'assigned_vehicle_id',
        'assigned_vehicle', 'status', 'preferred_language', 'preferred_theme'
    }
    updates = {k: v for k, v in fields.items() if k in allowed}
    if 'assigned_vehicle_id' in updates or 'assigned_vehicle' in updates:
        vid, vlabel = resolve_vehicle_label(updates.get('assigned_vehicle_id'), updates.get('assigned_vehicle'))
        updates['assigned_vehicle_id'] = vid
        updates['assigned_vehicle'] = vlabel

    if not updates:
        return get_user_by_id(user_db_id)

    clauses = ", ".join(f"{k} = ?" for k in updates.keys())
    values = list(updates.values()) + [user_db_id]
    conn = get_connection()
    try:
        with conn:
            conn.execute(f"UPDATE users SET {clauses}, updated_at = CURRENT_TIMESTAMP WHERE id = ?", values)
            if updates.get('status') == 'INACTIVE':
                conn.execute("UPDATE auth_sessions SET revoked = 1 WHERE user_id = ?", (user_db_id,))
                now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                conn.execute(
                    "UPDATE monitoring_sessions SET status = 'ENDED', ended_at = ? WHERE operator_user_id = ? AND status = 'ACTIVE'",
                    (now_str, user_db_id)
                )
        return get_user_by_id(user_db_id)
    finally:
        conn.close()

def list_operators(search=None):
    """List registered operators with optional search across name, ID, or vehicle."""
    conn = get_connection()
    try:
        if search and str(search).strip():
            like = f"%{str(search).strip()}%"
            rows = conn.execute("""
                SELECT * FROM users
                WHERE role = 'OPERATOR'
                  AND (full_name LIKE ? OR username LIKE ? OR assigned_vehicle LIKE ?)
                ORDER BY full_name ASC, id DESC
            """, (like, like, like)).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM users WHERE role = 'OPERATOR' ORDER BY full_name ASC, id DESC"
            ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()

def find_vehicle_assignee(vehicle_id, exclude_user_db_id=None):
    """Return active operator currently holding vehicle_id (1 active operator per vehicle rule)."""
    if vehicle_id is None or str(vehicle_id).strip() == '':
        return None
    try:
        vid = int(vehicle_id)
    except (TypeError, ValueError):
        return None
    conn = get_connection()
    try:
        if exclude_user_db_id is not None:
            row = conn.execute("""
                SELECT id, username, full_name, status, assigned_vehicle_id, assigned_vehicle
                FROM users
                WHERE role = 'OPERATOR' AND status = 'ACTIVE' AND assigned_vehicle_id = ? AND id != ?
                LIMIT 1
            """, (vid, exclude_user_db_id)).fetchone()
        else:
            row = conn.execute("""
                SELECT id, username, full_name, status, assigned_vehicle_id, assigned_vehicle
                FROM users
                WHERE role = 'OPERATOR' AND status = 'ACTIVE' AND assigned_vehicle_id = ?
                LIMIT 1
            """, (vid,)).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()

def get_recent_operators_summary(limit=5, days=7):
    """Return latest registered operators (newest first) and database-backed recent registration count."""
    try:
        lim = max(1, min(20, int(limit)))
    except (TypeError, ValueError):
        lim = 5
    try:
        recent_days = max(1, min(90, int(days)))
    except (TypeError, ValueError):
        recent_days = 7

    conn = get_connection()
    try:
        rows = conn.execute("""
            SELECT * FROM users
            WHERE role = 'OPERATOR'
            ORDER BY datetime(created_at) DESC, id DESC
            LIMIT ?
        """, (lim,)).fetchall()
        new_count = conn.execute("""
            SELECT COUNT(*) FROM users
            WHERE role = 'OPERATOR'
              AND datetime(created_at) >= datetime('now', ?)
        """, (f"-{recent_days} days",)).fetchone()[0]
        total_ops = conn.execute(
            "SELECT COUNT(*) FROM users WHERE role = 'OPERATOR'"
        ).fetchone()[0]
        awaiting_count = conn.execute("""
            SELECT COUNT(*) FROM users
            WHERE role = 'OPERATOR'
              AND status = 'ACTIVE'
              AND assigned_vehicle_id IS NULL
              AND COALESCE(TRIM(assigned_vehicle), '') = ''
        """).fetchone()[0]
        return {
            "recent_days": recent_days,
            "new_registrations_count": int(new_count or 0),
            "total_operators_count": int(total_ops or 0),
            "awaiting_vehicle_count": int(awaiting_count or 0),
            "operators": [dict(r) for r in rows]
        }
    finally:
        conn.close()

def create_auth_session(token_hash, user_db_id, expires_at_iso, remember_me=False):
    """Persist a hashed authentication session token with expiration."""
    now_iso = datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")
    conn = get_connection()
    try:
        with conn:
            conn.execute("""
                INSERT INTO auth_sessions (token_hash, user_id, remember_me, expires_at, created_at, last_seen_at, revoked)
                VALUES (?, ?, ?, ?, ?, ?, 0)
            """, (token_hash, user_db_id, 1 if remember_me else 0, expires_at_iso, now_iso, now_iso))
    finally:
        conn.close()

def get_auth_session_user(token_hash):
    """Return active user dict if hashed token exists, is unrevoked, unexpired, and user is ACTIVE."""
    if not token_hash:
        return None
    now_iso = datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")
    conn = get_connection()
    try:
        row = conn.execute("""
            SELECT s.id AS session_pk, s.expires_at, s.revoked, s.remember_me, u.*
            FROM auth_sessions s
            JOIN users u ON u.id = s.user_id
            WHERE s.token_hash = ?
            LIMIT 1
        """, (token_hash,)).fetchone()
        if not row:
            return None
        rec = dict(row)
        if rec.get('revoked'):
            return None
        if rec.get('expires_at', '') <= now_iso:
            with conn:
                conn.execute("UPDATE auth_sessions SET revoked = 1 WHERE id = ?", (rec['session_pk'],))
            return None
        if rec.get('status') != 'ACTIVE':
            return None
        if not rec.get('last_seen_at') or str(rec.get('last_seen_at'))[:16] != now_iso[:16]:
            with conn:
                conn.execute("UPDATE auth_sessions SET last_seen_at = ? WHERE id = ?", (now_iso, rec['session_pk']))
        return rec
    finally:
        conn.close()

def revoke_auth_session(token_hash):
    """Revoke a specific authentication session token."""
    if not token_hash:
        return
    conn = get_connection()
    try:
        with conn:
            conn.execute("UPDATE auth_sessions SET revoked = 1 WHERE token_hash = ?", (token_hash,))
    finally:
        conn.close()

def revoke_user_sessions(user_db_id, except_token_hash=None):
    """Revoke all auth sessions for a user (optionally keeping current session)."""
    conn = get_connection()
    try:
        with conn:
            if except_token_hash:
                conn.execute(
                    "UPDATE auth_sessions SET revoked = 1 WHERE user_id = ? AND token_hash != ?",
                    (user_db_id, except_token_hash)
                )
            else:
                conn.execute("UPDATE auth_sessions SET revoked = 1 WHERE user_id = ?", (user_db_id,))
    finally:
        conn.close()

def get_active_monitoring_session(operator_user_id=None):
    """Return currently active vehicle monitoring session (system-wide or for operator)."""
    conn = get_connection()
    try:
        if operator_user_id is not None:
            row = conn.execute(
                "SELECT * FROM monitoring_sessions WHERE operator_user_id = ? AND status = 'ACTIVE' ORDER BY id DESC LIMIT 1",
                (operator_user_id,)
            ).fetchone()
        else:
            row = conn.execute(
                "SELECT * FROM monitoring_sessions WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1"
            ).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()

def start_monitoring_session(user_row):
    """Explicitly start a monitoring session linked to operator identity and assigned vehicle."""
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    date_tag = datetime.now().strftime("%Y%m%d%H%M%S")
    conn = get_connection()
    try:
        with conn:
            # Close any prior active monitoring sessions cleanly before opening a new one
            conn.execute(
                "UPDATE monitoring_sessions SET status = 'ENDED', ended_at = ? WHERE status = 'ACTIVE'",
                (now_str,)
            )
            session_code = f"MON-{date_tag}-{user_row['username'].upper()}"
            cur = conn.execute("""
                INSERT INTO monitoring_sessions (
                    session_code, operator_user_id, operator_id, operator_name,
                    assigned_vehicle_id, assigned_vehicle, started_at, status, alerts_count
                ) VALUES (?, ?, ?, ?, ?, ?, ?, 'ACTIVE', 0)
            """, (
                session_code,
                user_row['id'],
                user_row['username'],
                user_row['full_name'],
                user_row.get('assigned_vehicle_id'),
                user_row.get('assigned_vehicle') or '',
                now_str
            ))
            new_id = cur.lastrowid
        row = conn.execute("SELECT * FROM monitoring_sessions WHERE id = ?", (new_id,)).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()

def stop_monitoring_session(user_row=None):
    """Stop active monitoring session and record end time."""
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    conn = get_connection()
    try:
        with conn:
            if user_row and user_row.get('role') != 'ADMIN':
                active = conn.execute(
                    "SELECT * FROM monitoring_sessions WHERE operator_user_id = ? AND status = 'ACTIVE' ORDER BY id DESC LIMIT 1",
                    (user_row['id'],)
                ).fetchone()
            else:
                active = conn.execute(
                    "SELECT * FROM monitoring_sessions WHERE status = 'ACTIVE' ORDER BY id DESC LIMIT 1"
                ).fetchone()
            if not active:
                return None
            conn.execute(
                "UPDATE monitoring_sessions SET status = 'ENDED', ended_at = ? WHERE id = ?",
                (now_str, active['id'])
            )
            row = conn.execute("SELECT * FROM monitoring_sessions WHERE id = ?", (active['id'],)).fetchone()
            return dict(row) if row else None
    finally:
        conn.close()

def list_monitoring_sessions(operator_user_id=None, operator_id=None, limit=50):
    """Retrieve monitoring session logs (filterable by operator)."""
    conn = get_connection()
    try:
        clauses = []
        params = []
        if operator_user_id is not None:
            clauses.append("operator_user_id = ?")
            params.append(operator_user_id)
        if operator_id:
            clauses.append("LOWER(operator_id) = LOWER(?)")
            params.append(operator_id)
        where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        params.append(limit)
        rows = conn.execute(
            f"SELECT * FROM monitoring_sessions {where_sql} ORDER BY id DESC LIMIT ?",
            params
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()

def get_diagnostics_config():
    """Return normalized sensor timeout and optional-module configuration."""
    cfg = get_all_config()
    try:
        stale_ms = max(1000, min(60000, int(float(cfg.get('sensor_stale_timeout_ms', 3500)))))
    except (TypeError, ValueError):
        stale_ms = 3500
    try:
        offline_ms = max(stale_ms + 1000, min(120000, int(float(cfg.get('sensor_offline_timeout_ms', 7000)))))
    except (TypeError, ValueError):
        offline_ms = max(7000, stale_ms * 2)
    us_cfg = str(cfg.get('ultrasonic_configured', 'false')).strip().lower() in ('1', 'true', 'yes', 'on')
    return {
        "stale_timeout_ms": stale_ms,
        "offline_timeout_ms": offline_ms,
        "ultrasonic_configured": us_cfg
    }

# --- SMART RECOMMENDATIONS HELPERS ---

_REC_PRIORITY_MAP = {'CRITICAL': 0, 'WARNING': 1, 'WARN': 1, 'INFO': 2}

def _normalize_rec_severity(val):
    s = str(val or 'INFO').upper().strip()
    if s == 'CRITICAL':
        return 'CRITICAL'
    if s in ('WARN', 'WARNING'):
        return 'WARNING'
    return 'INFO'

def _serialize_recommendation_row(row):
    d = dict(row)
    d['severity'] = _normalize_rec_severity(d.get('severity'))
    d['status'] = str(d.get('status') or 'ACTIVE').upper().strip()
    return d

def sync_smart_recommendations(active_recs=None, resolved_keys=None, user_ctx=None):
    """
    Atomically sync active hardware-driven recommendations and auto-resolve cleared keys.
    Prevents duplicate ACTIVE records for the same rec_key while preserving full resolution history.
    """
    active_list = active_recs if isinstance(active_recs, list) else []
    resolve_list = [str(k).strip()[:120] for k in (resolved_keys or []) if str(k or '').strip()]
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    op_uid = user_ctx.get('id') if user_ctx and user_ctx.get('role') != 'ADMIN' else None
    op_id = (user_ctx.get('user_id') or user_ctx.get('username')) if user_ctx and user_ctx.get('role') != 'ADMIN' else None
    op_name = user_ctx.get('full_name') if user_ctx and user_ctx.get('role') != 'ADMIN' else None

    conn = get_connection()
    changed = False
    try:
        with conn:
            cur = conn.cursor()
            if resolve_list:
                placeholders = ",".join("?" for _ in resolve_list)
                cur.execute(
                    f"""
                    UPDATE smart_recommendations
                    SET status = 'RESOLVED', resolved_at = COALESCE(resolved_at, ?), updated_at = ?
                    WHERE status = 'ACTIVE' AND rec_key IN ({placeholders})
                    """,
                    [now_str, now_str] + resolve_list
                )
                if cur.rowcount > 0:
                    changed = True

            for rec in active_list:
                if not isinstance(rec, dict):
                    continue
                rec_key = str(rec.get('rec_key') or rec.get('recKey') or '').strip()[:120]
                title = str(rec.get('title') or '').strip()[:180]
                if not rec_key or not title:
                    continue
                sev = _normalize_rec_severity(rec.get('severity'))
                status_val = str(rec.get('status') or 'ACTIVE').upper().strip()
                if status_val not in ('ACTIVE', 'NORMAL', 'RESOLVED'):
                    status_val = 'ACTIVE'
                sensor = str(rec.get('sensor') or 'System').strip()[:80]
                pin = str(rec.get('pin') or 'SYS').strip()[:20]
                reason = str(rec.get('reason') or '').strip()[:360]
                action = str(rec.get('suggested_action') or rec.get('suggestedAction') or '').strip()[:360]
                trig_val = str(rec.get('trigger_value') if rec.get('trigger_value') is not None else rec.get('triggerValue', ''))[:80]

                cur.execute(
                    "SELECT * FROM smart_recommendations WHERE rec_key = ? AND status = 'ACTIVE' ORDER BY id DESC LIMIT 1",
                    (rec_key,)
                )
                existing = cur.fetchone()
                if existing:
                    if existing['severity'] == sev and existing['title'] == title:
                        cur.execute(
                            """
                            UPDATE smart_recommendations
                            SET reason = ?, suggested_action = ?, trigger_value = ?, updated_at = ?
                            WHERE id = ?
                            """,
                            (reason, action, trig_val, now_str, existing['id'])
                        )
                        if (existing['trigger_value'] or '') != trig_val or (existing['reason'] or '') != reason:
                            changed = True
                        continue
                    else:
                        cur.execute(
                            "UPDATE smart_recommendations SET status = 'RESOLVED', resolved_at = ?, updated_at = ? WHERE id = ?",
                            (now_str, now_str, existing['id'])
                        )
                        changed = True

                rec_uid = f"REC-{uuid.uuid4().hex[:10].upper()}"
                cur.execute(
                    """
                    INSERT INTO smart_recommendations (
                        rec_uid, rec_key, vehicle_id, sensor, pin, title, reason, suggested_action,
                        severity, status, trigger_value, operator_user_id, operator_id, operator_name,
                        created_at, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        rec_uid, rec_key, int(rec.get('vehicle_id') or 1), sensor, pin, title, reason, action,
                        sev, status_val, trig_val, op_uid, op_id, op_name, now_str, now_str
                    )
                )
                changed = True
    finally:
        conn.close()
    return {"changed": changed}

def get_smart_recommendations(status='ALL', severity='ALL', sensor='ALL', limit=100, operator_user_id=None):
    """Fetch stored safety recommendations sorted strictly CRITICAL > WARNING > INFO, then newest first."""
    conn = get_connection()
    try:
        clauses = []
        params = []
        st = str(status or 'ALL').upper().strip()
        if st != 'ALL':
            clauses.append("UPPER(status) = ?")
            params.append(st)
        sv = str(severity or 'ALL').upper().strip()
        if sv != 'ALL':
            if sv in ('WARN', 'WARNING'):
                clauses.append("UPPER(severity) IN ('WARN', 'WARNING')")
            else:
                clauses.append("UPPER(severity) = ?")
                params.append(sv)
        sn = str(sensor or 'ALL').strip()
        if sn.upper() != 'ALL' and sn:
            clauses.append("LOWER(sensor) LIKE ?")
            params.append(f"%{sn.lower()}%")
        if operator_user_id is not None:
            clauses.append("(operator_user_id IS NULL OR operator_user_id = ?)")
            params.append(operator_user_id)

        where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        params.append(min(500, max(1, int(limit or 100))))
        rows = conn.execute(
            f"""
            SELECT * FROM smart_recommendations
            {where_sql}
            ORDER BY
                CASE WHEN UPPER(status) = 'ACTIVE' THEN 0 ELSE 1 END ASC,
                CASE UPPER(severity) WHEN 'CRITICAL' THEN 0 WHEN 'WARNING' THEN 1 WHEN 'WARN' THEN 1 ELSE 2 END ASC,
                id DESC
            LIMIT ?
            """,
            params
        ).fetchall()
        return [_serialize_recommendation_row(r) for r in rows]
    finally:
        conn.close()

def resolve_smart_recommendation_by_id(rec_id, operator_user_id=None):
    """Manually mark a persisted recommendation resolved with optional operator scoping."""
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    conn = get_connection()
    try:
        row = conn.execute("SELECT * FROM smart_recommendations WHERE id = ?", (rec_id,)).fetchone()
        if not row:
            return 'NOT_FOUND', None
        if operator_user_id is not None and row['operator_user_id'] not in (None, operator_user_id):
            return 'FORBIDDEN', None
        with conn:
            conn.execute(
                "UPDATE smart_recommendations SET status = 'RESOLVED', resolved_at = COALESCE(resolved_at, ?), updated_at = ? WHERE id = ?",
                (now_str, now_str, rec_id)
            )
        updated = conn.execute("SELECT * FROM smart_recommendations WHERE id = ?", (rec_id,)).fetchone()
        return 'OK', (_serialize_recommendation_row(updated) if updated else None)
    finally:
        conn.close()

def clear_resolved_smart_recommendations():
    """Delete resolved historical recommendations cleanly (Admin-only operation)."""
    conn = get_connection()
    try:
        with conn:
            cur = conn.execute("DELETE FROM smart_recommendations WHERE UPPER(status) != 'ACTIVE'")
            return cur.rowcount
    finally:
        conn.close()

# Auto-initialize database on import
if __name__ == "__main__":
    print("[*] Initializing DriverSafe OS Database...")
    init_db()
    print(f"[+] Database verified at: {DB_FILE}")
    summary = get_analytics_summary()
    print("[+] Initial analytics summary:", summary)
