import React, { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { Truck, Wrench, CheckCircle } from 'lucide-react';

export const Fleet = () => {
  const [vehicles, setVehicles] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'vehicles'), (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setVehicles(data);
    });
    return () => unsub();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Fleet Management</h1>
        <p className="text-slate-400 mt-1">Monitor and manage your vehicle assets</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehicles.map(vehicle => (
          <div key={vehicle.id} className="bg-dark-800 border border-dark-700 rounded-xl p-6 shadow-lg shadow-black/20 hover:border-dark-600 transition-colors">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-lg bg-dark-700 flex items-center justify-center">
                <Truck className="w-6 h-6 text-slate-300" />
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                vehicle.status === 'Available' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                vehicle.status === 'In Maintenance' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                'bg-brand-500/10 text-brand-400 border-brand-500/20'
              }`}>
                {vehicle.status}
              </span>
            </div>
            
            <h3 className="text-xl font-semibold text-slate-100">{vehicle.plateNumber}</h3>
            <p className="text-slate-400 text-sm mt-1">Capacity: {(vehicle.capacity / 1000).toFixed(1)}k lbs</p>
            
            <div className="mt-4 pt-4 border-t border-dark-700 flex justify-between items-center text-sm text-slate-400">
              <span className="flex items-center">
                {vehicle.status === 'In Maintenance' ? (
                  <Wrench className="w-4 h-4 mr-1.5 text-red-400" />
                ) : (
                  <CheckCircle className="w-4 h-4 mr-1.5 text-emerald-400" />
                )}
                {vehicle.status === 'In Maintenance' ? 'Needs Service' : 'Ready for Dispatch'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
