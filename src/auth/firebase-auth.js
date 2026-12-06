// Firebase Auth (AUTH_MODE=firebase). Recovered from assets/firebase.72574400.js (Firebase JS SDK 10.13.1).
// The web config below is public client configuration that ships in every build.
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCd8YUAk8d9R6zZZSCftdUdETNiMtjDZSw",
  authDomain: "bitmap-ca1de.firebaseapp.com",
  projectId: "bitmap-ca1de",
  storageBucket: "bitmap-ca1de.appspot.com",
  messagingSenderId: "6963910574",
  appId: "1:6963910574:web:67480aaede614ad2109a3f",
  measurementId: "G-V22YJM88R8",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
// Firestore is initialised in the deployed build but no component reads from it.
const db = getFirestore(app);

// Components import these through src/firebase.js (see quasar.config.js alias "#auth").
export { app, auth, provider, db, signInWithPopup, onAuthStateChanged };
