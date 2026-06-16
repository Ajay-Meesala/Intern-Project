import React, { useState } from 'react';
import { addAuditedDoc } from '../../services/firebase';
import { Send, Package } from 'lucide-react';

export const Booking = () => {
  const [formData, setFormData] = useState({
    customerName: '',
    originAddress: '',
    destinationAddress: '',
    weight: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await addAuditedDoc('shipments', {
        customerName: formData.customerName,
        origin: { address: formData.originAddress, lat: 34.0522, lng: -118.2437 }, // Mock coordinates
        destination: { address: formData.destinationAddress, lat: 34.1425, lng: -118.2551 },
        weight: Number(formData.weight),
        status: 'Pending'
      });
      setSuccess(true);
      setFormData({ customerName: '', originAddress: '', destinationAddress: '', weight: '' });
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Freight Booking</h1>
        <p className="text-slate-400 mt-1">Create a new road freight shipment request</p>
      </div>

      <div className="bg-dark-800 border border-dark-700 rounded-xl p-6 shadow-lg shadow-black/20 transition-colors duration-300">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Customer Name</label>
            <input 
              required
              type="text"
              value={formData.customerName}
              onChange={e => setFormData({...formData, customerName: e.target.value})}
              className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors duration-300"
              placeholder="e.g. Acme Corp"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Origin Address</label>
              <input 
                required
                type="text"
                value={formData.originAddress}
                onChange={e => setFormData({...formData, originAddress: e.target.value})}
                className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors duration-300"
                placeholder="Pickup Location"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Destination Address</label>
              <input 
                required
                type="text"
                value={formData.destinationAddress}
                onChange={e => setFormData({...formData, destinationAddress: e.target.value})}
                className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors duration-300"
                placeholder="Delivery Location"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Weight (lbs)</label>
            <input 
              required
              type="number"
              value={formData.weight}
              onChange={e => setFormData({...formData, weight: e.target.value})}
              className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors duration-300"
              placeholder="e.g. 15000"
            />
          </div>

          <div className="pt-2">
            <button 
              type="submit" 
              disabled={loading || success}
              className={`w-full text-white font-medium rounded-lg px-4 py-3 flex items-center justify-center transition-all duration-300 shadow-lg disabled:opacity-50 ${success ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/25' : 'bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 shadow-brand-500/25 transform hover:-translate-y-0.5'}`}
            >
              {loading ? (
                <span className="flex items-center space-x-2">
                  <Package className="w-5 h-5 animate-pulse" />
                  <span>Processing...</span>
                </span>
              ) : success ? (
                <span>Successfully Booked! ✅</span>
              ) : (
                <span className="flex items-center space-x-2">
                  <Send className="w-5 h-5" />
                  <span>Book Shipment</span>
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
