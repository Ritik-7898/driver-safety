/*
 =====================================================================================
  DRIVER SAFE OS - ARDUINO UNO R3 PRODUCTION FIRMWARE (REAL-TIME USB TELEMETRY)
  Team: Team Exhaust
  Team Captain: Ritik Gupta
  Team Member: Pratham Jothe

  HARDWARE PIN MAPPING:
  - IR Sensor:           Digital Pin D8  (Active LOW = Obstacle Detected)
  - Eye Blink Sensor:    Analog Pin A0   (Raw < 300 = Eye Closed)
  - MQ-3 Alcohol Sensor: Analog Pin A1   (Raw > 400 = Alcohol Detected)
  - MQ-135 Gas Sensor:   Analog Pin A2   (Raw > 400 = Gas Detected)
  - Vibration Sensor:    Digital Pin D9  (Active HIGH = Accident Detected)
  - Piezo Buzzer:        Digital Pin D10 (Active HIGH = Alarm Active)
  - Motor Direction:     Digital Pin D3 (INT3), Digital Pin D4 (INT4)
  - Motor Speed ENB:     Digital Pin D5  (PWM: 0 = Stop, 80 = Reduced, 150 = Normal)
  - GSM SIM800L:         SoftwareSerial RX: Pin D6, TX: Pin D7 (9600 Baud)
  - 16x2 I2C LCD:        I2C Bus (SDA: A4, SCL: A5), Address: 0x27

  SERIAL COMMUNICATION:
  - USB Serial Baud Rate: 115200 baud
  - JSON Output Cadence:  ~350 ms non-blocking
  - GSM Baud Rate:        9600 baud
 =====================================================================================
*/

#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <SoftwareSerial.h>
#include <EEPROM.h>

// --- PIN DEFINITIONS ---
#define PIN_EYE_SENSOR      A0
#define PIN_MQ3_ALCOHOL     A1
#define PIN_MQ135_GAS       A2

#define PIN_MOTOR_INT3      3
#define PIN_MOTOR_INT4      4
#define PIN_MOTOR_ENB       5

#define PIN_IR_OBSTACLE     8
#define PIN_VIBRATION       9
#define PIN_BUZZER          10

#define PIN_GSM_RX          6
#define PIN_GSM_TX          7

// --- SENSOR THRESHOLDS ---
#define DEFAULT_EYE_THRESH     300
#define DEFAULT_ALCOHOL_THRESH 400
#define DEFAULT_GAS_THRESH     400

// --- MOTOR SPEEDS ---
#define SPEED_STOPPED          0
#define SPEED_REDUCED          80
#define SPEED_NORMAL           150

// --- EEPROM PERSISTENCE STRUCT ---
#define EEPROM_MAGIC_1      0x45  // 'E'
#define EEPROM_MAGIC_2      0x58  // 'X' (Team Exhaust)
#define EEPROM_START_ADDR   0

struct ConfigData {
  uint8_t magic1;
  uint8_t magic2;
  int thresholdEye;
  int thresholdMQ3;
  int thresholdMQ135;
  int speedNormal;
  int speedReduced;
};

ConfigData config;

// --- HARDWARE OBJECTS ---
LiquidCrystal_I2C lcd(0x27, 16, 2);
SoftwareSerial gsmSerial(PIN_GSM_RX, PIN_GSM_TX);

// --- RUNTIME STATE VARIABLES ---
int motorSpeed = SPEED_NORMAL;
const char* motorStateStr = "RUNNING";
const char* alertStr = "NORMAL";
bool buzzerOn = false;

// Non-blocking timers
unsigned long lastTelemetryTime = 0;
const unsigned long TELEMETRY_INTERVAL_MS = 350; // 350ms JSON output cadence (~2.8 Hz)

unsigned long lastLcdTime = 0;
const unsigned long LCD_INTERVAL_MS = 300;       // 300ms LCD refresh

