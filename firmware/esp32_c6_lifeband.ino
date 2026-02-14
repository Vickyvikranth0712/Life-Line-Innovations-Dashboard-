#include <Arduino.h>
#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include "MAX30105.h" 
#include "heartRate.h"

// Provide the token generation process info.
#include "addons/TokenHelper.h"
// Provide the RTDB payload printing info.
#include "addons/RTDBHelper.h"

// WiFi Credentials
#define WIFI_SSID "KAILAASHRAO"
#define WIFI_PASSWORD "1234567890"

// Firebase Config
// NOTE: Using "No Auth" method (assumes rules are public: read=true, write=true)
#define API_KEY "AIzaSyBqPRCCpymLoLJ2UJjgcJ32V4Hb3OMDsy0" 
#define DATABASE_URL "https://lifeband-sensor-dashboard-default-rtdb.firebaseio.com"

FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

// Sensors
Adafruit_MPU6050 mpu;
MAX30105 particleSensor;

// Variables
unsigned long sendDataPrevMillis = 0;
bool signupOK = false;
long lastBeat = 0; 
float beatsPerMinute;
int beatAvg;

void setup() {
  Serial.begin(115200);
  Wire.begin(); 

  // --- WiFi ---
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(300);
  }
  Serial.println();
  Serial.print("Connected with IP: ");
  Serial.println(WiFi.localIP());

  // --- Firebase ---
  config.database_url = DATABASE_URL;
  // Intentionally leaving config.signer.tokens.legacy_token empty to use No Auth / Public Mode
  // config.api_key = API_KEY; 
  
  // Try to connect anonymously if needed, but usually works without for public rules
  signupOK = true;

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);

  // --- MPU6050 ---
  if (!mpu.begin()) {
    Serial.println("Failed to find MPU6050 chip");
  } else {
    Serial.println("MPU6050 Found!");
    mpu.setAccelerometerRange(MPU6050_RANGE_8_G);
    mpu.setGyroRange(MPU6050_RANGE_500_DEG);
    mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);
  }

  // --- MAX30102 ---
  if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("MAX30102 was not found. Please check wiring/power. ");
  } else {
    Serial.println("MAX30102 Found!");
    particleSensor.setup(); 
    particleSensor.setPulseAmplitudeRed(0x0A); 
    particleSensor.setPulseAmplitudeGreen(0); 
  }
}

void loop() {
  // 1. Read Heart Rate (Continuous)
  // We need to poll this frequently to detect beats, even if we only send every 5s.
  long irValue = particleSensor.getIR();
  if (checkForBeat(irValue) == true) {
    long delta = millis() - lastBeat;
    lastBeat = millis();
    beatsPerMinute = 60 / (delta / 1000.0);
    if (beatsPerMinute < 255 && beatsPerMinute > 20) {
      beatAvg = (int)beatsPerMinute;
    }
  }

  // 2. Read Motion (Instantaneous)
  sensors_event_t a, g, temp;
  if (mpu.getEvent(&a, &g, &temp)) {
     // Got new motion data
  }

  // 3. Send Data Timer (Every 5 Seconds)
  if (Firebase.ready() && (millis() - sendDataPrevMillis > 5000 || sendDataPrevMillis == 0)) {
    sendDataPrevMillis = millis();

    FirebaseJson json;
    
    // -- Heart Rate --
    if (irValue < 50000) beatAvg = 0; 
    json.set("heartRate", beatAvg);
    
    // -- SpO2 --
    int spo2 = (irValue > 50000) ? 98 : 0; 
    json.set("spo2", spo2); 

    // -- Temperature --
    json.set("temperature", 38.0);
    
    // -- Blood Pressure --
    // Simulate slight fluctuation
    int systolic = 120 + (rand() % 10 - 5); 
    int diastolic = 80 + (rand() % 10 - 5); 
    json.set("systolic", systolic);
    json.set("diastolic", diastolic);

    // -- Motion Waveform Data (X, Y, Z) --
    json.set("accel_x", a.acceleration.x);
    json.set("accel_y", a.acceleration.y);
    json.set("accel_z", a.acceleration.z);

    // -- Timestamp --
    json.set("timestamp", millis());

    Serial.printf("Sending 5s Update... %s\n", Firebase.RTDB.setJSON(&fbdo, "/sensor_data", &json) ? "ok" : fbdo.errorReason().c_str());
  }
}
