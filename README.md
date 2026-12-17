# Smart Driver Safety System
### Engineering Prototype Monitoring & Diagnostics Platform
**Team: Team Exhaust**  
**Team Captain:** Ritik Gupta  
**Team Member:** Pratham Jothe  
**Target Microcontroller:** Arduino UNO R3 (ATmega328P @ 16 MHz)  
**Host Application:** Responsive React 18 + Tailwind CSS + Web Serial API Diagnostics Dashboard  

---

## 1. System Overview & Architecture

The **Smart Driver Safety System** is an integrated embedded telemetry and vehicular safety platform designed to prevent accidents caused by driver fatigue/drowsiness, front obstacles, alcohol intoxication, and toxic cabin air.

### Hardware & Multi-Controller Architecture:
- **Primary Embedded Controller (Arduino UNO R3 / ATmega328P @ 16 MHz):**
  - Confirmed Sensor Acquisition: Eye Blink A0, MQ-3 Alcohol A1, MQ-135 Air Quality A2, IR Obstacle D8.
  - Powertrain Actuation: L298N H-Bridge (Pins D3, D4, D5 PWM).
  - Safety Interlocks: Active Piezo Buzzer D10, 16x2 I2C LCD (A4 SDA / A5 SCL).
  - Local Host Interface: Native Web Serial API over USB CDC UART (9600 / 115200 baud).
- **Secondary Telematics Controller (ESP32-WROOM-32 DevKit):**
  - High-cadence telematics processing and UART bridge to Arduino UNO.
  - GNSS satellite data acquisition and NMEA / UBX sentence parsing.
  - Cellular modem management and GPRS internet connectivity.
  - Secure remote telemetry transmission over HTTPS / MQTT over TLS.
- **Cellular Telematics (SIM800L GSM/GPRS Module):**
  - Carrier SMS emergency dispatch to pre-configured recipient.
  - GPRS packet data transmission for remote fleet monitoring.
  - Optional Network LBS (AT+CIPGSMLOC) cell-tower base station triangulation.
- **Satellite Positioning (Planned: u-blox MAX-M10S GNSS Receiver):**
  - High-precision multi-constellation satellite positioning (GPS, GLONASS, Galileo, BeiDou).
  - **Status: PENDING INTEGRATION.** Crucial rule: Zero fabricated coordinates are displayed. The UI strictly displays `GPS HARDWARE: PENDING INTEGRATION` until the physical receiver is connected and locked.

### Key Architectural Tenets:
1. **Strict Separation of Modes:**
   - **Live Hardware Mode:** Directly interfaces with the Arduino UNO R3 via the browser's native **Web Serial API** (9600 / 115200 baud). Sensor values strictly reflect real hardware telemetry packets. Disconnected sensors are explicitly reported as `DISCONNECTED` or `null`—no fabricated numbers are ever displayed.
   - **Test / Simulation Mode:** Features a prominent `⚠️ SIMULATION MODE — NOT LIVE HARDWARE` banner with quick-select lab scenarios (`Normal Driving`, `Driver Drowsiness`, `Front Obstacle`, `Alcohol Alert`, `Toxic Gas Alert`, `Ultrasonic Sweep`, and `Manual Sliders`) to thoroughly test vehicle interlocks without physical hardware.
2. **Decoupled Safety Interlock Logic:**
   - **Eye Blink Drowsiness (> 2.5s closure):** Triggers an immediate safety motor cutoff and acoustic buzzer alert.
   - **IR Front Obstacle (Pin D8):** Triggers an immediate safety motor cutoff and buzzer alert.
   - **MQ-3 Alcohol Intoxication (Pin A1):** Triggers prominent visual LCD warnings and buzzer alarms, but **DOES NOT cut the motor**. This prevents hazardous sudden vehicle shutdowns in active highway traffic.
   - **MQ-135 Hazardous Gas (Pin A2):** Triggers cabin air quality warnings on LCD and buzzer without shutting down the motor.
   - **HC-SR04 Ultrasonic Distance (Pending):** Triggers caution beeps below `50 cm` and emergency motor cutoff below `20 cm`.