// GSM Alert Rate Limiter (Prevent SMS flood)
unsigned long lastSmsTime = 0;
const unsigned long SMS_COOLDOWN_MS = 45000;    // 45s between SMS alerts
bool smsSentForCurrentAlert = false;
const char* lastReportedAlert = "NORMAL";

// Serial Command Buffer (sized for JSON send_sms commands)
char serialBuffer[210];
uint16_t serialBufIdx = 0;

// Non-blocking SIM800L AT SMS State Machine (shared fixed buffers to preserve AVR SRAM)
enum GsmTxState { GSM_IDLE = 0, GSM_WAIT_PROMPT, GSM_WAIT_ACK };
GsmTxState gsmTxState = GSM_IDLE;
unsigned long gsmStateStartedMs = 0;
char gsmRxBuf[84];
byte gsmRxIdx = 0;
char gsmPendingId[14] = "";
char gsmPendingPhone[20] = "";
char gsmPendingMsg[122] = "";

// Forward Declarations
void loadConfig();
void saveConfig();
void resetConfigDefaults();
void setMotor(int speed);
void updateLcd(int eye, int mq3, int mq135, bool ir, bool vib);
void sendTelemetryJSON(int eyeRaw, bool eyeClosed, int irRaw, bool irObstacle,
                       int mq3Raw, bool alcoholDetected, int mq135Raw, bool gasDetected,
                       int vibRaw, bool accidentDetected);
void pollGsmSmsStateMachine();
void processIncomingSerial();

// =====================================================================================
// SETUP
// =====================================================================================
void setup() {
  // 1. Initialize USB Serial at 115200 Baud
  Serial.begin(115200);
  while (!Serial && millis() < 1200); // Allow brief USB enumeration window

  // 2. Initialize GSM SoftwareSerial at 9600 Baud
  gsmSerial.begin(9600);

  // 3. Configure Pin Modes
  pinMode(PIN_MOTOR_INT3, OUTPUT);
  pinMode(PIN_MOTOR_INT4, OUTPUT);
  pinMode(PIN_MOTOR_ENB, OUTPUT);
  pinMode(PIN_BUZZER, OUTPUT);

  pinMode(PIN_IR_OBSTACLE, INPUT_PULLUP);
  pinMode(PIN_VIBRATION, INPUT);

  // 4. Initial Hardware States (Safe Standby)
  digitalWrite(PIN_BUZZER, LOW);
  setMotor(SPEED_STOPPED);

  // 5. Initialize I2C LCD Display (with AVR Wire timeout guard against bus lockup)
  Wire.begin();
  Wire.setWireTimeout(25000, true);
  lcd.init();
  lcd.backlight();
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(F("DRIVER SAFE OS"));
  lcd.setCursor(0, 1);
  lcd.print(F("TEAM EXHAUST R3"));

  // 6. Load EEPROM Settings
  loadConfig();

  delay(800);
  lcd.clear();

  // 7. Engage Motor to Normal Speed
  setMotor(config.speedNormal);
}

