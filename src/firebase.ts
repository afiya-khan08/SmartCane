// Import the functions you need from the SDKs you need

import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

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

export const auth = getAuth(app);
export const db = getFirestore(app);
export const realtimeDb = getDatabase(app);

const analytics = getAnalytics(app);