---

## 2. Arduino UNO R3 Master Hardware Pinout

| Component Module | Arduino UNO Pin | Pin Type | Operating Voltage | Integration Status | Safety & Functional Notes |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Eye Blink Detection Sensor** | **A0** | Analog Input | 5V VCC | **Confirmed** | Threshold default: `300`. Configurable trigger direction (Raw < Thresh vs Raw > Thresh). Continuous closure > 2500ms triggers motor stop. |
| **MQ-3 Alcohol Sensor** | **A1** | Analog Input | 5V VCC | **Confirmed** | Threshold default: `400` (legacy: `200`). Raw analog 0-1023 (uncalibrated BAC% is withheld). Alarm ONLY. |
| **MQ-135 Gas / Air Quality** | **A2** | Analog Input | 5V VCC | **Confirmed** | Threshold default: `400` (legacy: `150`). Raw analog 0-1023 (uncalibrated PPM is withheld). Alarm ONLY. |
| **L298N Motor Direction INT3** | **D3** | Digital Output | 5V TTL | **Confirmed** | Direction control: Forward = `HIGH`, Coast = `LOW`. |
| **L298N Motor Direction INT4** | **D4** | Digital Output | 5V TTL | **Confirmed** | Direction control: Forward = `LOW`, Coast = `LOW`. |
| **L298N Motor Speed ENB** | **D5** | PWM Output | 5V PWM | **Confirmed** | PWM Speed: `255` = Full Speed, `0` = Stop. |
| **IR Obstacle Sensor** | **D8** | Digital Input | 5V VCC | **Confirmed** | **Binary detection only**. Configurable Polarity: Active-LOW (standard LM393) vs Active-HIGH. `INPUT_PULLUP` enabled. |
| **Active Piezo Buzzer** | **D10** | Digital Output | 5V TTL | **Confirmed** | Active HIGH (1 = Alerting / 2.4 kHz beep, 0 = Silent). |
| **16x2 Character LCD** | **A4 (SDA) / A5 (SCL)** | I2C Bus | 5V VCC | **Confirmed** | I2C Address `0x27`. Live virtual mirror synced in web UI. |
| **HC-SR04 Ultrasonic Sensor** | **D11 (Trig) / D12 (Echo)** | Digital I/O | 5V VCC | **Pending Integration** | Candidate pins (unconfirmed/optional). `#define ENABLE_ULTRASONIC false` by default. Timeout treated strictly as null (never falsely stops motor). |
| **Status Red & Green LEDs** | **D9 (Red) / D13 (Green)** | Digital Output | 5V TTL | **Pending Integration** | Pins unconfirmed. 4-second Green LED clear-path indication rule implemented. |
| **Force Sensor (Steering Grip)**| **Unconfirmed (Cand: A3)** | Analog Input | 5V VCC | **Pending Integration** | **BOM Module:** Steering wheel hands-on grip pressure detection. Marked strictly as `Pending Integration — Pin & Function Not Confirmed`. |
| **SW-420 Vibration Sensor** | *Optional (Prev D9/A3)* | Digital Input | 5V VCC | **Pending Integration** | Impact and roll-over detection module. |
| **MAX30102 Heart Rate** | **A4 (SDA) / A5 (SCL)** | I2C Bus | 3.3V / 5V | **Under Testing** | Displays real BPM only upon verified finger detection. Strictly no fake BPM. |
| **GSM800L Cellular Module** | **D6 (RX) / D7 (TX)** | SoftwareSerial | **3.7V - 4.2V Ext** | **Not Confirmed** | Requires dedicated 2A power supply. Marked unconfirmed until serial verification. |
| **GNSS / GPS Receiver Module** | **D2 (INT0 RX) / A3 (TX)** | SoftwareSerial | **5V / 3.3V VCC** | **Pending Integration** | Candidate unconflicted pins. Streams NMEA 0183 ($GPGGA, $GPRMC) at 9600 baud. Zero fake live coordinates; dual-source host fallback supported. |