// =====================================================================================
// MAIN LOOP (NON-BLOCKING)
// =====================================================================================
void loop() {
  unsigned long now = millis();

  // 1. READ ALL SENSORS
  int eyeRaw    = analogRead(PIN_EYE_SENSOR);
  int mq3Raw    = analogRead(PIN_MQ3_ALCOHOL);
  int mq135Raw  = analogRead(PIN_MQ135_GAS);
  int irRaw     = digitalRead(PIN_IR_OBSTACLE);
  int vibRaw    = digitalRead(PIN_VIBRATION);

  // 2. SENSOR INTERPRETATION
  bool irObstacle       = (irRaw == LOW);                     // IR LOW = Obstacle detected
  bool eyeClosed        = (eyeRaw < config.thresholdEye);     // Eye < threshold = Eye closed
  bool alcoholDetected  = (mq3Raw > config.thresholdMQ3);     // MQ-3 > threshold = Alcohol detected
  bool gasDetected      = (mq135Raw > config.thresholdMQ135); // MQ-135 > threshold = Gas detected
  bool accidentDetected = (vibRaw == HIGH);                   // Vibration HIGH = Accident detected

  // 3. MULTI-FAULT SAFETY & MOTOR DECISION HIERARCHY
  // Priority 1: Accident Detected -> STOP
  // Priority 2: Front Obstacle Detected -> STOP
  // Priority 3: Eye Closed (Drowsiness) -> STOP
  // Priority 4: Alcohol Detected -> REDUCED SPEED (80)
  // Priority 5: Gas Detected -> WARNING & BUZZER (Speed 150 or 80 if alcohol also)
  // Priority 6: Normal Condition -> SPEED 150, BUZZER OFF

  if (accidentDetected) {
    motorSpeed    = SPEED_STOPPED;
    motorStateStr = "STOPPED";
    alertStr      = "ACCIDENT";
    buzzerOn      = true;
  } else if (irObstacle) {
    motorSpeed    = SPEED_STOPPED;
    motorStateStr = "STOPPED";
    alertStr      = "OBSTACLE";
    buzzerOn      = true;
  } else if (eyeClosed) {
    motorSpeed    = SPEED_STOPPED;
    motorStateStr = "STOPPED";
    alertStr      = "EYE_CLOSED";
    buzzerOn      = true;
  } else if (alcoholDetected) {
    motorSpeed    = config.speedReduced; // 80
    motorStateStr = "REDUCED";
    alertStr      = "ALCOHOL";
    buzzerOn      = true;
  } else if (gasDetected) {
    motorSpeed    = config.speedNormal;  // 150
    motorStateStr = "RUNNING";
    alertStr      = "GAS";
    buzzerOn      = true;
  } else {
    motorSpeed    = config.speedNormal;  // 150
    motorStateStr = "RUNNING";
    alertStr      = "NORMAL";
    buzzerOn      = false;
  }

  // 4. ACTUATE MOTOR & BUZZER
  setMotor(motorSpeed);
  digitalWrite(PIN_BUZZER, buzzerOn ? HIGH : LOW);

  // 5. PERIODIC JSON TELEMETRY EMISSION (~350ms)
  if (now - lastTelemetryTime >= TELEMETRY_INTERVAL_MS) {
    lastTelemetryTime = now;
    sendTelemetryJSON(eyeRaw, eyeClosed, irRaw, irObstacle,
                      mq3Raw, alcoholDetected, mq135Raw, gasDetected,
                      vibRaw, accidentDetected);
  }

  // 6. PERIODIC LCD REFRESH (~300ms)
  if (now - lastLcdTime >= LCD_INTERVAL_MS) {
    lastLcdTime = now;
    updateLcd(eyeRaw, mq3Raw, mq135Raw, irObstacle, accidentDetected);
  }

  // 7. POLL NON-BLOCKING SIM800L GSM AT ENGINE & INCOMING USB COMMANDS
  pollGsmSmsStateMachine();
  processIncomingSerial();
}

// =====================================================================================
// MOTOR CONTROL HELPER (L298N)
// =====================================================================================
void setMotor(int speed) {
  if (speed > 0) {
    digitalWrite(PIN_MOTOR_INT3, HIGH);
    digitalWrite(PIN_MOTOR_INT4, LOW);
    analogWrite(PIN_MOTOR_ENB, constrain(speed, 0, 255));
  } else {
    // Fast Stop
    digitalWrite(PIN_MOTOR_INT3, LOW);
    digitalWrite(PIN_MOTOR_INT4, LOW);
    analogWrite(PIN_MOTOR_ENB, 0);
  }
}

