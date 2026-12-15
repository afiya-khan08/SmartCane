
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

const { initializeApp } = require('firebase/app');
const { getDatabase, ref, update } = require('firebase/database');

// Replace these values with your Firebase web app configuration.
const firebaseConfig = {
  apiKey: "AIzaSyA9wvJiU2ZBXgOjQ_Y16mIhSDqSRJmXAuU",
  authDomain: "smartcane-e20.firebaseapp.com",
  databaseURL: "https://smartcane-e20-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "smartcane-e20",
  storageBucket: "smartcane-e20.firebasestorage.app",
  messagingSenderId: "159912181529",
  appId: "1:159912181529:web:8a2b7880fbe5ed34054f88",
  measurementId: "G-TH67LCE7SY"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const port = new SerialPort({
  path: '/dev/cu.usbmodem1301',
  baudRate: 9600
});

const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

parser.on('data', async (line) => {
  const soil = line.match(/Soil Moisture:\s*(\d+)/);
  const temperature = line.match(/Temperature:\s*([\d.]+)/);
  const humidity = line.match(/Air Humidity:\s*([\d.]+)/);
  const irrigation = line.includes('Irrigation requested');

  const data = {};

  if (soil) data.soilMoisture = Number(soil[1]);
  if (temperature) data.temperature = Number(temperature[1]);
  if (humidity) data.humidity = Number(humidity[1]);

  if (soil || temperature || humidity) {
    data.pumpRequested = irrigation;
    data.lastUpdated = Date.now();

    try {
      await update(ref(db, 'smartcane'), data);
      console.log('Firebase updated:', data);
    } catch (error) {
      console.error('Firebase error:', error.message);
    }
  }
});

port.on('error', (error) => {
  console.error('Serial port error:', error.message);
});

console.log('SmartCane bridge started.');
