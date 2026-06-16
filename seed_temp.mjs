import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc, addDoc, serverTimestamp } from "firebase/firestore";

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

const HYD = { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 };

const getRandomRawCoord = (centerLat, centerLng, maxOffset = 0.1) => {
  const lat = centerLat + (Math.random() - 0.5) * maxOffset;
  const lng = centerLng + (Math.random() - 0.5) * maxOffset;
  return { lat, lng };
};

async function seedHyd() {
  console.log("Clearing existing data...");
  const collectionsToClear = ['drivers', 'vehicles', 'shipments', 'trips'];
  for (const colName of collectionsToClear) {
    const snap = await getDocs(collection(db, colName));
    for (const d of snap.docs) {
      await deleteDoc(doc(db, colName, d.id));
    }
  }

  const addAuditedDoc = async (colName, data) => {
    return await addDoc(collection(db, colName), {
      ...data,
      createdAt: serverTimestamp(),
      createdBy: 'system'
    });
  };

  console.log("Seeding drivers...");
  const driverNames = ['Aarav Patel', 'Diya Reddy', 'Rohan Sharma', 'Ananya Singh', 'Vikram Kumar'];
  for (let i=0; i<5; i++) {
    const coord = getRandomRawCoord(HYD.lat, HYD.lng);
    // Note: using raw objects for coordinates instead of GeoPoint to avoid importing GeoPoint here, 
    // but GeoPoint is needed for standard maps? No, GeoPoint is just an object {latitude, longitude} or we can use custom
    // Wait, in our code we just used new GeoPoint. We can import it.
  }
}
// Actually, it's easier to just tell the user to click the button.