// =====================================================================================
// JSON TELEMETRY TRANSMITTER (Compact NDJSON, Uses F() Macro - SRAM & UART Efficient)
// =====================================================================================
void sendTelemetryJSON(int eyeRaw, bool eyeClosed, int irRaw, bool irObstacle,
                       int mq3Raw, bool alcoholDetected, int mq135Raw, bool gasDetected,
                       int vibRaw, bool accidentDetected) {
  Serial.print(F("{\"type\":\"telemetry\",\"device\":\"Arduino_UNO_R3\",\"connection\":true,\"uptimeMs\":"));
  Serial.print(millis());
  Serial.print(F(",\"eye_value\":"));
  Serial.print(eyeRaw);
  Serial.print(F(",\"eye_status\":\""));
  Serial.print(eyeClosed ? F("CLOSED") : F("OPEN"));
  Serial.print(F("\",\"ir_raw\":"));
  Serial.print(irRaw);
  Serial.print(F(",\"ir_status\":\""));
  Serial.print(irObstacle ? F("OBSTACLE") : F("CLEAR"));
  Serial.print(F("\",\"alcohol_value\":"));
  Serial.print(mq3Raw);
  Serial.print(F(",\"alcohol_status\":\""));
  Serial.print(alcoholDetected ? F("ACTIVE") : F("NORMAL"));
  Serial.print(F("\",\"gas_value\":"));
  Serial.print(mq135Raw);
  Serial.print(F(",\"gas_status\":\""));
  Serial.print(gasDetected ? F("ACTIVE") : F("NORMAL"));
  Serial.print(F("\",\"vibration_raw\":"));
  Serial.print(vibRaw);
  Serial.print(F(",\"vibration_status\":\""));
  Serial.print(accidentDetected ? F("IMPACT") : F("STABLE"));
  Serial.print(F("\",\"motor_status\":\""));
  Serial.print(motorStateStr);
  Serial.print(F("\",\"motor_speed\":"));
  Serial.print(motorSpeed);
  Serial.print(F(",\"buzzer_status\":\""));
  Serial.print(buzzerOn ? F("ON") : F("OFF"));
  Serial.print(F("\",\"ultrasonic_distance\":null,\"system_status\":\""));
  if (strcmp(alertStr, "NORMAL") == 0) {
    Serial.print(F("ACTIVE"));
  } else {
    Serial.print(alertStr);
  }
  Serial.println(F("\"}"));
}

// =====================================================================================
// LCD DISPLAY UPDATE (16x2 I2C)
// =====================================================================================
void updateLcd(int eye, int mq3, int mq135, bool ir, bool vib) {
  char line1[17];
  char line2[17];

  // Line 1: Motor & Active Alert
  if (strcmp(alertStr, "NORMAL") == 0) {
    snprintf(line1, sizeof(line1), "M:RUN(150) OK   ");
  } else if (strcmp(alertStr, "ALCOHOL") == 0) {
    snprintf(line1, sizeof(line1), "M:RED(80) ALCOHOL");
  } else if (strcmp(alertStr, "OBSTACLE") == 0) {
    snprintf(line1, sizeof(line1), "M:STOP  OBSTACLE");
  } else if (strcmp(alertStr, "EYE_CLOSED") == 0) {
    snprintf(line1, sizeof(line1), "M:STOP  EYE CLS ");
  } else if (strcmp(alertStr, "ACCIDENT") == 0) {
    snprintf(line1, sizeof(line1), "M:STOP  ACCIDENT");
  } else if (strcmp(alertStr, "GAS") == 0) {
    snprintf(line1, sizeof(line1), "M:WARN  GAS LEAK");
  } else {
    snprintf(line1, sizeof(line1), "M:%-6s %-7s", motorStateStr, alertStr);
  }

  // Line 2: Sensor Value Readings
  snprintf(line2, sizeof(line2), "E:%-3d A:%-3d G:%-3d", eye, mq3, mq135);

  lcd.setCursor(0, 0);
  lcd.print(line1);
  lcd.setCursor(0, 1);
  lcd.print(line2);
}

