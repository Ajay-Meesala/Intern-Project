import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, updateDoc, doc, getDocs, onSnapshot, query, where, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Helper function to automatically add auditing fields
export const addAuditedDoc = async (colName, data) => {
  const colRef = collection(db, colName);
  const payload = {
    ...data,
    owner: "System",
    source: "Web Application",
    timestamp: serverTimestamp()
  };
  return await addDoc(colRef, payload);
};

// Helper function to automatically update auditing fields
export const updateAuditedDoc = async (colName, id, data) => {
  const docRef = doc(db, colName, id);
  const payload = {
    ...data,
    lastUpdatedBy: "System",
    lastUpdatedAt: serverTimestamp()
  };
  return await updateDoc(docRef, payload);
};
