import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, getDoc, doc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { seedDatabase, regions } from '../../lib/seedData';
import { LiveMap } from '../Map/LiveMap';
import { Database, AlertCircle, Activity, Map as MapIcon, Truck, Package, User } from 'lucide-react';

export const Dashboard = () => {
  const [stats, setStats] = useState({ drivers: 0, vehicles: 0, shipments: 0, trips: 0 });
  const [trips, setTrips] = useState([]);
  const [detailedTrips, setDetailedTrips] = useState([]);
  const [seeding, setSeeding] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState('HYD');

  useEffect(() => {
    const unsubDrivers = onSnapshot(collection(db, 'drivers'), (snap) => {
      setStats(s => ({ ...s, drivers: snap.size }));
    });
    const unsubVehicles = onSnapshot(collection(db, 'vehicles'), (snap) => {
      setStats(s => ({ ...s, vehicles: snap.size }));
    });
    const unsubShipments = onSnapshot(collection(db, 'shipments'), (snap) => {
      setStats(s => ({ ...s, shipments: snap.size }));
    });
    const unsubTrips = onSnapshot(collection(db, 'trips'), async (snap) => {
      setStats(s => ({ ...s, trips: snap.size }));
      const tripsData = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTrips(tripsData);
      
      const detailed = await Promise.all(tripsData.map(async (t) => {
         let driverData = { name: 'Unknown' };
         let shipmentData = { customerName: 'Unknown', weight: 0 };
         if (t.driverId) {
            const dSnap = await getDoc(doc(db, 'drivers', t.driverId));
            if (dSnap.exists()) driverData = dSnap.data();
         }
         if (t.shipmentId) {
            const sSnap = await getDoc(doc(db, 'shipments', t.shipmentId));
            if (sSnap.exists()) shipmentData = sSnap.data();
         }
         return { ...t, driver: driverData, shipment: shipmentData };
      }));
      setDetailedTrips(detailed);
    });

    return () => { unsubDrivers(); unsubVehicles(); unsubShipments(); unsubTrips(); };
  }, []);

  const handleSeed = async () => {
    setSeeding(true);
    await seedDatabase(selectedRegion);
    setSeeding(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Command Center</h1>
          <p className="text-slate-400 mt-1">Real-time logistics overview</p>
        </div>
        <div className="flex items-center space-x-3">
          <select 
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            disabled={seeding}
            className="bg-dark-900 border border-dark-700 text-sm px-3 py-2 rounded-lg focus:outline-none focus:border-brand-500 text-slate-100"
          >
            {Object.entries(regions).map(([code, data]) => (
              <option key={code} value={code}>{data.name}</option>
            ))}
          </select>

          <button 
            onClick={handleSeed}
            disabled={seeding}
            className="flex items-center space-x-2 bg-dark-800 hover:bg-dark-700 border border-dark-700 text-sm px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
          >
            <Database className="w-4 h-4" />
            <span>{seeding ? 'Processing...' : 'Load Regional Data'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Drivers', value: stats.drivers, icon: Activity, color: 'text-brand-500', bg: 'bg-brand-500/10' },
          { label: 'Fleet Vehicles', value: stats.vehicles, icon: Truck, color: 'text-purple-500', bg: 'bg-purple-500/10' },
          { label: 'Total Shipments', value: stats.shipments, icon: MapIcon, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Ongoing Trips', value: stats.trips, icon: AlertCircle, color: 'text-amber-500', bg: 'bg-amber-500/10' },
        ].map((stat, i) => (
          <div key={i} className="bg-dark-800 border border-dark-700 rounded-xl p-5 flex items-center space-x-4 transition-transform hover:scale-[1.02]">
            <div className={`w-12 h-12 rounded-lg ${stat.bg} flex items-center justify-center`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-slate-400 text-sm">{stat.label}</p>
              <p className="text-2xl font-semibold">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-dark-800 border border-dark-700 rounded-xl flex items-stretch overflow-hidden shadow-lg shadow-black/20 min-h-[400px]">
            <LiveMap trips={trips} currentCenter={[regions[selectedRegion].lat, regions[selectedRegion].lng]} />
          </div>
          
          <div className="bg-dark-800 border border-dark-700 rounded-xl p-6 shadow-lg shadow-black/20">
            <h2 className="text-lg font-semibold mb-4 flex items-center">
              <Truck className="w-5 h-5 mr-2 text-purple-500" />
              Ongoing Trips Directory
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {detailedTrips.length > 0 ? detailedTrips.map(trip => (
                <div key={trip.id} className="bg-dark-900 border border-dark-700 rounded-lg p-4 flex flex-col justify-between">
                   <div className="flex justify-between items-start mb-3">
                      <span className="text-sm font-semibold text-brand-400">{trip.status}</span>
                      <span className="text-xs px-2 py-1 bg-dark-700 rounded text-slate-400">{trip.id.substring(0,6)}</span>
                   </div>
                   <div className="space-y-2 text-sm text-slate-300">
                      <div className="flex items-center"><User className="w-4 h-4 mr-2 opacity-70"/> Driver: {trip.driver?.name}</div>
                      <div className="flex items-center"><Package className="w-4 h-4 mr-2 opacity-70"/> Cargo: {trip.shipment?.customerName} ({(trip.shipment?.weight/1000).toFixed(1)}k lbs)</div>
                   </div>
                </div>
              )) : (
                <div className="col-span-2 text-center text-slate-500 py-4 border border-dashed border-dark-700 rounded-lg">No ongoing trips. Please dispatch a driver.</div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-dark-800 border border-dark-700 rounded-xl p-6 shadow-lg shadow-black/20 flex flex-col max-h-[800px]">
          <h2 className="text-lg font-semibold mb-4 flex items-center">
            <AlertCircle className="w-5 h-5 mr-2 text-brand-500" />
            System Alerts
          </h2>
          <div className="space-y-3 overflow-y-auto flex-1">
            {trips.filter(t => t.aiSummary).length > 0 ? trips.filter(t => t.aiSummary).map(trip => (
              <div key={trip.id} className="bg-dark-900 border border-dark-700 rounded-lg p-4 text-sm shadow-inner transition-colors">
                <p className="text-brand-400 font-medium mb-1">Trip Update</p>
                <p className="text-slate-300">{trip.aiSummary}</p>
              </div>
            )) : (
              <div className="bg-dark-900 border border-dark-700 rounded-lg p-4 text-sm animate-pulse shadow-inner transition-colors">
                <p className="text-brand-400 font-medium mb-1">AI Insight</p>
                <p className="text-slate-300">Logistics network operating normally. Pending shipments ready for dispatch.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