// =====================================================================================
// SIM800L AT COMMAND HELPERS & NON-BLOCKING SMS DISPATCHER (D6 RX / D7 TX @ 9600)
// =====================================================================================
void printJsonSanitized(const char* s) {
  while (*s) {
    char c = *s++;
    if (c == '"') Serial.print('\'');
    else if (c == '\\') Serial.print('/');
    else if (c >= 32 && c < 127) Serial.print(c);
    else if (c == '\r' || c == '\n') Serial.print(' ');
  }
}

bool gsmSendAndWait(const __FlashStringHelper* cmd, const char* expect1, const char* expect2, unsigned long waitMs) {
  while (gsmSerial.available() > 0) gsmSerial.read();
  gsmRxIdx = 0;
  gsmRxBuf[0] = '\0';
  gsmSerial.println(cmd);
  unsigned long start = millis();
  while (millis() - start < waitMs) {
    while (gsmSerial.available() > 0) {
      char c = (char)gsmSerial.read();
      if (gsmRxIdx < sizeof(gsmRxBuf) - 1) {
        gsmRxBuf[gsmRxIdx++] = c;
        gsmRxBuf[gsmRxIdx] = '\0';
      }
    }
    if ((expect1 && strstr(gsmRxBuf, expect1) != NULL) ||
        (expect2 && strstr(gsmRxBuf, expect2) != NULL)) {
      return true;
    }
  }
  return false;
}

bool extractJsonField(const char* json, const __FlashStringHelper* key, char* out, uint16_t maxLen) {
  out[0] = '\0';
  const char* p = strstr_P(json, (PGM_P)key);
  if (!p) return false;
  p += strlen_P((PGM_P)key);
  while (*p == ' ' || *p == ':') p++;
  if (*p != '"') return false;
  p++;
  uint16_t i = 0;
  while (*p && *p != '"' && i < maxLen - 1) {
    if (*p == '\\' && *(p + 1)) {
      p++;
      out[i++] = (*p == 'n') ? ' ' : *p;
      p++;
    } else {
      out[i++] = *p++;
    }
  }
  out[i] = '\0';
  return true;
}

void probeSim800lAndEmit(const char* reqId, bool emitSerial, bool* outReady, char* summaryOut, byte summarySz) {
  bool modemOk = gsmSendAndWait(F("AT"), "OK", "ERROR", 350);
  if (!modemOk || strstr_P(gsmRxBuf, PSTR("OK")) == NULL) {
    if (outReady) *outReady = false;
    snprintf_P(summaryOut, summarySz, PSTR("NO_MODEM_RESPONSE"));
    if (emitSerial) {
      Serial.print(F("{\"type\":\"gsm_status\",\"req\":\""));
      printJsonSanitized(reqId);
      Serial.println(F("\",\"modem_ok\":false,\"sim\":\"UNVERIFIED\",\"creg\":-1,\"csq\":null,\"raw\":\"NO_MODEM_RESPONSE\"}"));
    }
    return;
  }

  // Check SIM Card (AT+CPIN?) - 0=NO_SIM, 1=READY, 2=SIM_PIN
  byte simCode = 0;
  if (gsmSendAndWait(F("AT+CPIN?"), "OK", "ERROR", 450)) {
    if (strstr_P(gsmRxBuf, PSTR("READY")) != NULL) simCode = 1;
    else if (strstr_P(gsmRxBuf, PSTR("SIM PIN")) != NULL) simCode = 2;
  }

  // Check Signal Strength (AT+CSQ)
  int csqVal = 99;
  if (gsmSendAndWait(F("AT+CSQ"), "OK", "ERROR", 350)) {
    const char* pc = strstr_P(gsmRxBuf, PSTR("+CSQ:"));
    if (pc) csqVal = atoi(pc + 5);
  }

  // Check Network Registration (AT+CREG?)
  int cregStat = -1;
  if (gsmSendAndWait(F("AT+CREG?"), "OK", "ERROR", 450)) {
    const char* pr = strstr_P(gsmRxBuf, PSTR("+CREG:"));
    if (pr) {
      const char* comma = strchr(pr, ',');
      if (comma) cregStat = atoi(comma + 1);
    }
  }

  bool regOk = (cregStat == 1 || cregStat == 5);
  bool ready = modemOk && (simCode == 1) && regOk;
  if (outReady) *outReady = ready;
  const __FlashStringHelper* simLabel = (simCode == 1) ? F("READY") : ((simCode == 2) ? F("SIM_PIN") : F("NO_SIM"));
  snprintf_P(summaryOut, summarySz, PSTR("AT=OK SIM=%d CSQ=%d CREG=%d"), (int)simCode, csqVal, cregStat);

  if (emitSerial) {
    Serial.print(F("{\"type\":\"gsm_status\",\"req\":\""));
    printJsonSanitized(reqId);
    Serial.print(F("\",\"modem_ok\":true,\"sim\":\""));
    Serial.print(simLabel);
    Serial.print(F("\",\"creg\":"));
    Serial.print(cregStat);
    Serial.print(F(",\"csq\":"));
    Serial.print(csqVal);
    Serial.print(F(",\"raw\":\""));
    printJsonSanitized(summaryOut);
    Serial.println(F("\"}"));
  }
}