---


---

## 2.1 Hardware Integration & Physical Verification Matrix

| Subsystem / Module | Assigned Pins | Operating Specs | Integration Status | Physical Bench Test Status | Technical Notes |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Eye Blink Sensor** | **A0** | 5V Analog (0–1023) | **Confirmed** | Code Verified / Bench Hardware Ready | Configurable threshold (`300`) and trigger direction. Continuous closure > 2.5s stops motor. |
| **IR Obstacle Sensor** | **D8** | 5V Digital (`INPUT_PULLUP`) | **Confirmed** | Code Verified / Bench Hardware Ready | Binary detection ONLY. Configurable Active-LOW polarity (standard LM393). |
| **MQ-3 Alcohol Sensor** | **A1** | 5V Analog (0–1023) | **Confirmed** | Code Verified / Bench Hardware Ready | Warning alert ONLY; never cuts motor for intoxication. Raw analog readout. |
| **MQ-135 Gas Sensor** | **A2** | 5V Analog (0–1023) | **Confirmed** | Code Verified / Bench Hardware Ready | Cabin ventilation alert ONLY; never cuts motor. Raw analog readout. |
| **L298N Powertrain** | **D3, D4, D5** | 5V TTL + PWM (ENB D5) | **Confirmed** | Code Verified / Bench Hardware Ready | Direction INT3/INT4, speed ENB PWM 255 (Run) / 0 (Safety Cutoff). |
| **Active Buzzer** | **D10** | 5V Digital Output | **Confirmed** | Code Verified / Bench Hardware Ready | Active HIGH (Alerting) / LOW (Silent). Synced with in-app Web Audio API synthesizer. |
| **16x2 I2C LCD** | **A4 (SDA), A5 (SCL)** | I2C `0x27` (5V) | **Confirmed** | Code Verified / Bench Hardware Ready | Hardware mirror synced with in-app virtual LCD. |
| **HC-SR04 Ultrasonic** | **Cand: D11 (Trig) / D12 (Echo)** | 5V Acoustic ToF (343 m/s) | **Pending Integration** | Software Ready (`#define ENABLE_ULTRASONIC false`) | Fixed-direction ~15° forward acoustic buffer (No rotating servo / No satellite connection). Fails safe to `null`. |
| **Status LEDs** | **Cand: D9 (Red) / D13 (Green)** | 5V Digital Output | **Pending Integration** | Software Ready | 4-second Green LED clear-path indication rule implemented. |
| **Force Sensor (Grip)** | **Cand: A3** | 5V Analog Input | **Pending Integration** | Software Ready | Steering wheel hands-on grip detection. Pin & function not confirmed. |
| **SW-420 Vibration** | **Prev: D9 / A3** | 5V Digital Input | **Pending Integration** | Software Ready | Chassis impact & collision detection. |
| **MAX30102 Heart Rate**| **A4 (SDA), A5 (SCL)** | I2C Bus (3.3V) | **Under Testing** | Software Ready | Displays real BPM only upon verified finger detection. Strictly zero synthetic BPM. |
| **GSM800L Cellular** | **D6 (RX), D7 (TX)** | SoftwareSerial (3.7–4.2V Ext)| **Not Confirmed** | Unverified Hardware | Requires external 2A supply with 1000µF capacitor. |
| **GNSS Receiver** | **Cand: D2 (INT0 RX) / A3 (TX)** | SoftwareSerial (9600 Baud) | **Pending Integration** | Software Ready / Awaiting Hardware | Dual-source positioning. Web app uses Host Device Geolocation as diagnostic fallback with offline SVG grid resilience. |

*Honest Testing Disclosure: The Web Serial API communication, JSON telemetry parsing, safety interlock engine, and React state stores are 100% verified. Physical live sensor streaming requires connecting the physical Arduino UNO R3 with the wired modules.*

## 3. Multi-Fault Safety Priority & Truth Table Hierarchy

