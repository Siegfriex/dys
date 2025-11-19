import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getFunctions } from "firebase/functions";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

let app;
let auth;
let db;
let storage;
let functions;

try {
  if (!firebaseConfig.apiKey) {
    console.warn("Firebase config is missing. Check your .env file.");
  } else {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    // Firestore: 데이터베이스 이름 'dysproto', 리전 asia-northeast3
    db = getFirestore(app, "dysproto");
    // Storage: 버킷 gs://dysproto.firebasestorage.app, 리전 us-east-1
    storage = getStorage(app, "gs://dysproto.firebasestorage.app");
    // Functions: 리전 asia-northeast3
    functions = getFunctions(app, "asia-northeast3");
  }
} catch (error) {
  console.error("Firebase initialization error:", error);
}

export { auth, db, storage, functions };
