import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db, addAuditedDoc, updateAuditedDoc } from '../../services/firebase';
import { fetchOptimizedRoute } from '../../services/maps';
import { User, Truck, MapPin, Navigation } from 'lucide-react';

export const Dispatch = () => {
  const [shipments, setShipments] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  
  const [selectedShipment, setSelectedShipment] = useState('');
  const [selectedDriver, setSelectedDriver] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const unsubShipments = onSnapshot(query(collection(db, 'shipments'), where('status', '==', 'Pending')), (snap) => {
      setShipments(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubDrivers = onSnapshot(query(collection(db, 'drivers'), where('status', '==', 'Available')), (snap) => {
      setDrivers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubVehicles = onSnapshot(query(collection(db, 'vehicles'), where('status', '==', 'Available')), (snap) => {
      setVehicles(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => { unsubShipments(); unsubDrivers(); unsubVehicles(); };
  }, []);

  const handleDispatch = async (e) => {
    e.preventDefault();
    if(!selectedShipment || !selectedDriver || !selectedVehicle) return;
    
    setLoading(true);
    try {
      const shipment = shipments.find(s => s.id === selectedShipment);
      
      const routeCoordinates = await fetchOptimizedRoute(shipment.origin, shipment.destination);
      
      await addAuditedDoc('trips', {
        shipmentId: selectedShipment,
        driverId: selectedDriver,
        vehicleId: selectedVehicle,
        routeCoordinates,
        status: 'Dispatched',
        aiSummary: 'Pending initial analysis...'
      });

      await updateAuditedDoc('shipments', selectedShipment, { status: 'Assigned' });
      await updateAuditedDoc('drivers', selectedDriver, { status: 'On Trip' });
      await updateAuditedDoc('vehicles', selectedVehicle, { status: 'On Trip' });
      
      setSuccess(true);
      setSelectedShipment('');
      setSelectedDriver('');
      setSelectedVehicle('');
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Driver Assignment Board</h1>
        <p className="text-slate-400 mt-1">Orchestrate logistics by assigning drivers to freight</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-6 shadow-lg shadow-black/20">
          <h2 className="text-xl font-semibold mb-6 flex items-center">
            <Navigation className="w-5 h-5 mr-2 text-brand-500" />
            Create Dispatch
          </h2>
          
          <form onSubmit={handleDispatch} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Select Pending Shipment</label>
              <select 
                value={selectedShipment}
                onChange={e => setSelectedShipment(e.target.value)}
                required
                className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:border-brand-500"
              >
                <option value="">-- Choose Shipment --</option>
                {shipments.map(s => (
                  <option key={s.id} value={s.id}>{s.customerName} - {s.origin.address} to {s.destination.address}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Assign Driver</label>
              <select 
                value={selectedDriver}
                onChange={e => setSelectedDriver(e.target.value)}
                required
                className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:border-brand-500"
              >
                <option value="">-- Choose Available Driver --</option>
                {drivers.map(d => (
                  <option key={d.id} value={d.id}>{d.name} ({d.licenseNumber})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Assign Vehicle</label>
              <select 
                value={selectedVehicle}
                onChange={e => setSelectedVehicle(e.target.value)}
                required
                className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:border-brand-500"
              >
                <option value="">-- Choose Available Vehicle --</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>{v.plateNumber} ({(v.capacity/1000).toFixed(0)}k lbs)</option>
                ))}
              </select>
            </div>

            <button 
              type="submit" 
              disabled={loading || !selectedShipment || !selectedDriver || !selectedVehicle || success}
              className={`w-full mt-4 text-white font-medium rounded-lg px-4 py-3 transition-colors shadow-lg disabled:opacity-50 ${
                 success ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/25' : 'bg-brand-600 hover:bg-brand-500 shadow-brand-500/25'
              }`}
            >
              {loading ? 'Dispatching...' : success ? 'Successfully Dispatched! ✅' : 'Assign Driver to Trip'}
            </button>
          </form>
        </div>

        <div className="bg-dark-800 border border-dark-700 rounded-xl p-6 shadow-lg shadow-black/20 overflow-y-auto max-h-[600px]">
          <h2 className="text-xl font-semibold mb-6 flex items-center">
            <User className="w-5 h-5 mr-2 text-brand-500" />
            Available Drivers
          </h2>
          <div className="space-y-4">
            {drivers.length === 0 ? (
              <p className="text-slate-400">No available drivers right now.</p>
            ) : drivers.map(d => (
              <div key={d.id} className="flex items-center space-x-4 p-4 rounded-lg bg-dark-900 border border-dark-700">
                <div className="w-10 h-10 rounded-full bg-dark-700 flex items-center justify-center">
                  <User className="w-5 h-5 text-slate-300" />
                </div>
                <div>
                  <p className="font-medium text-slate-100">{d.name}</p>
                  <p className="text-xs text-slate-400">{d.phone}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