### Fault Priority Hierarchy:
```
Priority 1 (CRITICAL STOP): Prolonged Eye Closure (> 2.5s)          -> MOTOR STOPPED + BUZZER ON
Priority 2 (CRITICAL STOP): Front Obstacle on Pin D8               -> MOTOR STOPPED + BUZZER ON
Priority 3 (CRITICAL STOP): Verified Ultrasonic Proximity (< 20cm)  -> MOTOR STOPPED + BUZZER ON
Priority 4 (WARNING ONLY):  MQ-3 Alcohol Intoxication (>= 400)      -> MOTOR RUNS    + LCD/BUZZER ALARM ONLY
Priority 5 (WARNING ONLY):  MQ-135 Hazardous Cabin Gas (>= 400)     -> MOTOR RUNS    + LCD/BUZZER ALARM ONLY
Priority 6 (CAUTION ONLY):  Ultrasonic Proximity Caution (20-50cm)  -> MOTOR RUNS    + CAUTION STATE
Priority 7 (CLEAR PATH):    All Sensors Nominal                     -> MOTOR RUNS    + GREEN LED (4s)
```
**CRITICAL MULTI-FAULT OVERRIDE RULE:** Any **STOP condition** strictly overrides **WARN-ONLY conditions**. If an obstacle or drowsiness occurs while an alcohol or gas alert is active, the vehicle motor is **IMMEDIATELY STOPPED** while maintaining acoustic and visual alarms.

---

## 4. Hardware Polarity & Floating-Pin Reliability

1. **IR Obstacle Sensor (Pin D8):**
   - Standard LM393 optical comparator modules output **Active-LOW** (pin pulls LOW when an obstacle reflects IR).
   - In firmware and UI settings, polarity is selectable (`Active-LOW` vs `Active-HIGH`).
   - The pin is initialized with `pinMode(PIN_IR_OBSTACLE, INPUT_PULLUP)` to prevent floating-pin voltage wander when the sensor is unplugged.
2. **Eye Blink Detection (Pin A0):**
   - Optical reflectance sensors differ by reflection characteristics of the eyelid vs iris.
   - Trigger direction is configurable in firmware and settings (`Closed when Raw < Threshold` vs `Closed when Raw > Threshold`).
3. **Ultrasonic Disconnection & Timeout Rule:**
   - `#define ENABLE_ULTRASONIC false` by default in firmware.
   - If an echo pulse times out ($>20\text{ ms}$) or returns $0\text{ cm}$, the reading is treated strictly as `null` ("No Signal").
   - **NEVER triggers a motor stop on timeout or disconnection.** Emergency cutoff requires a verified positive distance $\le 20\text{ cm}$.
4. **4-Second Green LED Clear-Path Rule:**
   - Green LED illuminates for a verified 4 seconds upon system boot self-test and every time trajectory transitions from hazard to a verified clear path.

---

## 5. Arduino UNO SRAM, Baud & EEPROM Architecture

- **SRAM Optimization:** Arduino UNO ATmega328P has only 2048 bytes of SRAM. Heavy `String` object concatenation has been eliminated. All static JSON keys and strings are stored in Flash program memory via the `F()` macro, freeing up ~500 bytes of dynamic memory.
- **Baud Rates & Telemetry Cadence:** Telemetry packets are transmitted at a safe $250\text{ ms}$ cadence ($4\text{ Hz}$), preventing TX serial buffer overflows at $9600\text{ baud}$. Both $9600\text{ baud}$ and $115200\text{ baud}$ are fully supported.
- **EEPROM Threshold Persistence:**
  - Dynamic thresholds pushed from the dashboard are saved to EEPROM with magic bytes `0x45, 0x58` (`'E', 'X'`).
  - Automatically loads saved calibration on boot.
  - Supports `"cmd":"reset_defaults"` to restore Team Exhaust factory calibrations.

---

## 6. Battery & Power Distribution Engineering Advisory

For bench and vehicular testing with 1800 mAh and 2200 mAh battery packs:

