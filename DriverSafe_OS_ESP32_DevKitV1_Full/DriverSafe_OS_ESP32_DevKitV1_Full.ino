/*
 =====================================================================================
  DRIVER SAFE OS v2.4 - ESP32 DEVKIT V1 (ESP-WROOM-32) PRODUCTION FIRMWARE
  Primary Communication: USB Serial @ 115200 baud (NDJSON Telemetry + Command Link)
  GSM Communication:     Hardware UART2 @ 9600 baud (RX2=GPIO 16, TX2=GPIO 17)
  Future Remote Ready:   ESP32 Wi-Fi diagnostics reporting (USB Serial remains primary)

  EXACT HARDWARE PIN MAPPING (ESP32 DevKit V1):
  - Eye Blink Sensor:    GPIO 34 (ADC1_CH6, input-only, 12-bit 0-4095)
  - MQ-3 Alcohol Sensor: GPIO 35 (ADC1_CH7, input-only, 12-bit 0-4095)
  - MQ-135 Gas Sensor:   GPIO 32 (ADC1_CH4, 12-bit 0-4095)
  - IR Obstacle Sensor:  GPIO 27 (Digital In, Active-LOW = Obstacle Detected)
  - SW-420 Vibration:    GPIO 26 (Digital In, Active-HIGH = Impact Detected)
  - Buzzer Driver:       GPIO 25 (Digital Out, Active-HIGH)
  - L298N Motor IN3:     GPIO 18 (Digital Out)
  - L298N Motor IN4:     GPIO 19 (Digital Out)
  - L298N Motor ENB:     GPIO 23 (PWM Output 0-255 via LEDC)
  - SIM800L GSM UART2:   RX2 GPIO 16 (ESP32 RX <- SIM800L TX), TX2 GPIO 17 (ESP32 TX -> SIM800L RX)
  - HC-SR04 Ultrasonic:  TRIG GPIO 13, ECHO GPIO 14 (use 3.3V divider on ECHO)
  - 16x2 I2C LCD:        SDA GPIO 21, SCL GPIO 22 (I2C Address 0x27)

  SAFETY NOTE (3.3V GPIO COMPATIBILITY):
  - ESP32 GPIOs are 3.3V logic (NOT 5V tolerant). Use voltage dividers on 5V sensor
    outputs (HC-SR04 ECHO -> GPIO 14, MQ-3/MQ-135 AO -> GPIO 35/32, SIM800L TX -> GPIO 16).
  - Motor NEVER auto-starts at power-on. Starts in STANDBY (0 PWM) until an explicit
    safe motor-enable command ({"cmd":"enable_motor","enabled":true}) is received
    with all critical hazards clear.
 =====================================================================================
*/

#include <Arduino.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <Preferences.h>
#include <WiFi.h>

// --- ESP32 DEVKIT V1 GPIO PIN DEFINITIONS ---
#define PIN_EYE_SENSOR      34
#define PIN_MQ3_ALCOHOL     35
#define PIN_MQ135_GAS       32
#define PIN_IR_OBSTACLE     27
#define PIN_VIBRATION       26
#define PIN_BUZZER          25

#define PIN_MOTOR_IN3       18
#define PIN_MOTOR_IN4       19
#define PIN_MOTOR_ENB       23

#define PIN_GSM_RX2         16
#define PIN_GSM_TX2         17

#define PIN_US_TRIG         13
#define PIN_US_ECHO         14

#define PIN_I2C_SDA         21
#define PIN_I2C_SCL         22

// --- ESP32 12-BIT ADC & ULTRASONIC DEFAULTS ---
#define ESP32_ADC_MAX             4095
#define DEFAULT_EYE_THRESH        1200   // 12-bit scaled default (0-4095)
#define DEFAULT_ALCOHOL_THRESH    1600   // 12-bit scaled default (0-4095)
#define DEFAULT_GAS_THRESH        1600   // 12-bit scaled default (0-4095)
#define DEFAULT_US_WARN_CM        60.0f
#define DEFAULT_US_DANGER_CM      30.0f

// --- MOTOR PWM CONFIGURATION ---
#define SPEED_STOPPED             0
#define SPEED_REDUCED             80
#define SPEED_NORMAL              150
#define MOTOR_PWM_FREQ            1000
#define MOTOR_PWM_RES             8
#define MOTOR_PWM_CH              0

