// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBabMZ8TagFFpqfJ8X9mxty2E9utICG42A",
  authDomain: "m-chatapp-d0470.firebaseapp.com",
  projectId: "m-chatapp-d0470",
  storageBucket: "m-chatapp-d0470.firebasestorage.app",
  messagingSenderId: "1045388383961",
  appId: "1:1045388383961:web:4cfd895074b574b8dd90c8",
  measurementId: "G-0Y52PNV10W",
  databaseURL: "https://m-chatapp-d0470-default-rtdb.firebaseio.com",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export {app}