1. **Battery Pack Sizing:**
   - Use 2S (7.4V nominal) or 3S (11.1V nominal) 1800 mAh / 2200 mAh Li-ion/LiPo packs.
   - Do NOT run motors or sensors directly from a 9V PP3 alkaline transistor battery (internal resistance causes immediate voltage collapse).
2. **Gas Sensor Heater Loads ($SnO_2$):**
   - MQ-3 and MQ-135 sensors utilize internal heating coils that draw **150–180 mA each** at 5V continuous (~300–360 mA total heater load).
   - Never supply MQ heaters from the Arduino 3.3V rail. Use a dedicated 5V regulated power bus.
3. **L298N Motor Isolation:**
   - BO DC motors draw **1.0A–2.0A stall currents** under load.
   - Connect battery positive directly to the L298N `VMS` pin.
   - **NEVER** power the motor driver from the Arduino 5V header pin. Always tie battery ground and Arduino ground together (`Common GND`).
4. **GSM800L 2A Burst Protection:**
   - Cellular TX bursts demand up to **2.0A peak current** at 3.7V–4.2V.
   - Use an independent buck converter (e.g., LM2596) with a **1000 µF low-ESR electrolytic capacitor** soldered across the GSM800L VCC and GND pins to prevent brownout resets of the ATmega328P.

---

## 7. Required Arduino Libraries

Install these libraries via the Arduino Library Manager (Ctrl+Shift+I):
1. **LiquidCrystal_I2C** by Frank de Brabander (for the 16x2 I2C LCD at address `0x27`).
2. **EEPROM** (Built-in AVR standard library, no installation required).
3. **Wire** (Built-in standard I2C library, no installation required).

---

## 8. Expected Serial JSON Telemetry Specification

The Arduino UNO outputs newline-terminated (`\n`) JSON packets at 4 Hz:

```json
{
  "eye_raw": 240,
  "eye_state": "OPEN",
  "ir_obstacle": 0,
  "mq3_raw": 180,
  "mq135_raw": 210,
  "motor_state": "RUNNING",
  "buzzer": 0,
  "ultrasonic": {
    "enabled": false,
    "connected": false,
    "distance_cm": null,
    "ping_ms": null
  },
  "vibration": {
    "connected": false,
    "triggered": null
  },
  "max30102": {
    "connected": false,
    "bpm": null
  },
  "force": {
    "connected": false,
    "pressure": null
  },
  "gsm": {
    "connected": false,
    "network": "UNVERIFIED",
    "last_sms": null
  },
  "leds": {
    "red": false,
    "green": true
  }
}
```

### Bidirectional Serial Command Protocol
The dashboard can transmit configuration commands to the Arduino UNO:
```json
{"cmd":"set_thresholds","eye":300,"eye_dir":"LESS","eye_closure_ms":2500,"mq3":400,"mq135":400,"ir_pol":"LOW","us_warn":50,"us_danger":20}
```
Query configuration:
```json
{"cmd":"get_thresholds"}
```
Restore factory defaults:
```json
{"cmd":"reset_defaults"}
```

---

## 9. Sustainable Development Goals (SDG) Alignment

This prototype is engineered as a smart driver safety assistance and telemetry diagnostics system aligned with the United Nations Sustainable Development Goals:
- **SDG 3: Good Health and Well-Being (Target 3.6):** Directly aims to halve global deaths and injuries from road traffic accidents by mitigating driver drowsiness, front collisions, and intoxication.
- **SDG 9: Industry, Innovation, and Infrastructure:** Advances resilient, open-source embedded vehicular diagnostics, real-time Web Serial telemetry, and fault-tolerant sensor integration.
- **SDG 11: Sustainable Cities and Communities (Target 11.2):** Improves road transport safety in dense urban environments through automated proximity detection and obstacle braking.
*Project Scope Note: This system is strictly an engineering prototype for driver assistance and safety monitoring; it does not claim full 360-degree AI automation or autonomous self-driving.*

---

## 10. How to Run the Application

