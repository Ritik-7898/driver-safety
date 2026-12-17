/*
 * DriverSafe_OS_ESP32_USB_WIFI_FINAL.ino
 * ESP32 DevKit V1 / ESP-WROOM-32 Dual-Transport Safety Firmware
 * Transports:
 *   1. USB Serial @ 115200 baud (Newline-delimited JSON telemetry + commands)
 *   2. Wi-Fi SoftAP ("DriverSafe-ESP32" / "DriveSafe123", IP 192.168.4.1)
 *      - GET  http://192.168.4.1/api/telemetry
 *      - POST http://192.168.4.1/api/command
 */

#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <Preferences.h>

// --- ESP32 DEVKIT V1 PIN MAP ---
#define PIN_EYE_BLINK     34  // ADC1
#define PIN_MQ3_ALCOHOL   35  // ADC1
#define PIN_MQ135_GAS     32  // ADC1
#define PIN_IR_SENSOR     27  // Digital In (Active-LOW)
#define PIN_SW420_VIB     26  // Digital In (Active-HIGH)
#define PIN_BUZZER        25  // Digital Out

// L298N Single Channel (2 paired motors per channel)
#define PIN_MOTOR_IN3     18
#define PIN_MOTOR_IN4     19
#define PIN_MOTOR_ENB     23  // LEDC PWM

// SIM800L Hardware UART2
#define PIN_SIM_RX2       16
#define PIN_SIM_TX2       17

// HC-SR04 Ultrasonic
#define PIN_US_TRIG       13
#define PIN_US_ECHO       14

// I2C 16x2 LCD
#define PIN_I2C_SDA       21
#define PIN_I2C_SCL       22

// Wi-Fi SoftAP Credentials
const char* AP_SSID = "DriverSafe-ESP32";
const char* AP_PASS = "DriveSafe123";

WebServer server(80);
HardwareSerial sim800(2);
LiquidCrystal_I2C lcd(0x27, 16, 2);
Preferences prefs;

// Calibrated Thresholds (12-bit ADC: 0-4095)
int eyeThreshold   = 1200;
int mq3Threshold   = 1800;
int mq135Threshold = 2000;

// Motor & Mode State (Starts STOPPED at boot for safety)
String motorMode      = "AUTO";     // "AUTO" | "MANUAL"
String motorStatus    = "STOPPED";  // "RUNNING" | "STOPPED"
int requestedSpeed    = 0;          // 0-255
int actualSpeed       = 0;          // 0-255
bool manualStopped    = false;
bool safetyOverride   = false;
String safetyReason   = "NONE";

// Latest Sensor Readings
int eyeRaw            = 0;
String eyeStatus      = "OPEN";
unsigned long eyeClosedStartMs = 0;
unsigned long eyeClosureMs     = 0;

int irRaw             = 1;
String irStatus       = "CLEAR";
int mq3Raw            = 0;
String mq3Status      = "NORMAL";
int mq135Raw          = 0;
String mq135Status    = "NORMAL";
int vibRaw            = 0;
String vibStatus      = "STABLE";
float usDistanceCm    = -1.0f;
String usStatus       = "NO_ECHO";

String alertCode      = "NORMAL";
String alertMessage   = "All safety sensors nominal.";

unsigned long lastTelemetryMs = 0;
String serialRxBuffer = "";

float readUltrasonicCm() {
  digitalWrite(PIN_US_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PIN_US_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_US_TRIG, LOW);
  long duration = pulseIn(PIN_US_ECHO, HIGH, 30000UL);
  if (duration <= 0) return -1.0f;
  float cm = (duration * 0.0343f) / 2.0f;
  if (cm <= 0.0f || cm > 450.0f) return -1.0f;
  return cm;
}

void applyMotorOutput(int speedVal) {
  int clamped = constrain(speedVal, 0, 255);
  actualSpeed = clamped;
  if (clamped > 0) {
    digitalWrite(PIN_MOTOR_IN3, HIGH);
    digitalWrite(PIN_MOTOR_IN4, LOW);
    ledcWrite(0, clamped);
    motorStatus = "RUNNING";
  } else {
    digitalWrite(PIN_MOTOR_IN3, LOW);
    digitalWrite(PIN_MOTOR_IN4, LOW);
    ledcWrite(0, 0);
    motorStatus = "STOPPED";
  }
}

