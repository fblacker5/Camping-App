import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import { Campground } from '@campdate/shared';
import { useSearchStore } from '../store/searchStore';

// Fix Leaflet default icon paths broken by Vite bundling
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const selectedIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [30, 46],
  iconAnchor: [15, 46],
  popupAnchor: [0, -46],
  className: 'selected-marker',
});

function FitBounds({ campgrounds }: { campgrounds: Campground[] }) {
  const map = useMap();
  useEffect(() => {
    if (campgrounds.length === 0) return;
    const bounds = L.latLngBounds(campgrounds.map((c) => [c.lat, c.lng]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
  }, [campgrounds, map]);
  return null;
}

interface CampgroundMapProps {
  campgrounds: Campground[];
}

export default function CampgroundMap({ campgrounds }: CampgroundMapProps) {
  const { params, selectedCampgroundId, setSelectedCampgroundId } = useSearchStore();

  const center: [number, number] =
    campgrounds.length > 0
      ? [campgrounds[0].lat, campgrounds[0].lng]
      : [39.5, -98.35]; // US center

  return (
    <div className="h-full min-h-[400px] rounded-2xl overflow-hidden shadow-sm border border-stone-100">
      <MapContainer
        center={center}
        zoom={campgrounds.length > 0 ? 7 : 4}
        className="h-full w-full"
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        {campgrounds.length > 0 && <FitBounds campgrounds={campgrounds} />}

        {campgrounds.map((cg) => (
          <Marker
            key={cg.id}
            position={[cg.lat, cg.lng]}
            icon={selectedCampgroundId === cg.id ? selectedIcon : new L.Icon.Default()}
            eventHandlers={{
              click: () => setSelectedCampgroundId(cg.id),
              mouseover: () => setSelectedCampgroundId(cg.id),
              mouseout: () => setSelectedCampgroundId(null),
            }}
          >
            <Popup>
              <div className="min-w-[180px]">
                <p className="font-semibold text-sm text-stone-900 mb-1 leading-tight">
                  {cg.name}
                </p>
                <p className="text-xs text-stone-500 mb-2">
                  {cg.city}{cg.city && cg.state ? ', ' : ''}{cg.state}
                </p>
                <p className="text-xs font-medium text-forest-700 mb-2">
                  {cg.availableSites.length} site{cg.availableSites.length !== 1 ? 's' : ''} available
                  {cg.avgNightlyRate != null && ` · $${cg.avgNightlyRate}/night`}
                </p>
                <Link
                  to={`/campground/${cg.id}?arrival=${params.arrivalDate}&departure=${params.departureDate}`}
                  className="block text-center text-xs font-semibold text-white bg-forest-600 hover:bg-forest-700 px-3 py-1.5 rounded-lg transition-colors"
                >
                  View Details
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