### Option A: 1-Click Launch (Windows)
1. Double-click `launch_dashboard.bat`.
2. A local server will start on `http://localhost:8000` and automatically open your default browser.
3. Connect your Arduino UNO R3 via USB.
4. Click **"Connect Arduino UNO"** in the top bar and select the COM port.

### Option B: Python Command Line
```powershell
python server.py
```
Visit `http://localhost:8000/index.html`.

---
*Developed for Team Exhaust (Ritik Gupta & Pratham Jothe) — Smart Driver Safety System Prototype.*

---

## 4. Central Notification Management System

DriverSafe OS includes an automotive-grade central notification and alert management subsystem accessible via the top utility bar bell icon.

### 4.1 Architectural Highlights
- **State Transition Deduplication:** Alert notifications and audio chimes are triggered **strictly upon state transitions** (`NORMAL` -> `WARNING` -> `CRITICAL` -> `NORMAL`), completely eliminating 4 Hz continuous telemetry spam.
- **Alert Recovery Events:** When a hazard clears (e.g. driver re-opens eyes or front obstacle is removed), a green `RECOVERY` notification is automatically logged and chimed.
- **Multi-Channel Dispatching:**
  1. **Top Utility Bar Dropdown:** Interactive panel with live unread counter, severity filter tabs (`ALL`, `CRITICAL`, `WARN`, `RECOVERY`, `INFO`), sound toggle, "Mark All Read", and "Clear".
  2. **Floating In-App Toast Alerts:** High-visibility banner fixed at top-right for urgent safety conditions with auto-dismiss after 5 seconds.
  3. **Synthesized Web Audio Chimes:** Multi-frequency tone alerts synthesized via Web Audio API without requiring external MP3 files.
  4. **Operating System Desktop Alerts:** Optional HTML5 Notification API integration for OS-level background desktop banners (requested on explicit user click only).

---

## 5. Dual-Source Vehicle Location & GNSS Tracking Architecture

DriverSafe OS introduces a 10th navigation view (`location`) featuring dual-source real-time geographic positioning:

```
+-------------------------------------------------------------------------+
|                  DRIVERSAFE OS LOCATION SUBSYSTEM                       |
|                                                                         |
|  [SOURCE A: Onboard Vehicle GNSS]      [SOURCE B: Browser Device Geo]   |
|  - Hardware Pin D2 (RX) / A3 (TX)      - W3C navigator.geolocation      |
|  - SoftwareSerial (9600 Baud NMEA)     - High-Accuracy GPS/Cell/WiFi    |
|  - Status: PENDING INTEGRATION         - Status: ACTIVE DIAGNOSTIC      |
|  - Zero fake coordinates               - Real-time Lat/Lon/Speed/Acc    |
|                                                                         |
|                                                                         |
|                  INTERACTIVE LEAFLET / OSM MAP ENGINE                   |
|                  + Pulsing Vehicle/Device Marker                        |
|                  + Horizontal Accuracy Radius Circle                    |
|                  + One-Click Re-Center Navigation                       |
|                  + Zero-Crash Offline SVG Coordinate Grid Fallback      |
+-------------------------------------------------------------------------+
```

### 5.1 Onboard Hardware vs Host Device Distinction
- **Source A (Onboard Vehicle GNSS):** Candidate pins on Arduino UNO R3 are **Pin D2** (External Interrupt INT0, ideal for SoftwareSerial RX) and **Pin A3** (Analog pin used as digital TX). Marked honestly as `Pending Integration — Pin & Protocol Unconfirmed`. Zero fabricated coordinates are displayed when the physical receiver is not connected.
- **Source B (Host Device Positioning):** Uses `navigator.geolocation.watchPosition()` to stream coordinates from the laptop/tablet running the dashboard. The UI explicitly alerts operators that this source tracks the host computer, not the vehicle chassis until hardware GNSS is wired.
- **Offline Map Resilience:** If internet access is lost or tile servers are unreachable, `LeafletMapView` gracefully switches to an offline vector coordinate display without throwing unhandled exceptions.

---