void emitGsmSmsResult(bool ok, const __FlashStringHelper* statusStr, const char* cmgsRef, const char* rawStr, const __FlashStringHelper* errStr, bool uncertain) {
  Serial.print(F("{\"type\":\"gsm_sms_result\",\"id\":\""));
  printJsonSanitized(gsmPendingId);
  Serial.print(F("\",\"ok\":"));
  Serial.print(ok ? F("true") : F("false"));
  Serial.print(F(",\"status\":\""));
  Serial.print(statusStr);
  Serial.print(F("\",\"cmgs_ref\":\""));
  if (cmgsRef) printJsonSanitized(cmgsRef);
  Serial.print(F("\",\"uncertain_timeout\":"));
  Serial.print(uncertain ? F("true") : F("false"));
  Serial.print(F(",\"raw\":\""));
  if (rawStr) printJsonSanitized(rawStr);
  Serial.print(F("\",\"error\":\""));
  if (errStr) Serial.print(errStr);
  Serial.println(F("\"}"));
}

void startSim800lSms(const char* smsId, const char* phone, const char* msg) {
  strncpy(gsmPendingId, smsId, sizeof(gsmPendingId) - 1);
  gsmPendingId[sizeof(gsmPendingId) - 1] = '\0';
  strncpy(gsmPendingPhone, phone, sizeof(gsmPendingPhone) - 1);
  gsmPendingPhone[sizeof(gsmPendingPhone) - 1] = '\0';
  strncpy(gsmPendingMsg, msg, sizeof(gsmPendingMsg) - 1);
  gsmPendingMsg[sizeof(gsmPendingMsg) - 1] = '\0';

  if (gsmTxState != GSM_IDLE) {
    emitGsmSmsResult(false, F("FAILED"), NULL, "", F("SIM800L modem busy with previous SMS"), false);
    return;
  }

  bool ready = false;
  char diag[44];
  probeSim800lAndEmit(smsId, false, &ready, diag, sizeof(diag));
  if (!ready) {
    emitGsmSmsResult(false, F("HARDWARE_UNAVAILABLE"), NULL, diag, F("HARDWARE GSM UNAVAILABLE"), false);
    return;
  }

  if (!gsmSendAndWait(F("AT+CMGF=1"), "OK", "ERROR", 500) || strstr_P(gsmRxBuf, PSTR("OK")) == NULL) {
    emitGsmSmsResult(false, F("FAILED"), NULL, gsmRxBuf, F("AT+CMGF=1 failed"), false);
    return;
  }

  while (gsmSerial.available() > 0) gsmSerial.read();
  gsmRxIdx = 0;
  gsmRxBuf[0] = '\0';
  gsmSerial.print(F("AT+CMGS=\""));
  gsmSerial.print(gsmPendingPhone);
  gsmSerial.print(F("\"\r"));
  gsmTxState = GSM_WAIT_PROMPT;
  gsmStateStartedMs = millis();
}

