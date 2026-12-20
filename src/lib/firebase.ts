import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAFnoGWgmLx40bUW7eLcySj0n0De5HhJYw",
  authDomain: "prepzen-e7649.firebaseapp.com",
  projectId: "prepzen-e7649",
  storageBucket: "prepzen-e7649.firebasestorage.app",
  messagingSenderId: "870138842876",
  appId: "1:870138842876:web:96c991596887a7bd865179"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
