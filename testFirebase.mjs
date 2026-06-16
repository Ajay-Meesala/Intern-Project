import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC5dESVjI1EdYXaLHWXZnkELrU465j0Wr8",
  authDomain: "driver-trip-manager.firebaseapp.com",
  projectId: "driver-trip-manager",
  storageBucket: "driver-trip-manager.firebasestorage.app",
  messagingSenderId: "582303808827",
  appId: "1:582303808827:web:9093fe917f5b5240598b1e",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function test() {
  try {
    console.log("Testing connection...");
    const snap = await getDocs(collection(db, 'test_collection'));
    console.log("Read success, docs count:", snap.size);
    
    console.log("Testing write...");
    await addDoc(collection(db, 'test_collection'), { test: true });
    console.log("Write success!");
    process.exit(0);
  } catch (err) {
    console.error("Firebase Error:");
    console.error(err);
    process.exit(1);
  }
}

test();
