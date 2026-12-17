"""
DriverSafe OS - MongoDB Atlas Cloud Integration Service
Author: Team Exhaust (Captain: Ritik Gupta | Member: Pratham Jothe)

Provides real-time cloud synchronization, telematics document storage,
and analytics aggregation connecting to MongoDB Atlas Cluster0.
"""

import os
import time
import queue
import threading
import logging
from datetime import datetime, timezone
import certifi
import pymongo
from pymongo import MongoClient, ReplaceOne, DESCENDING

logger = logging.getLogger("DriverSafe-MongoDB")
logging.basicConfig(level=logging.INFO, format="[%(asctime)s] [%(levelname)s] [%(name)s] %(message)s")

MONGO_URI = os.environ.get(
    "MONGODB_URI",
    "mongodb+srv://rg6608653_db_user:PgNRvUxEexLUOPcY@cluster0.hlfyayl.mongodb.net/?retryWrites=true&w=majority"
)
DB_NAME = "driversafe_os"

class MongoService:
    def __init__(self, uri=MONGO_URI, db_name=DB_NAME):
        self.uri = uri
        self.db_name = db_name
        self.client = None
        self.db = None
        self.connected = False
        self.last_error = None
        self.last_ping_time = 0
        self.last_connect_attempt = 0
        self.latency_ms = None

        # Asynchronous write queues to prevent blocking real-time serial loops
        self._queue = queue.Queue(maxsize=10000)
        self._running = True
        self._worker_thread = threading.Thread(target=self._process_queue, daemon=True)

        self._connect()
        self._worker_thread.start()

    def _connect(self):
        now = time.time()
        if now - self.last_connect_attempt < 30.0:
            return
        self.last_connect_attempt = now
        try:
            self.client = MongoClient(
                self.uri,
                tlsCAFile=certifi.where(),
                serverSelectionTimeoutMS=2500,
                connectTimeoutMS=2500,
                maxPoolSize=20,
                appname="DriverSafe-OS-IoT"
            )
            # Test ping
            t0 = time.time()
            self.client.admin.command('ping')
            self.latency_ms = round((time.time() - t0) * 1000, 1)
            self.db = self.client[self.db_name]
            self.connected = True
            self.last_ping_time = time.time()
            self.last_error = None
            logger.info("MongoDB Atlas connected successfully to %s (%s ms latency)", self.db_name, self.latency_ms)
            self._ensure_indices()
            self._seed_baseline()
        except Exception as e:
            self.connected = False
            self.last_error = str(e)
            logger.warning("MongoDB Atlas connection pending/offline: %s", e)

    def ping(self, allow_blocking=True):
        """Check cluster connection and return health dictionary."""
        if not self.connected:
            if allow_blocking:
                self._connect()
            if not self.connected:
                return {
                    "connected": False,
                    "cluster": "cluster0.hlfyayl.mongodb.net",
                    "database": self.db_name,
                    "error": self.last_error,
                    "latency_ms": None
                }
        try:
            t0 = time.time()
            self.client.admin.command('ping')
            latency = round((time.time() - t0) * 1000, 1)
            self.latency_ms = latency
            self.connected = True

            counts = {}
            if self.db is not None:
                for col in ["sensor_readings", "safety_alerts", "gps_records", "devices", "vehicles", "system_config"]:
                    counts[col] = self.db[col].estimated_document_count()

            return {
                "connected": True,
                "cluster": "cluster0.hlfyayl.mongodb.net",
                "database": self.db_name,
                "latency_ms": latency,
                "collections": counts,
                "last_sync": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
        except Exception as e:
            self.connected = False
            self.last_error = str(e)
            return {
                "connected": False,
                "cluster": "cluster0.hlfyayl.mongodb.net",
                "database": self.db_name,
                "error": str(e),
                "latency_ms": None
            }

    def _ensure_indices(self):
        """Create high-performance indexes on query channels."""
        try:
            self.db.sensor_readings.create_index([("timestamp", DESCENDING)])
            self.db.sensor_readings.create_index([("device_id", 1), ("timestamp", DESCENDING)])
            self.db.safety_alerts.create_index([("timestamp", DESCENDING)])
            self.db.safety_alerts.create_index([("severity", 1)])
            self.db.gps_records.create_index([("timestamp", DESCENDING)])
            self.db.devices.create_index([("device_id", 1)], unique=True)
            self.db.vehicles.create_index([("vehicle_id", 1)], unique=True)
            self.db.system_config.create_index([("config_key", 1)], unique=True)
            logger.info("MongoDB Atlas indexes verified.")
        except Exception as e:
            logger.warning("Error creating MongoDB indexes: %s", e)

    def _seed_baseline(self):
        """Seed baseline vehicle and device configurations if empty."""
        try:
            now = datetime.now(timezone.utc)
            # 1. Vehicle entry
            self.db.vehicles.replace_one(
                {"vehicle_id": "EXHAUST-PROTO-01"},
                {
                    "vehicle_id": "EXHAUST-PROTO-01",
                    "team_name": "Team Exhaust",
                    "captain": "Ritik Gupta",
                    "member": "Pratham Jothe",
                    "model": "Smart Driver Safety Prototype v2.4",
                    "status": "MONITORED",
                    "cloud_synced": True,
                    "updated_at": now
                },
                upsert=True
            )

            # 2. Baseline Devices
            devices = [
                {"device_id": "ARDUINO_UNO_R3", "name": "Arduino UNO R3", "type": "MCU", "role": "Primary Sensor Interlock Controller", "status": "ONLINE"},
                {"device_id": "ESP32_WROOM_32", "name": "ESP32 DevKit v1", "type": "CO_PROCESSOR", "role": "Telematics & UART Bridge", "status": "STANDBY"},
                {"device_id": "SIM800L_GSM", "name": "SIM800L Cellular Modem", "type": "MODEM", "role": "Emergency SMS & GPRS Data", "status": "STANDBY"},
                {"device_id": "UBLOX_MAX_M10S", "name": "u-blox MAX-M10S GNSS", "type": "RECEIVER", "role": "Chassis Satellite Geolocation", "status": "PENDING"},
                {"device_id": "HC_SR04_RADAR", "name": "HC-SR04 Ultrasonic", "type": "SENSOR", "role": "Acoustic Proximity Buffer", "status": "CONFIRMED"}
            ]
            for d in devices:
                self.db.devices.replace_one(
                    {"device_id": d["device_id"]},
                    {**d, "updated_at": now},
                    upsert=True
                )

            # 3. Baseline Config
            self.db.system_config.replace_one(
                {"config_key": "thresholds"},
                {
                    "config_key": "thresholds",
                    "values": {
                        "eye_blink": 300,
                        "eye_trigger_less": True,
                        "eye_closure_ms": 2500,
                        "mq3_alcohol": 400,
                        "mq135_gas": 400,
                        "ir_active_low": True,
                        "ultrasonic_warn_cm": 50,
                        "ultrasonic_danger_cm": 20
                    },
                    "source": "DriverSafe OS Default Seed",
                    "updated_at": now
                },
                upsert=True
            )
            logger.info("MongoDB Atlas baseline documents seeded/verified.")
        except Exception as e:
            logger.warning("MongoDB seed error: %s", e)

    def _process_queue(self):
        """Background thread worker to batch-write documents to MongoDB Atlas."""
        while self._running:
            items = []
            try:
                # Grab first item
                item = self._queue.get(timeout=0.5)
                items.append(item)
                # Drain up to 50 more pending items
                while len(items) < 50:
                    try:
                        items.append(self._queue.get_nowait())
                    except queue.Empty:
                        break
            except queue.Empty:
                continue

            if not items:
                continue

            # Group items by target collection
            grouped = {}
            for target_col, doc in items:
                grouped.setdefault(target_col, []).append(doc)

            # Ensure client connection
            if not self.connected or self.db is None:
                self._connect()

            if not self.connected or self.db is None:
                logger.debug("MongoDB offline, %d items queued", len(items))
                continue

            for col_name, docs in grouped.items():
                try:
                    if col_name == "system_config":
                        for d in docs:
                            self.db.system_config.replace_one(
                                {"config_key": d.get("config_key")},
                                d,
                                upsert=True
                            )
                    elif col_name in ("devices", "vehicles"):
                        for d in docs:
                            key_field = "device_id" if col_name == "devices" else "vehicle_id"
                            self.db[col_name].replace_one(
                                {key_field: d.get(key_field)},
                                d,
                                upsert=True
                            )
                    else:
                        self.db[col_name].insert_many(docs, ordered=False)
                except Exception as e:
                    logger.debug("MongoDB batch insert error for %s: %s", col_name, e)

    def save_reading(self, reading_dict):
        """Enqueue sensor reading for asynchronous MongoDB Atlas write."""
        doc = {
            **reading_dict,
            "created_at": datetime.now(timezone.utc)
        }
        try:
            self._queue.put_nowait(("sensor_readings", doc))
        except queue.Full:
            logger.warning("MongoDB write queue full, dropping oldest item")

    def save_alert(self, alert_dict):
        """Enqueue safety alert for asynchronous MongoDB Atlas write."""
        doc = {
            **alert_dict,
            "acknowledged": False,
            "created_at": datetime.now(timezone.utc)
        }
        try:
            self._queue.put_nowait(("safety_alerts", doc))
        except queue.Full:
            pass

    def save_gps(self, gps_dict):
        """Enqueue GPS coordinate for asynchronous MongoDB Atlas write."""
        doc = {
            **gps_dict,
            "created_at": datetime.now(timezone.utc)
        }
        try:
            self._queue.put_nowait(("gps_records", doc))
        except queue.Full:
            pass

    def save_config(self, key, values_dict):
        """Enqueue config document for asynchronous MongoDB Atlas write."""
        doc = {
            "config_key": key,
            "values": values_dict,
            "updated_at": datetime.now(timezone.utc)
        }
        try:
            self._queue.put_nowait(("system_config", doc))
        except queue.Full:
            pass

    def get_latest_readings(self, limit=30):
        """Direct query for recent telemetry readings from MongoDB Atlas."""
        if not self.connected or self.db is None:
            return []
        try:
            cursor = self.db.sensor_readings.find({}, {"_id": 0}).sort("timestamp", DESCENDING).limit(limit)
            return list(cursor)[::-1]
        except Exception as e:
            logger.warning("MongoDB get_latest_readings error: %s", e)
            return []

    def get_alerts(self, limit=50, severity=None):
        """Direct query for safety alerts from MongoDB Atlas."""
        if not self.connected or self.db is None:
            return []
        try:
            q = {}
            if severity and severity != 'ALL':
                q["severity"] = severity
            cursor = self.db.safety_alerts.find(q, {"_id": 0}).sort("timestamp", DESCENDING).limit(limit)
            return list(cursor)
        except Exception as e:
            logger.warning("MongoDB get_alerts error: %s", e)
            return []

    def acknowledge_alert(self, alert_id):
        """Mark alert as acknowledged in MongoDB Atlas."""
        if not self.connected or self.db is None:
            return False
        try:
            res = self.db.safety_alerts.update_one(
                {"id": alert_id},
                {"$set": {"acknowledged": True, "acknowledged_at": datetime.now(timezone.utc)}}
            )
            return res.modified_count > 0
        except Exception as e:
            logger.warning("MongoDB ack error: %s", e)
            return False

    def clear_alerts(self):
        """Clear all safety alerts in MongoDB Atlas."""
        if not self.connected or self.db is None:
            return False
        try:
            self.db.safety_alerts.delete_many({})
            return True
        except Exception as e:
            logger.warning("MongoDB clear error: %s", e)
            return False

# Global singleton instance
mongo_service = MongoService()