void pollGsmSmsStateMachine() {
  if (gsmTxState == GSM_IDLE) return;

  while (gsmSerial.available() > 0) {
    char c = (char)gsmSerial.read();
    if (gsmRxIdx < sizeof(gsmRxBuf) - 1) {
      gsmRxBuf[gsmRxIdx++] = c;
      gsmRxBuf[gsmRxIdx] = '\0';
    }
  }

  unsigned long elapsed = millis() - gsmStateStartedMs;

  if (gsmTxState == GSM_WAIT_PROMPT) {
    if (strchr(gsmRxBuf, '>') != NULL) {
      gsmRxIdx = 0;
      gsmRxBuf[0] = '\0';
      gsmSerial.print(gsmPendingMsg);
      gsmSerial.write(26); // Ctrl+Z
      gsmTxState = GSM_WAIT_ACK;
      gsmStateStartedMs = millis();
    } else if (strstr_P(gsmRxBuf, PSTR("ERROR")) != NULL || elapsed > 3000) {
      emitGsmSmsResult(
        false, F("FAILED"), NULL, gsmRxBuf,
        (elapsed > 3000) ? F("AT+CMGS > prompt timeout") : F("Modem rejected AT+CMGS"),
        false
      );
      gsmTxState = GSM_IDLE;
    }
  } else if (gsmTxState == GSM_WAIT_ACK) {
    const char* cmsErr = strstr_P(gsmRxBuf, PSTR("+CMS ERROR"));
    if (cmsErr != NULL || strstr_P(gsmRxBuf, PSTR("ERROR")) != NULL) {
      emitGsmSmsResult(
        false, F("FAILED"), NULL, gsmRxBuf,
        cmsErr ? F("SIM800L +CMS ERROR") : F("SIM800L ERROR"),
        false
      );
      gsmTxState = GSM_IDLE;
      return;
    }

    const char* cmgsPos = strstr_P(gsmRxBuf, PSTR("+CMGS:"));
    if (cmgsPos != NULL && strstr_P(gsmRxBuf, PSTR("OK")) != NULL) {
      char refBuf[12];
      snprintf(refBuf, sizeof(refBuf), "%d", atoi(cmgsPos + 6));
      emitGsmSmsResult(true, F("SUBMITTED_TO_NETWORK"), refBuf, gsmRxBuf, NULL, false);
      gsmTxState = GSM_IDLE;
      return;
    }

    if (elapsed > 12000) {
      emitGsmSmsResult(false, F("FAILED"), NULL, gsmRxBuf, F("AT+CMGS ack timeout; duplicate possible"), true);
      gsmTxState = GSM_IDLE;
    }
  }
}

