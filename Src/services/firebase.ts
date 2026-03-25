import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyB3IDBVPzVStDKB3NQ08M9s-WpEb8PsuRc",

  authDomain: "rideout-dd914.firebaseapp.com",

  projectId: "rideout-dd914",

  storageBucket: "rideout-dd914.firebasestorage.app",

  messagingSenderId: "877529106317",

  appId: "1:877529106317:web:5670e40bcf1694f31f9fc4",

  measurementId: "G-83QP61ZNL8",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const firestore = getFirestore(app);
export const storage = getStorage(app);