struct ConfigData {
  int thresholdEye;
  int thresholdMQ3;
  int thresholdMQ135;
  float usWarnCm;
  float usDangerCm;
  int speedNormal;
  int speedReduced;
};

ConfigData config;
Preferences prefs;

// --- HARDWARE OBJECTS ---
LiquidCrystal_I2C lcd(0x27, 16, 2);
HardwareSerial gsmSerial(2); // UART2 on GPIO 16 (RX2) / GPIO 17 (TX2)

// --- RUNTIME STATE ---
bool motorEnabled = false;           // Explicit safe motor-enable required (no auto-start at boot)
int motorSpeed = SPEED_STOPPED;
const char* motorStateStr = "STANDBY";
const char* alertStr = "NORMAL";
bool buzzerOn = false;

unsigned long eyeClosedSinceMs = 0;
bool prevEyeClosed = false;
const unsigned long EYE_PROLONGED_MS = 2500;

unsigned long lastTelemetryTime = 0;
const unsigned long TELEMETRY_INTERVAL_MS = 350;

unsigned long lastLcdTime = 0;
const unsigned long LCD_INTERVAL_MS = 300;

// --- SIM800L NON-BLOCKING SMS ENGINE ---
enum GsmSmsState { GSM_IDLE, GSM_WAIT_CMGF_OK, GSM_WAIT_PROMPT, GSM_WAIT_SEND_OK };
GsmSmsState gsmSmsState = GSM_IDLE;
unsigned long gsmStateTimer = 0;
char gsmPendingNumber[36] = "";
char gsmPendingMsg[160] = "";
char gsmLastNetwork[48] = "READY";
unsigned long lastSmsTime = 0;
const unsigned long SMS_COOLDOWN_MS = 45000;

// --- USB SERIAL NDJSON COMMAND BUFFER ---
char serialBuffer[320];
uint16_t serialBufIdx = 0;

// =====================================================================================
// MOTOR PWM HELPER (L298N: IN3=18, IN4=19, ENB=23)
// =====================================================================================
void setupMotorPwm() {
  pinMode(PIN_MOTOR_IN3, OUTPUT);
  pinMode(PIN_MOTOR_IN4, OUTPUT);
  pinMode(PIN_MOTOR_ENB, OUTPUT);
#if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
  ledcAttach(PIN_MOTOR_ENB, MOTOR_PWM_FREQ, MOTOR_PWM_RES);
#else
  ledcSetup(MOTOR_PWM_CH, MOTOR_PWM_FREQ, MOTOR_PWM_RES);
  ledcAttachPin(PIN_MOTOR_ENB, MOTOR_PWM_CH);
#endif
}

void writeMotorPwm(int speed) {
  int clamped = constrain(speed, 0, 255);
#if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
  ledcWrite(PIN_MOTOR_ENB, clamped);
#else
  ledcWrite(MOTOR_PWM_CH, clamped);
#endif
}

void setMotor(int speed) {
  if (speed > 0 && motorEnabled) {
    digitalWrite(PIN_MOTOR_IN3, HIGH);
    digitalWrite(PIN_MOTOR_IN4, LOW);
    writeMotorPwm(speed);
  } else {
    digitalWrite(PIN_MOTOR_IN3, LOW);
    digitalWrite(PIN_MOTOR_IN4, LOW);
    writeMotorPwm(0);
  }
}

// =====================================================================================
// NVS CONFIGURATION PERSISTENCE
// =====================================================================================
void loadConfig() {
  prefs.begin("driversafe", true);
  config.thresholdEye    = prefs.getInt("eye", DEFAULT_EYE_THRESH);
  config.thresholdMQ3    = prefs.getInt("mq3", DEFAULT_ALCOHOL_THRESH);
  config.thresholdMQ135  = prefs.getInt("mq135", DEFAULT_GAS_THRESH);
  config.usWarnCm        = prefs.getFloat("us_warn", DEFAULT_US_WARN_CM);
  config.usDangerCm      = prefs.getFloat("us_dng", DEFAULT_US_DANGER_CM);
  config.speedNormal     = prefs.getInt("spd_norm", SPEED_NORMAL);
  config.speedReduced    = prefs.getInt("spd_red", SPEED_REDUCED);
  prefs.end();
}