void evaluateSensorsAndSafety() {
  unsigned long now = millis();
  eyeRaw   = analogRead(PIN_EYE_BLINK);
  mq3Raw   = analogRead(PIN_MQ3_ALCOHOL);
  mq135Raw = analogRead(PIN_MQ135_GAS);
  irRaw    = digitalRead(PIN_IR_SENSOR);
  vibRaw   = digitalRead(PIN_SW420_VIB);
  usDistanceCm = readUltrasonicCm();

  bool eyeClosedNow = (eyeRaw < eyeThreshold);
  eyeStatus = eyeClosedNow ? "CLOSED" : "OPEN";
  if (eyeClosedNow) {
    if (eyeClosedStartMs == 0) eyeClosedStartMs = now;
    eyeClosureMs = now - eyeClosedStartMs;
  } else {
    eyeClosedStartMs = 0;
    eyeClosureMs = 0;
  }

  irStatus    = (irRaw == LOW) ? "OBSTACLE" : "CLEAR";
  mq3Status   = (mq3Raw >= mq3Threshold) ? "ACTIVE" : "NORMAL";
  mq135Status = (mq135Raw >= mq135Threshold) ? "ACTIVE" : "NORMAL";
  vibStatus   = (vibRaw == HIGH) ? "IMPACT" : "STABLE";

  if (usDistanceCm < 0.0f) {
    usStatus = "NO_ECHO";
  } else if (usDistanceCm <= 30.0f) {
    usStatus = "CRITICAL";
  } else if (usDistanceCm <= 60.0f) {
    usStatus = "WARNING";
  } else {
    usStatus = "SAFE";
  }

  // Safety Hierarchy Override
  safetyOverride = false;
  safetyReason   = "NONE";
  int targetSpeed = requestedSpeed;

  if (vibStatus == "IMPACT") {
    alertCode = "ACCIDENT";
    alertMessage = "Impact vibration detected. Motor stopped.";
    safetyOverride = true;
    safetyReason = "ACCIDENT";
    targetSpeed = 0;
  } else if (irStatus == "OBSTACLE") {
    alertCode = "IR_OBSTACLE";
    alertMessage = "Immediate IR obstacle detected. Motor stopped.";
    safetyOverride = true;
    safetyReason = "IR_OBSTACLE";
    targetSpeed = 0;
  } else if (usStatus == "CRITICAL") {
    alertCode = "ULTRASONIC_OBSTACLE";
    alertMessage = "Critical ultrasonic obstacle within 30 cm. Motor stopped.";
    safetyOverride = true;
    safetyReason = "ULTRASONIC_OBSTACLE";
    targetSpeed = 0;
  } else if (eyeStatus == "CLOSED" && eyeClosureMs >= 2000UL) {
    alertCode = "EYE_CLOSED";
    alertMessage = "Prolonged driver eye closure detected. Motor stopped.";
    safetyOverride = true;
    safetyReason = "EYE_CLOSED";
    targetSpeed = 0;
  } else if (mq3Status == "ACTIVE") {
    alertCode = "ALCOHOL";
    alertMessage = "Alcohol vapor detected above threshold.";
    safetyOverride = true;
    safetyReason = "ALCOHOL";
    targetSpeed = 0;
  } else if (mq135Status == "ACTIVE") {
    alertCode = "GAS";
    alertMessage = "Hazardous gas/smoke detected above threshold.";
    if (targetSpeed > 80) {
      safetyOverride = true;
      safetyReason = "GAS";
      targetSpeed = 80;
    }
  } else if (usStatus == "WARNING") {
    alertCode = "ULTRASONIC_OBSTACLE";
    alertMessage = "Ultrasonic obstacle warning (31-60 cm). Speed limited.";
    if (targetSpeed > 90) {
      safetyOverride = true;
      safetyReason = "ULTRASONIC_OBSTACLE";
      targetSpeed = 90;
    }
  } else if (manualStopped) {
    alertCode = "MANUAL_STOP";
    alertMessage = "Motor stopped by operator command.";
    targetSpeed = 0;
  } else {
    alertCode = "NORMAL";
    alertMessage = "All safety sensors nominal.";
  }

  digitalWrite(PIN_BUZZER, (alertCode != "NORMAL" && alertCode != "MANUAL_STOP") ? HIGH : LOW);
  applyMotorOutput(targetSpeed);
}

