import { useEffect } from 'react';
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';

// Default center near ABES Engineering College, Ghaziabad
const DEFAULT_CENTER = [28.6341, 77.4455];

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function MapRecenter({ lat, lng }) {
  const map = useMap();

  useEffect(() => {
    if (lat !== null && lng !== null) {
      map.setView([lat, lng], 17);
    }
  }, [lat, lng, map]);

  return null;
}

export default function LocationPickerMap({ lat, lng, onSelect, readOnly = false }) {
  const hasCoords = lat !== null && lng !== null;

  return (
    <div className="glow-border h-56 w-full overflow-hidden rounded-xl">
      <MapContainer
        center={hasCoords ? [lat, lng] : DEFAULT_CENTER}
        zoom={16}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {!readOnly && onSelect && <MapClickHandler onSelect={onSelect} />}
        <MapRecenter lat={lat} lng={lng} />
        {hasCoords && (
          <CircleMarker
            center={[lat, lng]}
            radius={10}
            pathOptions={{ color: '#ffffff', fillColor: '#ffffff', fillOpacity: 0.75 }}
          />
        )}
      </MapContainer>
    </div>
  );
}