void saveConfig() {
  prefs.begin("driversafe", false);
  prefs.putInt("eye", config.thresholdEye);
  prefs.putInt("mq3", config.thresholdMQ3);
  prefs.putInt("mq135", config.thresholdMQ135);
  prefs.putFloat("us_warn", config.usWarnCm);
  prefs.putFloat("us_dng", config.usDangerCm);
  prefs.putInt("spd_norm", config.speedNormal);
  prefs.putInt("spd_red", config.speedReduced);
  prefs.end();
}

// =====================================================================================
// HC-SR04 ULTRASONIC MEASUREMENT (TRIG=GPIO 13, ECHO=GPIO 14)
// Returns distance in cm, or -1.0 on NO_ECHO / timeout.
// =====================================================================================
float readUltrasonicCm() {
  digitalWrite(PIN_US_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PIN_US_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_US_TRIG, LOW);

  unsigned long durationUs = pulseIn(PIN_US_ECHO, HIGH, 26000UL); // ~440 cm timeout
  if (durationUs == 0) {
    return -1.0f; // NO_ECHO
  }
  float distCm = (durationUs * 0.0343f) / 2.0f;
  if (distCm <= 0.0f || distCm > 450.0f) {
    return -1.0f;
  }
  return distCm;
}

// =====================================================================================
// SETUP
// =====================================================================================
void setup() {
  Serial.begin(115200);
  delay(200);

  // ADC setup for 12-bit 0-3.3V operation
  analogReadResolution(12);
  analogSetAttenuation(ADC_11db);

  pinMode(PIN_EYE_SENSOR, INPUT);
  pinMode(PIN_MQ3_ALCOHOL, INPUT);
  pinMode(PIN_MQ135_GAS, INPUT);
  pinMode(PIN_IR_OBSTACLE, INPUT);
  pinMode(PIN_VIBRATION, INPUT);
  pinMode(PIN_BUZZER, OUTPUT);
  digitalWrite(PIN_BUZZER, LOW);

  pinMode(PIN_US_TRIG, OUTPUT);
  digitalWrite(PIN_US_TRIG, LOW);
  pinMode(PIN_US_ECHO, INPUT);

  setupMotorPwm();
  motorEnabled = false;
  setMotor(SPEED_STOPPED); // Explicit safe standby at startup (zero auto-start)

  // I2C LCD (SDA=21, SCL=22)
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("DriverSafe OS");
  lcd.setCursor(0, 1);
  lcd.print("ESP32 STANDBY");

  // SIM800L GSM on Hardware UART2 (RX2=16, TX2=17 @ 9600 baud)
  gsmSerial.begin(9600, SERIAL_8N1, PIN_GSM_RX2, PIN_GSM_TX2);

  // Keep Wi-Fi dormant by default so USB Serial remains primary deterministic link
  WiFi.mode(WIFI_OFF);

  loadConfig();
}

