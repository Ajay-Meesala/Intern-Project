import { addAuditedDoc, db } from '../services/firebase';
import { GeoPoint, collection, getDocs, deleteDoc, doc } from 'firebase/firestore';

export const regions = {
  HYD: { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
  LA: { name: 'Los Angeles', lat: 34.0522, lng: -118.2437 },
  NY: { name: 'New York', lat: 40.7128, lng: -74.0060 },
  CHI: { name: 'Chicago', lat: 41.8781, lng: -87.6298 }
};

const getRandomCoord = (centerLat, centerLng, maxOffset = 0.1) => {
  const lat = centerLat + (Math.random() - 0.5) * maxOffset;
  const lng = centerLng + (Math.random() - 0.5) * maxOffset;
  return new GeoPoint(lat, lng);
};

const getRandomRawCoord = (centerLat, centerLng, maxOffset = 0.1) => {
  const lat = centerLat + (Math.random() - 0.5) * maxOffset;
  const lng = centerLng + (Math.random() - 0.5) * maxOffset;
  return { lat, lng };
};

export const clearDatabase = async () => {
  console.log("Clearing existing data...");
  const collectionsToClear = ['drivers', 'vehicles', 'shipments', 'trips'];
  for (const colName of collectionsToClear) {
    const snap = await getDocs(collection(db, colName));
    for (const d of snap.docs) {
      await deleteDoc(doc(db, colName, d.id));
    }
  }
};

export const seedDatabase = async (regionCode = 'HYD') => {
  try {
    await clearDatabase();

    const center = regions[regionCode] || regions['HYD'];

    console.log(`Seeding drivers for ${center.name}...`);
    const driverNames = ['James Wilson', 'Maria Garcia', 'Robert Chen', 'Sarah Johnson', 'Michael Brown'];
    for (let i=0; i<5; i++) {
      await addAuditedDoc('drivers', {
        name: driverNames[i],
        phone: `555-010${i+1}`,
        status: 'Available',
        licenseNumber: `CDL-10${i+1}`,
        location: getRandomCoord(center.lat, center.lng)
      });
    }

    console.log("Seeding vehicles...");
    for (let i=0; i<5; i++) {
      await addAuditedDoc('vehicles', {
        plateNumber: `${regionCode}-TRK${i+1}`,
        capacity: 15000 + (Math.floor(Math.random() * 3) * 5000),
        status: 'Available',
        currentLocation: getRandomCoord(center.lat, center.lng)
      });
    }

    console.log("Seeding shipments...");
    const companies = ['TechCorp Electronics', 'FreshFoods Inc.', 'BuildRight Materials'];
    for (let i=0; i<3; i++) {
      const origin = getRandomRawCoord(center.lat, center.lng);
      const dest = getRandomRawCoord(center.lat, center.lng, 0.3); // further destinations
      
      await addAuditedDoc('shipments', {
        customerName: companies[i],
        origin: { address: `${center.name} Hub ${i+1}`, lat: origin.lat, lng: origin.lng },
        destination: { address: `${center.name} Destination ${i+1}`, lat: dest.lat, lng: dest.lng },
        weight: 8000 + (Math.floor(Math.random() * 10) * 1000),
        status: 'Pending'
      });
    }

    console.log("Database seeded successfully!");
    return true;
  } catch (error) {
    console.error("Error seeding database:", error);
    return false;
  }
};