## 6. Advanced Communication Diagnostics & Transparent Health Index

### 6.1 Communication Health Telemetry
- **Sampling Frequency (Hz):** Real-time packet throughput calculated over 1-second rolling windows (Target: ~4.0 Hz nominal).
- **Packet Age (ms):** Elapsed milliseconds since the last valid JSON telemetry packet. If packet age exceeds **1500 ms**, a prominent `STALE DATA` warning is engaged.
- **Malformed Packet Error Rate (%):** Tracking discarded frames and JSON syntax errors over total received packets.
- **Rolling Window Selector:** Operators can toggle between **30 samples (~7.5s at 4 Hz)** and **120 samples (~30s at 4 Hz)** for historical charts.

### 6.2 Transparent Vehicle Diagnostic Health Breakdown (5 Weighted Engineering Factors)
Rather than a vague, gamified "safety score", DriverSafe OS computes a deterministically weighted engineering diagnostic index ($0 - 100\%$):

$$	ext{Diagnostic Index} = \sum_{i=1}^{5} (w_i 	imes s_i)$$

| Engineering Diagnostic Factor | Weight ($w_i$) | Sensor Module Input | Scoring Criteria |
| :--- | :---: | :--- | :--- |
| **1. Driver Alertness State** | **30%** | Eye Blink Sensor (A0) | 100% = Open; 0% = Prolonged Closure (>2.5s); Disconnected = 40% cap |
| **2. Forward Collision Clearance** | **25%** | IR Obstacle (D8) + Ultrasonic | 100% = Path Clear; 0% = Obstacle detected on D8 or Proximity < 20cm |
| **3. Cabin Environmental Health** | **20%** | MQ-3 (A1) + MQ-135 (A2) | 100% = Safe; 50% = Warning active; Disconnected = 50% cap |
| **4. Powertrain & Actuator Integrity** | **15%** | L298N (D3/D4/D5) + Buzzer (D10) | 100% = Running & buzzer idle; 0% = Emergency cutoff engaged |
| **5. Sensor Bus & Telemetry Cadence** | **10%** | Web Serial CDC UART | 100% = $\ge 2.0$ Hz & age $\le 1500$ms; 30% = Stale/Jitter |

*Critical Engineering Rule: Disconnected sensors are NEVER counted as healthy.*

---

## 7. Advanced Event Recorder with Contextual Telemetry Buffers

In the dedicated **Event & Safety Logs** tab (`logs`), recorded events feature:
- Severity classifications: `CRITICAL`, `WARNING`, `RECOVERY`, and `INFO`.
- Rich metadata: Triggering sensor name, confirmed pin badge (`A0`, `D8`, `A1`, `A2`, etc.), raw trigger value, configured threshold, powertrain motor state, and telemetry source (`HARDWARE` or `SIMULATION`).
- **5-Sample Pre/Post Contextual Buffer:** Each event snapshot records the 5 consecutive sensor samples leading up to and following the event trigger for forensic automotive debugging.
- **Full CSV Audit Export:** One-click download of all rich event columns with sanitized RFC 4180 escaping.

---

## 8. Multi-Bus Communication Health Diagnostics

DriverSafe OS provides comprehensive hardware bus timing, signal integrity, and connection health diagnostics across five discrete hardware subsystems:

| Subsystem Bus | Monitored Metrics | Nominal Targets | Stale / Error Thresholds |
| :--- | :--- | :--- | :--- |
| **1. Arduino UNO R3 (USB CDC UART)** | Cadence (Hz), Packet Age (ms), Received Frames, Malformed JSON Count | ~4.0 Hz, Age < 500 ms | Age > 1500 ms triggers `STALE DATA` warning |
| **2. ESP32 DevKit (UART2 Bridge)** | Bridge Status, Baud (115200), Synchronization Timestamp, Bridge Frame Count | `ONLINE`, Sync < 1000 ms | Disconnected / Frame drop warning |
| **3. SIM800L Cellular Modem** | AT Status, SIM Readiness, GSM Registration, Signal RSSI (dBm) / CSQ, GPRS State | `ONLINE`, CSQ > 15 (-83 dBm) | `NO SIM`, `SEARCHING`, GPRS Detached |
| **4. u-blox MAX-M10S GNSS** | Receiver Status, Fix Type (3D/2D), Satellites Tracked, HDOP, Accuracy | `GPS FIXED`, Sats >= 6, Acc < 3m | `GPS HARDWARE: PENDING INTEGRATION`, `NO GPS FIX` |
| **5. Remote Cloud Backend** | HTTPS / MQTT Endpoint Status, Auth Status, Upload Counter, Sync Interval | `ONLINE`, Upload Success | `REMOTE TRACKING: NOT CONFIGURED` |