// =====================================================================================
// TELEMETRY JSON EMISSION (~350ms NDJSON)
// =====================================================================================
void sendTelemetryJSON(
  int eyeRaw, bool eyeClosed, bool eyeProlonged, unsigned long closureMs,
  int irRaw, bool irObstacle,
  int mq3Raw, bool alcoholDetected,
  int mq135Raw, bool gasDetected,
  int vibRaw, bool accidentDetected,
  float usDistCm, const char* usStatus, bool usObstacle
) {
  Serial.print(F("{\"device\":\"ESP32_DEVKIT_V1\",\"adc_max\":4095,\"uptimeMs\":"));
  Serial.print(millis());

  Serial.print(F(",\"eye_value\":")); Serial.print(eyeRaw);
  Serial.print(F(",\"eye_status\":\"")); Serial.print(eyeProlonged ? "PROLONGED CLOSURE" : (eyeClosed ? "CLOSED" : "OPEN"));
  Serial.print(F("\",\"eye_closure_ms\":")); Serial.print(closureMs);

  Serial.print(F(",\"ir_raw\":")); Serial.print(irRaw);
  Serial.print(F(",\"ir_obstacle\":")); Serial.print(irObstacle ? 1 : 0);
  Serial.print(F(",\"ir_status\":\"")); Serial.print(irObstacle ? "OBSTACLE" : "CLEAR");

  Serial.print(F("\",\"alcohol_value\":")); Serial.print(mq3Raw);
  Serial.print(F(",\"alcohol_status\":\"")); Serial.print(alcoholDetected ? "DETECTED" : "NORMAL");

  Serial.print(F("\",\"gas_value\":")); Serial.print(mq135Raw);
  Serial.print(F(",\"gas_status\":\"")); Serial.print(gasDetected ? "DETECTED" : "NORMAL");

  Serial.print(F("\",\"vibration_raw\":")); Serial.print(vibRaw);
  Serial.print(F(",\"vibration_status\":\"")); Serial.print(accidentDetected ? "IMPACT" : "STABLE");

  if (usDistCm > 0.0f) {
    Serial.print(F("\",\"ultrasonic_distance\":")); Serial.print(usDistCm, 1);
  } else {
    Serial.print(F("\",\"ultrasonic_distance\":null"));
  }
  Serial.print(F(",\"ultrasonic_status\":\"")); Serial.print(usStatus);
  Serial.print(F("\",\"ultrasonic_obstacle\":")); Serial.print(usObstacle ? "true" : "false");

  Serial.print(F(",\"motor_enabled\":")); Serial.print(motorEnabled ? "true" : "false");
  Serial.print(F(",\"motor_speed\":")); Serial.print(motorSpeed);
  Serial.print(F(",\"motor_status\":\"")); Serial.print(motorStateStr);
  Serial.print(F("\",\"buzzer_status\":\"")); Serial.print(buzzerOn ? "ON" : "OFF");
  Serial.print(F("\",\"alert\":\"")); Serial.print(alertStr);

  // Wi-Fi diagnostics metadata (strictly real status; USB Serial remains primary)
  bool wifiUp = (WiFi.status() == WL_CONNECTED);
  Serial.print(F("\",\"wifi_connected\":")); Serial.print(wifiUp ? "true" : "false");
  if (wifiUp) {
    Serial.print(F(",\"wifi_ssid\":\"")); Serial.print(WiFi.SSID());
    Serial.print(F("\",\"wifi_ip\":\"")); Serial.print(WiFi.localIP().toString());
    Serial.print(F("\",\"wifi_rssi\":")); Serial.print(WiFi.RSSI());
  } else {
    Serial.print(F(",\"wifi_ssid\":null,\"wifi_ip\":null,\"wifi_rssi\":null"));
  }
  Serial.print(F(",\"gsm_network\":\"")); Serial.print(gsmLastNetwork);
  Serial.println(F("\"}"));
}

// =====================================================================================
// NON-BLOCKING SIM800L UART2 SMS ENGINE
// =====================================================================================
void pollGsmSmsStateMachine() {
  static String rxLine = "";
  while (gsmSerial.available()) {
    char c = (char)gsmSerial.read();
    if (c == '\n') {
      rxLine.trim();
      if (rxLine.length() > 0) {
        if (gsmSmsState == GSM_WAIT_CMGF_OK && rxLine.indexOf("OK") >= 0) {
          gsmSerial.print("AT+CMGS=\"");
          gsmSerial.print(gsmPendingNumber);
          gsmSerial.println("\"");
          gsmSmsState = GSM_WAIT_PROMPT;
          gsmStateTimer = millis();
        } else if (gsmSmsState == GSM_WAIT_SEND_OK && rxLine.indexOf("OK") >= 0) {
          gsmSmsState = GSM_IDLE;
          Serial.println(F("{\"type\":\"gsm_sms_result\",\"ok\":true,\"status\":\"SENT\",\"raw\":\"SIM800L_UART2_OK\"}"));
        } else if (gsmSmsState != GSM_IDLE && rxLine.indexOf("ERROR") >= 0) {
          gsmSmsState = GSM_IDLE;
          Serial.println(F("{\"type\":\"gsm_sms_result\",\"ok\":false,\"status\":\"FAILED\",\"error\":\"SIM800L_AT_ERROR\"}"));
        }
      }
      rxLine = "";
    } else if (c != '\r') {
      rxLine += c;
      if (gsmSmsState == GSM_WAIT_PROMPT && rxLine.indexOf('>') >= 0) {
        gsmSerial.print(gsmPendingMsg);
        gsmSerial.write(26); // Ctrl+Z
        gsmSmsState = GSM_WAIT_SEND_OK;
        gsmStateTimer = millis();
        rxLine = "";
      }
    }
  }
  if (gsmSmsState != GSM_IDLE && millis() - gsmStateTimer > 12000UL) {
    gsmSmsState = GSM_IDLE;
    Serial.println(F("{\"type\":\"gsm_sms_result\",\"ok\":false,\"status\":\"FAILED\",\"error\":\"SIM800L_TIMEOUT\"}"));
  }
}

