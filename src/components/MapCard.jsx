import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect } from 'react';

// Fix leaflet icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Create custom ISS icon
const issIcon = new L.Icon({
  iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
  iconSize: [50, 30],
  iconAnchor: [25, 15],
  popupAnchor: [0, -15],
  className: 'iss-marker'
});

function MapUpdater({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.setView([lat, lng], 3, { animate: true });
    }
  }, [lat, lng, map]);
  return null;
}

export function MapCard({ issData, history }) {
  return (
    <div className="h-full w-full rounded-xl overflow-hidden shadow-sm border border-[var(--color-card-border)] relative z-0">
      <MapContainer 
        center={[issData.lat || 0, issData.lng || 0]} 
        zoom={3} 
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater lat={issData.lat} lng={issData.lng} />
        {issData.lat !== 0 && (
          <Marker position={[issData.lat, issData.lng]} icon={issIcon}>
            <Popup className="custom-dark-popup">
              <div className="text-center font-semibold bg-gray-800 text-white p-2 rounded-lg -m-3">
                <p className="text-sm font-bold tracking-wider text-teal-400 mb-1">ISS Location</p>
                <p className="text-xs font-normal">Lat: {issData.lat.toFixed(4)}</p>
                <p className="text-xs font-normal">Lng: {issData.lng.toFixed(4)}</p>
              </div>
            </Popup>
          </Marker>
        )}
        {history.length > 1 && (
          <Polyline 
            positions={history} 
            color="#ef4444" 
            weight={3} 
            opacity={0.8} 
          />
        )}
      </MapContainer>
    </div>
  );
}
