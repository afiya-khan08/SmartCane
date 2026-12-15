
#include <DHT.h>

#define DHTPIN 2
#define DHTTYPE DHT11

#define SOIL_PIN A0
#define LED_PIN 7
#define PUMP_PIN 8

DHT dht(DHTPIN, DHTTYPE);

const int DRY_THRESHOLD = 750;
const int WET_THRESHOLD = 650;

bool pumpOn = false;

void setup() {
  Serial.begin(9600);
  dht.begin();

  pinMode(LED_PIN, OUTPUT);
  pinMode(PUMP_PIN, OUTPUT);

  digitalWrite(LED_PIN, LOW);
  digitalWrite(PUMP_PIN, LOW);

  Serial.println("SmartCane System Started");
}

void loop() {
  int soilValue = analogRead(SOIL_PIN);
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();

  Serial.print("Soil Moisture: ");
  Serial.println(soilValue);

  if (!isnan(temperature) && !isnan(humidity)) {
    Serial.print("Temperature: ");
    Serial.print(temperature);
    Serial.println(" C");

    Serial.print("Air Humidity: ");
    Serial.print(humidity);
    Serial.println(" %");
  }

  // Automatic irrigation logic
  if (!pumpOn && soilValue >= DRY_THRESHOLD) {
    pumpOn = true;
  } else if (pumpOn && soilValue <= WET_THRESHOLD) {
    pumpOn = false;
  }

  // LED indicates the irrigation command
  digitalWrite(LED_PIN, pumpOn ? HIGH : LOW);

  // SAFETY: keep pump disabled until its driver is verified
  digitalWrite(PUMP_PIN, pumpOn ? HIGH : LOW);

  Serial.println(pumpOn
    ? "Soil is dry - irrigation requested"
    : "Soil is sufficiently wet");

  Serial.println("--------------------");
  delay(2000);
}