void triggerGsmSms(const char* phone, const char* msg) {
  if (!phone || !phone[0] || gsmSmsState != GSM_IDLE) return;
  strncpy(gsmPendingNumber, phone, sizeof(gsmPendingNumber) - 1);
  gsmPendingNumber[sizeof(gsmPendingNumber) - 1] = '\0';
  strncpy(gsmPendingMsg, msg ? msg : "DriverSafe OS Emergency Alert", sizeof(gsmPendingMsg) - 1);
  gsmPendingMsg[sizeof(gsmPendingMsg) - 1] = '\0';
  gsmSerial.println("AT+CMGF=1");
  gsmSmsState = GSM_WAIT_CMGF_OK;
  gsmStateTimer = millis();
  lastSmsTime = millis();
}

// =====================================================================================
// SERIAL COMMAND PARSER
// =====================================================================================
void handleJsonCommand(const char* cmdLine) {
  if (strstr(cmdLine, "\"ping\"") || strstr(cmdLine, "\"PING\"")) {
    Serial.println(F("{\"status\":\"PONG\",\"device\":\"ESP32_DEVKIT_V1\",\"baud\":115200}"));
  } else if (strstr(cmdLine, "\"enable_motor\"")) {
    motorEnabled = (strstr(cmdLine, "\"enabled\":true") != nullptr || strstr(cmdLine, "\"enabled\":1") != nullptr);
    Serial.print(F("{\"type\":\"config\",\"motor_enabled\":"));
    Serial.print(motorEnabled ? "true" : "false");
    Serial.println(F("}"));
  } else if (strstr(cmdLine, "\"gsm_probe\"")) {
    gsmSerial.println("AT+CSQ");
    Serial.println(F("{\"type\":\"gsm_status\",\"ok\":true,\"raw\":\"UART2_GPIO16_17_ACTIVE\"}"));
  } else if (strstr(cmdLine, "\"send_sms\"")) {
    const char* pNum = strstr(cmdLine, "\"number\":\"");
    const char* pMsg = strstr(cmdLine, "\"message\":\"");
    if (pNum) {
      pNum += 10;
      const char* endNum = strchr(pNum, '"');
      char numBuf[36] = "";
      if (endNum) {
        size_t len = min((size_t)(endNum - pNum), sizeof(numBuf) - 1);
        strncpy(numBuf, pNum, len);
      }
      char msgBuf[160] = "DriverSafe OS Emergency Alert";
      if (pMsg) {
        pMsg += 11;
        const char* endMsg = strchr(pMsg, '"');
        if (endMsg) {
          size_t mlen = min((size_t)(endMsg - pMsg), sizeof(msgBuf) - 1);
          strncpy(msgBuf, pMsg, mlen);
          msgBuf[mlen] = '\0';
        }
      }
      triggerGsmSms(numBuf, msgBuf);
    }
  } else if (strstr(cmdLine, "\"reset_defaults\"")) {
    config.thresholdEye   = DEFAULT_EYE_THRESH;
    config.thresholdMQ3   = DEFAULT_ALCOHOL_THRESH;
    config.thresholdMQ135 = DEFAULT_GAS_THRESH;
    config.usWarnCm       = DEFAULT_US_WARN_CM;
    config.usDangerCm     = DEFAULT_US_DANGER_CM;
    saveConfig();
    Serial.println(F("{\"status\":\"OK\",\"type\":\"config\",\"reset\":true}"));
  }
}

void processIncomingSerial() {
  while (Serial.available()) {
    char c = (char)Serial.read();
    if (c == '\n' || c == '\r') {
      if (serialBufIdx > 0) {
        serialBuffer[serialBufIdx] = '\0';
        handleJsonCommand(serialBuffer);
        serialBufIdx = 0;
      }
    } else if (serialBufIdx < sizeof(serialBuffer) - 1) {
      serialBuffer[serialBufIdx++] = c;
    }
  }
}

