import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const catalogPath = path.resolve(__dirname, '../data/questions-catalog-v2.json');

const firebaseConfig = {
  apiKey: "AIzaSyAFnoGWgmLx40bUW7eLcySj0n0De5HhJYw",
  authDomain: "prepzen-e7649.firebaseapp.com",
  projectId: "prepzen-e7649",
  storageBucket: "prepzen-e7649.firebasestorage.app",
  messagingSenderId: "870138842876",
  appId: "1:870138842876:web:96c991596887a7bd865179"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const email = process.env.PZ_EMAIL;
const password = process.env.PZ_PASSWORD;
if (email && password) {
  await signInWithEmailAndPassword(auth, email, password);
}

const { questions } = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
for (const q of questions) {
  await setDoc(doc(db, 'questions', q.id), q, { merge: true });
}
console.log(`Seeded ${questions.length} questions (NeetCode 150 + System Design diagrams).`);
process.exit(0);
