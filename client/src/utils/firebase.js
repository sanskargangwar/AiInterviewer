import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
 apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "aiinterview-bce48.firebaseapp.com",
  projectId: "aiinterview-bce48",
  storageBucket: "aiinterview-bce48.firebasestorage.app",
  messagingSenderId: "495415077408",
  appId: "1:495415077408:web:ba991e53dd7b6ee1b0aa45",
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export { auth, provider };