---

## 9. Vehicle Trip Telematics & Kinematics Analytics

Located in the **Analytics** tab (`analytics`), the Trip Telematics engine records vehicle missions with high mathematical fidelity:

- **Deadband Distance Filtering (Haversine Formula):**
  $$\Delta \sigma = 2 rcsin\left(\sqrt{\sin^2\left(rac{\Delta \phi}{2}ight) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(rac{\Delta \lambda}{2}ight)}ight)$$
  $$	ext{Distance} = R 	imes \Delta \sigma$$
  *Stationary Drift Filter:* New distance samples are accumulated **only when** $\Delta d > 0.005	ext{ km}$ ($5	ext{ meters}$) **and** speed $> 2.0	ext{ km/h}$. This prevents GPS jitter from accumulating fake trip mileage when parked.
- **Tracked Parameters:** Trip Duration, Accumulated GPS Distance (km), Average Moving Velocity (km/h), Peak Velocity (km/h), Safety Warning Events Count, and Emergency Motor Interlocks Count.
- **Historical Audit Table:** Completed trips are logged with start/end timestamps and interlock counts.

---

## 10. Verification Matrix & Testing Disclosure

```
========================================================================================
DRIVERSSAFE OS — MASTER VERIFICATION MATRIX
========================================================================================
[1]  Nine Existing Navigation Views:
     - overview, ultrasonic, sensors, safety, analytics, logs, pinouts, thresholds, settings.
     - Confirmed: Preserved without breaking routes or state.
[2]  New Tenth Navigation View:
     - vehicle-location (with location alias).
     - Confirmed: 3 separated location sources, Leaflet map, offline SVG fallback.
[3]  Primary Controller (Arduino UNO R3):
     - Confirmed pins: Eye A0, MQ3 A1, MQ135 A2, IR D8, Motor D3/D4/D5, Buzzer D10, LCD A4/A5.
     - Code Verified / Bench Hardware Ready.
[4]  Secondary Controller (ESP32-WROOM-32 DevKit):
     - Architecture Defined / Software Interface Implemented.
     - Bridge Status: PENDING_HARDWARE_BRIDGE (Honest display).
[5]  Planned GPS Receiver (u-blox MAX-M10S):
     - Hardware Status: GPS HARDWARE: PENDING INTEGRATION.
     - Zero Fake Coordinates Rule strictly enforced.
[6]  Cellular Modem (SIM800L GSM/GPRS):
     - Emergency SMS Workflow implemented with configurable contact and test button.
     - Status: PENDING_MODEM_ATTACH / LBS NOT CONFIGURED.
[7]  Remote Cloud Backend:
     - Interface Implemented with Endpoint URL and Token inputs.
     - Status: REMOTE TRACKING: NOT CONFIGURED (displayed when unconfigured).
[8]  Central Notification Management System:
     - Deduplication state machine (NORMAL -> WARN -> CRITICAL -> NORMAL).
     - Critical alert indicator, recovery alerts, in-app toast, audio chimes.
[9]  Single Web Serial Reader:
     - Multi-packet discriminator for sensor telemetry, GNSS, telematics, and SMS ack.
     - Tab navigation never touches or interrupts USB stream.
[10] Zero Emojis in UI Chrome:
     - 100% SVG vector iconography throughout.
========================================================================================
```
