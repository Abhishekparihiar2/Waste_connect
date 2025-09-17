import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Listing } from '@shared/schema';
import { MapPin } from 'lucide-react';

// Fix for default markers not showing
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface ListingMapProps {
  listings: Listing[];
  selectedListingId?: string;
  onListingSelect?: (listing: Listing) => void;
  height?: string;
  center?: [number, number];
  zoom?: number;
  className?: string;
}

export function ListingMap({
  listings,
  selectedListingId,
  onListingSelect,
  height = '400px',
  center = [40.7128, -74.0060], // Default to New York City
  zoom = 10,
  className = '',
}: ListingMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    if (!mapRef.current) return;

    // Initialize map
    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView(center, zoom);

      // Add OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapInstanceRef.current);
    }

    return () => {
      // Cleanup map on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [center, zoom]);

  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Clear existing markers
    markersRef.current.forEach(marker => {
      mapInstanceRef.current!.removeLayer(marker);
    });
    markersRef.current = [];

    // Add markers for listings with coordinates
    const validListings = listings.filter(
      listing => listing.latitude && listing.longitude
    );

    if (validListings.length === 0) return;

    const bounds = L.latLngBounds([]);

    validListings.forEach(listing => {
      const lat = parseFloat(listing.latitude!);
      const lng = parseFloat(listing.longitude!);
      
      if (isNaN(lat) || isNaN(lng)) return;

      const isSelected = listing.id === selectedListingId;
      
      // Create custom icon for selected listing
      const icon = isSelected
        ? L.divIcon({
            html: `<div class="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center border-2 border-white shadow-lg">
                     <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                       <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/>
                     </svg>
                   </div>`,
            className: 'custom-map-marker',
            iconSize: [32, 32],
            iconAnchor: [16, 32],
          })
        : L.divIcon({
            html: `<div class="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center border-2 border-white shadow-md">
                     <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                       <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/>
                     </svg>
                   </div>`,
            className: 'custom-map-marker',
            iconSize: [24, 24],
            iconAnchor: [12, 24],
          });

      const marker = L.marker([lat, lng], { icon })
        .addTo(mapInstanceRef.current!)
        .bindPopup(
          `<div class="p-2 min-w-48">
            <h3 class="font-semibold text-sm mb-1">${listing.title}</h3>
            <p class="text-xs text-gray-600 mb-2">${listing.location}</p>
            <p class="text-xs font-medium ${listing.isFree ? 'text-green-600' : 'text-blue-600'}">
              ${listing.isFree ? 'FREE' : `$${listing.price}`}
            </p>
          </div>`,
          { closeButton: true, autoClose: false }
        );

      // Handle marker click
      if (onListingSelect) {
        marker.on('click', () => {
          onListingSelect(listing);
        });
      }

      markersRef.current.push(marker);
      bounds.extend([lat, lng]);
    });

    // Fit map to show all markers
    if (bounds.isValid() && validListings.length > 1) {
      mapInstanceRef.current.fitBounds(bounds, { padding: [20, 20] });
    } else if (validListings.length === 1) {
      const firstListing = validListings[0];
      mapInstanceRef.current.setView([
        parseFloat(firstListing.latitude!),
        parseFloat(firstListing.longitude!)
      ], 13);
    }

  }, [listings, selectedListingId, onListingSelect]);

  if (!listings.some(listing => listing.latitude && listing.longitude)) {
    return (
      <div 
        className={`${className} bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center`}
        style={{ height }}
      >
        <div className="text-center text-gray-500 dark:text-gray-400">
          <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No location data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <div 
        ref={mapRef} 
        style={{ height, width: '100%' }}
        className="rounded-lg overflow-hidden shadow-md border border-gray-200 dark:border-gray-700"
        data-testid="listing-map"
      />
    </div>
  );
}