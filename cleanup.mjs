import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc } from "firebase/firestore";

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

async function clean() {
  const tripsSnap = await getDocs(collection(db, 'trips'));
  console.log(`Deleting ${tripsSnap.size} orphaned trips...`);
  for (const tDoc of tripsSnap.docs) {
     await deleteDoc(doc(db, 'trips', tDoc.id));
     console.log(`Deleted ${tDoc.id}`);
  }
  console.log("Cleanup complete!");
  process.exit(0);
}
clean();
