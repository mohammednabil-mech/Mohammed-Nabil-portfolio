// Smart Trash Bin - Arduino UNO, HC-SR04 ultrasonic sensor, servo lid
#include <Servo.h>

// ---- Settings: match the pins to your wiring ----
const byte TRIG_PIN = 10, ECHO_PIN = 11, SERVO_PIN = 9;
const byte OPEN_ANGLE = 0, CLOSED_ANGLE = 120;
const int OPEN_DISTANCE_CM = 10;
const unsigned long HOLD_OPEN_MS = 2000;

Servo lid;
int angle = CLOSED_ANGLE;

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
bool handDetected() {
  for (byte i = 0; i < 2; i++) {
    int cm = readDistance();
    if (cm < 0 || cm > OPEN_DISTANCE_CM) return false;
    delay(30);
  }
  return true;
}

void moveLid(int target) {
  while (angle != target) {
    angle += (target > angle) ? 1 : -1;
    lid.write(angle);
    delay(8);
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  lid.write(CLOSED_ANGLE);   // set before attach to avoid a jump
  lid.attach(SERVO_PIN);
}

void loop() {
  Serial.println(readDistance());   // open Serial Monitor to check the sensor
  delay(30);
  if (!handDetected()) { delay(100); return; }

  moveLid(OPEN_ANGLE);
  unsigned long lastSeen = millis();
  while (millis() - lastSeen < HOLD_OPEN_MS) {   // stays open while the hand is there
    if (handDetected()) lastSeen = millis();
    delay(60);
  }
  moveLid(CLOSED_ANGLE);
  delay(500);
}
