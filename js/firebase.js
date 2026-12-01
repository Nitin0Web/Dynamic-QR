
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import {
  getAuth
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAmCreweNtjcWasEfUZNTS12ujef61RntE",
  authDomain: "qr-flow-167ac.firebaseapp.com",
  projectId: "qr-flow-167ac",
  storageBucket: "qr-flow-167ac.firebasestorage.app",
  messagingSenderId: "679290540742",
  appId: "1:679290540742:web:3c4335c28bf0fe19117dc7",
  measurementId: "G-W74MJE7F1Q"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