// =====================================================================================
// INCOMING SERIAL COMMAND PARSER (EEPROM THRESHOLDS & SIM800L COMMANDS)
// =====================================================================================
void processIncomingSerial() {
  while (Serial.available() > 0) {
    char c = Serial.read();
    if (c == '\n' || c == '\r') {
      if (serialBufIdx > 0) {
        serialBuffer[serialBufIdx] = '\0';

        // Check for set_thresholds command (handles compact or spaced JSON)
        if (strstr_P(serialBuffer, PSTR("set_thresholds")) != NULL) {
          const char* pEye = strstr_P(serialBuffer, PSTR("\"eye\":"));
          if (pEye) {
            pEye += 6;
            while (*pEye == ' ') pEye++;
            config.thresholdEye = atoi(pEye);
          }

          const char* pMQ3 = strstr_P(serialBuffer, PSTR("\"mq3\":"));
          if (pMQ3) {
            pMQ3 += 6;
            while (*pMQ3 == ' ') pMQ3++;
            config.thresholdMQ3 = atoi(pMQ3);
          }

          const char* pMQ135 = strstr_P(serialBuffer, PSTR("\"mq135\":"));
          if (pMQ135) {
            pMQ135 += 8;
            while (*pMQ135 == ' ') pMQ135++;
            config.thresholdMQ135 = atoi(pMQ135);
          }

          saveConfig();
          Serial.println(F("{\"status\":\"OK\",\"msg\":\"Thresholds saved to EEPROM\"}"));
        }
        else if (strstr_P(serialBuffer, PSTR("get_thresholds")) != NULL) {
          Serial.print(F("{\"status\":\"OK\",\"type\":\"config\",\"eye\":"));
          Serial.print(config.thresholdEye);
          Serial.print(F(",\"mq3\":"));
          Serial.print(config.thresholdMQ3);
          Serial.print(F(",\"mq135\":"));
          Serial.print(config.thresholdMQ135);
          Serial.print(F(",\"speedNormal\":"));
          Serial.print(config.speedNormal);
          Serial.print(F(",\"speedReduced\":"));
          Serial.print(config.speedReduced);
          Serial.println(F("}"));
        }
        else if (strstr_P(serialBuffer, PSTR("reset_defaults")) != NULL) {
          resetConfigDefaults();
          Serial.println(F("{\"status\":\"OK\",\"msg\":\"Restored factory defaults\"}"));
        }
        else if (strstr_P(serialBuffer, PSTR("ping")) != NULL) {
          Serial.println(F("{\"status\":\"PONG\",\"device\":\"Arduino_UNO_R3\",\"baud\":115200}"));
        }
        else if (strstr_P(serialBuffer, PSTR("gsm_check")) != NULL) {
          char reqId[14];
          char diag[44];
          if (!extractJsonField(serialBuffer, F("\"req\""), reqId, sizeof(reqId))) {
            strcpy_P(reqId, PSTR("probe"));
          }
          probeSim800lAndEmit(reqId, true, NULL, diag, sizeof(diag));
        }
        else if (strstr_P(serialBuffer, PSTR("send_sms")) != NULL) {
          if (!extractJsonField(serialBuffer, F("\"id\""), gsmPendingId, sizeof(gsmPendingId))) strcpy_P(gsmPendingId, PSTR("1"));
          if (!extractJsonField(serialBuffer, F("\"phone\""), gsmPendingPhone, sizeof(gsmPendingPhone)) ||
              !extractJsonField(serialBuffer, F("\"msg\""), gsmPendingMsg, sizeof(gsmPendingMsg))) {
            Serial.println(F("{\"type\":\"gsm_sms_result\",\"id\":\"0\",\"ok\":false,\"status\":\"FAILED\",\"error\":\"Invalid send_sms payload\"}"));
          } else {
            startSim800lSms(gsmPendingId, gsmPendingPhone, gsmPendingMsg);
          }
        }

        serialBufIdx = 0;
      }
    } else if (serialBufIdx < sizeof(serialBuffer) - 1) {
      serialBuffer[serialBufIdx++] = c;
    }
  }
}

// =====================================================================================
// EEPROM CONFIGURATION HELPERS
// =====================================================================================
void loadConfig() {
  EEPROM.get(EEPROM_START_ADDR, config);
  if (config.magic1 != EEPROM_MAGIC_1 || config.magic2 != EEPROM_MAGIC_2) {
    resetConfigDefaults();
  }
}

void saveConfig() {
  config.magic1 = EEPROM_MAGIC_1;
  config.magic2 = EEPROM_MAGIC_2;
  EEPROM.put(EEPROM_START_ADDR, config);
}

void resetConfigDefaults() {
  config.magic1 = EEPROM_MAGIC_1;
  config.magic2 = EEPROM_MAGIC_2;
  config.thresholdEye = DEFAULT_EYE_THRESH;       // 300
  config.thresholdMQ3 = DEFAULT_ALCOHOL_THRESH;   // 400
  config.thresholdMQ135 = DEFAULT_GAS_THRESH;     // 400
  config.speedNormal = SPEED_NORMAL;              // 150
  config.speedReduced = SPEED_REDUCED;            // 80
  saveConfig();
}
