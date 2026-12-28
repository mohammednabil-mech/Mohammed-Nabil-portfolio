// Automatic Door - Arduino UNO, HC-SR04, servo, buzzer, 16x2 I2C LCD
#include <Wire.h>
#include <Servo.h>
#include <LiquidCrystal_I2C.h>   // Library Manager: "LiquidCrystal I2C" by Frank de Brabander

// ---- Settings ----
const byte TRIG_PIN = 11, ECHO_PIN = 12, SERVO_PIN = 13, BUZZER_PIN = 8;
const byte CLOSED_ANGLE = 0, OPEN_ANGLE = 90;
const int OPEN_DISTANCE_CM = 50;
const unsigned long HOLD_OPEN_MS = 3000;

LiquidCrystal_I2C lcd27(0x27, 16, 2), lcd3F(0x3F, 16, 2);
LiquidCrystal_I2C *lcd = &lcd27;
Servo door;
int angle = CLOSED_ANGLE;

void show(const __FlashStringHelper *line1, const __FlashStringHelper *line2) {
  lcd->clear();
  lcd->print(line1);
  lcd->setCursor(0, 1);
  lcd->print(line2);
}

// Distance in cm, or -1 if there is no echo
int readDistance() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000UL);
  return us ? int(us / 58) : -1;
}

// Two readings in a row, to ignore false echoes
bool personDetected() {
  for (byte i = 0; i < 2; i++) {
    int cm = readDistance();
    if (cm < 0 || cm > OPEN_DISTANCE_CM) return false;
    delay(30);
  }
  return true;
}

void moveDoor(int target) {
  while (angle != target) {
    angle += (target > angle) ? 1 : -1;
    door.write(angle);
    delay(12);
  }
}

void beep() {
  digitalWrite(BUZZER_PIN, HIGH);
  delay(150);
  digitalWrite(BUZZER_PIN, LOW);
}

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  door.write(CLOSED_ANGLE);
  door.attach(SERVO_PIN);

  Wire.begin();                      // find the LCD address automatically
  Wire.beginTransmission(0x27);
  if (Wire.endTransmission() != 0) lcd = &lcd3F;
  lcd->init();
  lcd->backlight();
  show(F("System Ready"), F(""));
  delay(1500);
  show(F("Door Closed"), F(""));
}

void loop() {
  Serial.println(readDistance());
  delay(30);
  if (!personDetected()) { delay(100); return; }

  beep();
  show(F("Welcome!"), F("Opening Door..."));
  moveDoor(OPEN_ANGLE);
  show(F("Door Open"), F(""));

  unsigned long lastSeen = millis();
  while (millis() - lastSeen < HOLD_OPEN_MS) {   // never closes while someone is there
    if (personDetected()) lastSeen = millis();
    delay(60);
  }

  show(F("Closing Door..."), F(""));
  moveDoor(CLOSED_ANGLE);
  show(F("Door Closed"), F(""));
  delay(500);
}
