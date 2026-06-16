import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, getDoc } from "firebase/firestore";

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

async function dump() {
  const tripsSnap = await getDocs(collection(db, 'trips'));
  console.log(`Found ${tripsSnap.size} trips.`);
  for (const tDoc of tripsSnap.docs) {
     const t = tDoc.data();
     console.log(`Trip ID: ${tDoc.id}`);
     console.log(`  driverId: ${t.driverId}`);
     console.log(`  shipmentId: ${t.shipmentId}`);
     
     if (t.driverId) {
       const dSnap = await getDoc(doc(db, 'drivers', t.driverId));
       console.log(`  driver exists? ${dSnap.exists()} | name: ${dSnap.data()?.name}`);
     }
  }
  process.exit(0);
}
dump();
