// Copy this file to config.js and fill with your Firebase project config.
// Firebase Console → Project settings → Your apps → SDK setup and configuration.
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB7xJ1VEnEEmg29lQgTeKcWlkzuIGG89qs",
  authDomain: "belajarweb-id.firebaseapp.com",
  projectId: "belajarweb-id",
  storageBucket: "belajarweb-id.firebasestorage.app",
  messagingSenderId: "569247147724",
  appId: "1:569247147724:web:fc1ed8ca22287ce2a88469"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Path to Firestore document that stores the latest sensor reading
// You can change deviceId to select another device/doc
export const sensorDocPath = "sensors";

