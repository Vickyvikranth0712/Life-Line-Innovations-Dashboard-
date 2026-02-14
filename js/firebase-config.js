// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBqPRCCpymLoLJ2UJjgcJ32V4Hb3OMDsy0",
  authDomain: "lifeband-sensor-dashboard.firebaseapp.com",
  databaseURL: "https://lifeband-sensor-dashboard-default-rtdb.firebaseio.com",
  projectId: "lifeband-sensor-dashboard",
  storageBucket: "lifeband-sensor-dashboard.firebasestorage.app",
  messagingSenderId: "1067911076222",
  appId: "1:1067911076222:web:5c2e086169349d3f3a7b2f",
  measurementId: "G-X6NFCYYR3R"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

export { app, database };