String buildTelemetryJson() {
  String json = "{";
  json += "\"controller_type\":\"ESP32_DEVKIT_V1\",";
  json += "\"adc_max\":4095,";
  json += "\"eye_raw\":" + String(eyeRaw) + ",";
  json += "\"eye_status\":\"" + eyeStatus + "\",";
  json += "\"eye_closure_ms\":" + String(eyeClosureMs) + ",";
  json += "\"ir_raw\":" + String(irRaw) + ",";
  json += "\"ir_status\":\"" + irStatus + "\",";
  json += "\"mq3_raw\":" + String(mq3Raw) + ",";
  json += "\"mq3_status\":\"" + mq3Status + "\",";
  json += "\"mq135_raw\":" + String(mq135Raw) + ",";
  json += "\"mq135_status\":\"" + mq135Status + "\",";
  json += "\"vibration_raw\":" + String(vibRaw) + ",";
  json += "\"vibration_status\":\"" + vibStatus + "\",";
  json += "\"ultrasonic_distance\":" + (usDistanceCm < 0.0f ? String("null") : String(usDistanceCm, 1)) + ",";
  json += "\"ultrasonic_status\":\"" + usStatus + "\",";
  json += "\"ultrasonic_obstacle\":" + String((usStatus == "CRITICAL" || usStatus == "WARNING") ? "true" : "false") + ",";
  json += "\"motor_status\":\"" + motorStatus + "\",";
  json += "\"motor_speed\":" + String(actualSpeed) + ",";
  json += "\"requested_speed\":" + String(requestedSpeed) + ",";
  json += "\"motor_mode\":\"" + motorMode + "\",";
  json += "\"safety_override\":" + String(safetyOverride ? "true" : "false") + ",";
  json += "\"safety_override_reason\":\"" + safetyReason + "\",";
  json += "\"alert_code\":\"" + alertCode + "\",";
  json += "\"alert_message\":\"" + alertMessage + "\",";
  json += "\"eye_threshold\":" + String(eyeThreshold) + ",";
  json += "\"mq3_threshold\":" + String(mq3Threshold) + ",";
  json += "\"mq135_threshold\":" + String(mq135Threshold) + ",";
  json += "\"wifi\":{\"connected\":true,\"ssid\":\"" + String(AP_SSID) + "\",\"ip\":\"192.168.4.1\",\"mode\":\"AP\"}";
  json += "}";
  return json;
}

int extractJsonInt(const String& body, const char* key, int fallback) {
  String pattern = "\"" + String(key) + "\"";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  int colon = body.indexOf(':', idx + pattern.length());
  if (colon < 0) return fallback;
  int end = colon + 1;
  while (end < (int)body.length() && (body[end] == ' ' || body[end] == '\t')) end++;
  String num = "";
  while (end < (int)body.length() && (isDigit(body[end]) || body[end] == '-')) {
    num += body[end++];
  }
  return num.length() > 0 ? num.toInt() : fallback;
}