// =====================================================================================
// MAIN LOOP (NON-BLOCKING)
// =====================================================================================
void loop() {
  unsigned long now = millis();

  int eyeRaw    = analogRead(PIN_EYE_SENSOR);
  int mq3Raw    = analogRead(PIN_MQ3_ALCOHOL);
  int mq135Raw  = analogRead(PIN_MQ135_GAS);
  int irRaw     = digitalRead(PIN_IR_OBSTACLE);
  int vibRaw    = digitalRead(PIN_VIBRATION);
  float usCm    = readUltrasonicCm();

  bool irObstacle       = (irRaw == LOW);
  bool eyeClosed        = (eyeRaw < config.thresholdEye);
  bool alcoholDetected  = (mq3Raw > config.thresholdMQ3);
  bool gasDetected      = (mq135Raw > config.thresholdMQ135);
  bool accidentDetected = (vibRaw == HIGH);

  if (eyeClosed) {
    if (!prevEyeClosed) eyeClosedSinceMs = now;
    prevEyeClosed = true;
  } else {
    prevEyeClosed = false;
    eyeClosedSinceMs = 0;
  }
  unsigned long closureMs = eyeClosed ? (now - eyeClosedSinceMs) : 0;
  bool eyeProlonged = eyeClosed && (closureMs >= EYE_PROLONGED_MS);

  bool usValid = (usCm > 0.0f);
  bool usCritical = usValid && (usCm <= config.usDangerCm);
  bool usWarning  = usValid && !usCritical && (usCm <= config.usWarnCm);
  bool usObstacle = usCritical || usWarning;
  const char* usStatusStr = !usValid ? "NO_ECHO" : (usCritical ? "CRITICAL" : (usWarning ? "WARNING" : "SAFE"));

  // Safety Hierarchy + Explicit Motor-Enable Guard
  if (accidentDetected) {
    motorSpeed    = SPEED_STOPPED;
    motorStateStr = "STOPPED";
    alertStr      = "ACCIDENT";
    buzzerOn      = true;
  } else if (irObstacle || usCritical) {
    motorSpeed    = SPEED_STOPPED;
    motorStateStr = "STOPPED";
    alertStr      = "OBSTACLE";
    buzzerOn      = true;
  } else if (eyeProlonged) {
    motorSpeed    = SPEED_STOPPED;
    motorStateStr = "STOPPED";
    alertStr      = "EYE_CLOSED";
    buzzerOn      = true;
  } else if (!motorEnabled) {
    motorSpeed    = SPEED_STOPPED;
    motorStateStr = "STANDBY";
    alertStr      = alcoholDetected ? "ALCOHOL" : (gasDetected ? "GAS" : "NORMAL");
    buzzerOn      = (alcoholDetected || gasDetected);
  } else if (alcoholDetected || usWarning) {
    motorSpeed    = config.speedReduced;
    motorStateStr = "REDUCED";
    alertStr      = alcoholDetected ? "ALCOHOL" : "NORMAL";
    buzzerOn      = true;
  } else if (gasDetected) {
    motorSpeed    = config.speedNormal;
    motorStateStr = "RUNNING";
    alertStr      = "GAS";
    buzzerOn      = true;
  } else {
    motorSpeed    = config.speedNormal;
    motorStateStr = "RUNNING";
    alertStr      = "NORMAL";
    buzzerOn      = false;
  }

  setMotor(motorSpeed);
  digitalWrite(PIN_BUZZER, buzzerOn ? HIGH : LOW);

  if (now - lastTelemetryTime >= TELEMETRY_INTERVAL_MS) {
    lastTelemetryTime = now;
    sendTelemetryJSON(
      eyeRaw, eyeClosed, eyeProlonged, closureMs,
      irRaw, irObstacle,
      mq3Raw, alcoholDetected,
      mq135Raw, gasDetected,
      vibRaw, accidentDetected,
      usCm, usStatusStr, usObstacle
    );
  }

  if (now - lastLcdTime >= LCD_INTERVAL_MS) {
    lastLcdTime = now;
    lcd.setCursor(0, 0);
    lcd.print("ESP32 ");
    lcd.print(alertStr);
    lcd.print("        ");
    lcd.setCursor(0, 1);
    lcd.print("M:");
    lcd.print(motorStateStr);
    lcd.print(" D:");
    if (usValid) {
      lcd.print((int)usCm);
      lcd.print("cm   ");
    } else {
      lcd.print("--     ");
    }
  }

  pollGsmSmsStateMachine();
  processIncomingSerial();
}
