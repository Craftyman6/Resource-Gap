// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDVQHf6zedytk5fLZ_0VlUj6TxldiPAJnw",
  authDomain: "resource-gap.firebaseapp.com",
  projectId: "resource-gap",
  storageBucket: "resource-gap.firebasestorage.app",
  messagingSenderId: "502093032322",
  appId: "1:502093032322:web:f2a1d17c1c094786503d9b"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Init services
export const auth = getAuth(app);
export const db = getFirestore(app);