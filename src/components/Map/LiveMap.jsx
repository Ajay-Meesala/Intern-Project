import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css'; // explicitly import CSS for Vite

// Fix Leaflet's default icon path issues in Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to recenter map when trips update
const MapUpdater = ({ trips, currentCenter }) => {
  const map = useMap();
  useEffect(() => {
    if (trips && trips.length > 0) {
      const bounds = L.latLngBounds();
      let hasPoints = false;
      trips.forEach(trip => {
        if (trip.routeCoordinates && trip.routeCoordinates.length > 0) {
          trip.routeCoordinates.forEach(coord => {
             bounds.extend([coord.lat, coord.lng]);
             hasPoints = true;
          });
        }
      });
      if (hasPoints) {
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    } else if (currentCenter) {
      map.setView(currentCenter, 10);
    }
  }, [trips, currentCenter, map]);
  return null;
};

export const LiveMap = ({ trips, currentCenter }) => {
  const initialCenter = currentCenter || [17.3850, 78.4867]; // Fallback to Hyderabad

  return (
    <div className="w-full bg-dark-900 rounded-xl relative overflow-hidden border border-dark-700 transition-colors duration-300" style={{ height: '500px' }}>
      <MapContainer 
        center={initialCenter} 
        zoom={10} 
        style={{ height: '100%', width: '100%', zIndex: 1 }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <MapUpdater trips={trips} currentCenter={currentCenter} />
        
        {trips?.map((trip) => {
           if (!trip.routeCoordinates || trip.routeCoordinates.length === 0) return null;
           
           // Convert coords for leaflet [lat, lng]
           const positions = trip.routeCoordinates.map(c => [c.lat, c.lng]);
           const startPos = positions[0];
           
           return (
             <React.Fragment key={trip.id}>
                <Polyline positions={positions} color="#0ea5e9" weight={4} opacity={0.8} />
                <Marker position={startPos} />
             </React.Fragment>
           );
        })}
      </MapContainer>
    </div>
  );
};