String handleCommandPayload(const String& rawCmd) {
  String cmd = rawCmd;
  cmd.trim();
  if (cmd.indexOf("\"STOP\"") >= 0 || cmd.equalsIgnoreCase("STOP")) {
    manualStopped = true;
    requestedSpeed = 0;
    return "{\"status\":\"ok\",\"command\":\"STOP\",\"motor_status\":\"STOPPED\"}";
  }
  if (cmd.indexOf("\"FORWARD\"") >= 0 || cmd.startsWith("FORWARD")) {
    int spd = extractJsonInt(cmd, "speed", 150);
    requestedSpeed = constrain(spd, 0, 255);
    manualStopped = (requestedSpeed == 0);
    return "{\"status\":\"ok\",\"command\":\"FORWARD\",\"requested_speed\":" + String(requestedSpeed) + "}";
  }
  if (cmd.indexOf("\"MODE_AUTO\"") >= 0 || cmd.equalsIgnoreCase("MODE_AUTO")) {
    motorMode = "AUTO";
    return "{\"status\":\"ok\",\"command\":\"MODE_AUTO\",\"motor_mode\":\"AUTO\"}";
  }
  if (cmd.indexOf("\"MODE_MANUAL\"") >= 0 || cmd.equalsIgnoreCase("MODE_MANUAL")) {
    motorMode = "MANUAL";
    return "{\"status\":\"ok\",\"command\":\"MODE_MANUAL\",\"motor_mode\":\"MANUAL\"}";
  }
  if (cmd.indexOf("\"SET_THRESHOLDS\"") >= 0) {
    eyeThreshold   = constrain(extractJsonInt(cmd, "eye_threshold", eyeThreshold), 50, 4050);
    mq3Threshold   = constrain(extractJsonInt(cmd, "mq3_threshold", mq3Threshold), 100, 4050);
    mq135Threshold = constrain(extractJsonInt(cmd, "mq135_threshold", mq135Threshold), 100, 4050);
    prefs.begin("driversafe", false);
    prefs.putInt("eye_th", eyeThreshold);
    prefs.putInt("mq3_th", mq3Threshold);
    prefs.putInt("mq135_th", mq135Threshold);
    prefs.end();
    return "{\"status\":\"ok\",\"command\":\"SET_THRESHOLDS\",\"eye_threshold\":" + String(eyeThreshold) +
           ",\"mq3_threshold\":" + String(mq3Threshold) + ",\"mq135_threshold\":" + String(mq135Threshold) + "}";
  }
  return "{\"status\":\"error\",\"message\":\"Unsupported command\"}";
}

void sendCorsHeaders() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type");
}

void setup() {
  Serial.begin(115200);
  sim800.begin(9600, SERIAL_8N1, PIN_SIM_RX2, PIN_SIM_TX2);

  pinMode(PIN_IR_SENSOR, INPUT);
  pinMode(PIN_SW420_VIB, INPUT);
  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_MOTOR_IN3, OUTPUT);
  pinMode(PIN_MOTOR_IN4, OUTPUT);
  pinMode(PIN_US_TRIG, OUTPUT);
  pinMode(PIN_US_ECHO, INPUT);

  ledcSetup(0, 5000, 8);
  ledcAttachPin(PIN_MOTOR_ENB, 0);
  applyMotorOutput(0); // Motor starts STOPPED at boot

  prefs.begin("driversafe", true);
  eyeThreshold   = prefs.getInt("eye_th", 1200);
  mq3Threshold   = prefs.getInt("mq3_th", 1800);
  mq135Threshold = prefs.getInt("mq135_th", 2000);
  prefs.end();

  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("DriverSafe ESP32");
  lcd.setCursor(0, 1);
  lcd.print("Motor: STOPPED  ");

  WiFi.mode(WIFI_AP);
  WiFi.softAP(AP_SSID, AP_PASS);

  server.on("/api/telemetry", HTTP_OPTIONS, []() { sendCorsHeaders(); server.send(204); });
  server.on("/api/telemetry", HTTP_GET, []() {
    sendCorsHeaders();
    server.send(200, "application/json", buildTelemetryJson());
  });
  server.on("/api/command", HTTP_OPTIONS, []() { sendCorsHeaders(); server.send(204); });
  server.on("/api/command", HTTP_POST, []() {
    sendCorsHeaders();
    String body = server.arg("plain");
    String resp = handleCommandPayload(body);
    evaluateSensorsAndSafety();
    server.send(200, "application/json", resp);
  });
  server.begin();
}

void loop() {
  server.handleClient();

  while (Serial.available() > 0) {
    char c = (char)Serial.read();
    if (c == '\n') {
      if (serialRxBuffer.length() > 0) {
        String resp = handleCommandPayload(serialRxBuffer);
        serialRxBuffer = "";
        evaluateSensorsAndSafety();
        Serial.println(resp);
      }
    } else if (c != '\r') {
      serialRxBuffer += c;
    }
  }

  unsigned long now = millis();
  if (now - lastTelemetryMs >= 250UL) {
    lastTelemetryMs = now;
    evaluateSensorsAndSafety();
    Serial.println(buildTelemetryJson());
  }
}
