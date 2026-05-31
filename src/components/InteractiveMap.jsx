import React, { useEffect, useRef } from 'react';

export default function InteractiveMap({ 
  center = [35.6987, -0.6349], // Oran coordinates
  zoom = 13, 
  mode = 'select', // 'select', 'track', 'admin'
  markerPosition = null, // for 'select' mode
  onChange = null, // for 'select' callback
  barberPosition = null, // for 'track' mode
  clientPosition = null, // for 'track' mode
  hotspots = [] // for 'admin' mode
}) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersRef = useRef({});

  // Helper to clear existing markers of a specific category
  const clearMarkers = (category) => {
    if (markersRef.current[category]) {
      markersRef.current[category].forEach(m => m.remove());
    }
    markersRef.current[category] = [];
  };

  useEffect(() => {
    // Wait until Leaflet is globally available
    if (!window.L) {
      console.warn('Leaflet L object is not defined yet.');
      return;
    }

    const L = window.L;

    // Initialize map if not initialized
    if (!mapInstance.current && mapRef.current) {
      const map = L.map(mapRef.current, {
        center: center,
        zoom: zoom,
        zoomControl: true,
        attributionControl: false
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19
      }).addTo(map);

      mapInstance.current = map;
      
      // Fix leaflet invalid size on load
      setTimeout(() => {
        map.invalidateSize();
      }, 200);
    }

    const map = mapInstance.current;
    if (!map) return;

    if (mode === 'select') {
      clearMarkers('select');

      const initialPos = markerPosition || center;

      // Custom divIcon for client pin
      const clientIcon = L.divIcon({
        className: 'custom-leaflet-pin-select',
        html: `<div style="
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          background: #B8860B;
          border: 2px solid white;
          border-radius: 50%;
          box-shadow: 0 0 10px rgba(0,0,0,0.5);
          font-size: 16px;
        ">📍</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const marker = L.marker(initialPos, {
        draggable: !!onChange,
        icon: clientIcon
      }).addTo(map);

      markersRef.current['select'] = [marker];

      if (onChange) {
        // Sync position on drag end
        marker.on('dragend', () => {
          const { lat, lng } = marker.getLatLng();
          onChange({ lat, lng });
        });

        // Sync position on map clicks
        const handleMapClick = (e) => {
          const { lat, lng } = e.latlng;
          marker.setLatLng([lat, lng]);
          onChange({ lat, lng });
        };

        map.on('click', handleMapClick);

        return () => {
          map.off('click', handleMapClick);
        };
      }
    }

    if (mode === 'track') {
      clearMarkers('track');
      const trackMarkers = [];

      // Add Client pin
      if (clientPosition) {
        const clientIcon = L.divIcon({
          className: 'custom-leaflet-pin-client',
          html: `<div style="
            display: flex;
            align-items: center;
            justify-content: center;
            width: 32px;
            height: 32px;
            background: #D32F2F;
            border: 2px solid white;
            border-radius: 50%;
            font-size: 16px;
            box-shadow: 0 0 8px rgba(0,0,0,0.3);
          ">🏠</div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });
        const clientMarker = L.marker(clientPosition, { icon: clientIcon }).addTo(map);
        trackMarkers.push(clientMarker);
      }

      // Add Barber pin
      if (barberPosition) {
        const barberIcon = L.divIcon({
          className: 'custom-leaflet-pin-barber',
          html: `<div style="
            display: flex;
            align-items: center;
            justify-content: center;
            width: 36px;
            height: 36px;
            background: #B8860B;
            border: 2px solid white;
            border-radius: 50%;
            font-size: 18px;
            box-shadow: 0 0 15px #B8860B;
          ">🏍️</div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 18]
        });
        const barberMarker = L.marker(barberPosition, { icon: barberIcon }).addTo(map);
        trackMarkers.push(barberMarker);
        
        // Autopan map to focus on barber position
        map.panTo(barberPosition);
      }

      markersRef.current['track'] = trackMarkers;

      // Fit bounds if both positions exist
      if (clientPosition && barberPosition) {
        const bounds = L.latLngBounds([clientPosition, barberPosition]);
        map.fitBounds(bounds, { padding: [40, 40] });
      }
    }

    if (mode === 'admin') {
      clearMarkers('admin');
      const adminMarkers = [];

      hotspots.forEach(spot => {
        let color = '#81C784'; // active barber
        let emoji = '✂️';
        if (spot.type === 'order') {
          color = '#29B6F6'; // active order
          emoji = '📅';
        }

        const spotIcon = L.divIcon({
          className: 'custom-leaflet-pin-admin',
          html: `<div style="
            display: flex;
            align-items: center;
            justify-content: center;
            width: 30px;
            height: 30px;
            background: ${color};
            border: 2px solid white;
            border-radius: 50%;
            font-size: 14px;
            box-shadow: 0 0 8px ${color};
          ">${emoji}</div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15]
        });

        const marker = L.marker(spot.coords, { icon: spotIcon }).addTo(map);
        if (spot.popupText) {
          marker.bindPopup(`
            <div style="font-family: 'Cairo', sans-serif; text-align: right; direction: rtl; color: black;">
              ${spot.popupText}
            </div>
          `);
        }
        marker.addTo(map);
        adminMarkers.push(marker);
      });

      markersRef.current['admin'] = adminMarkers;
    }

  }, [center, zoom, mode, markerPosition, barberPosition, clientPosition, hotspots, onChange]);

  // Clean up map instance on unmount
  useEffect(() => {
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  return (
    <div 
      ref={mapRef} 
      style={{ 
        width: '100%', 
        height: '100%', 
        borderRadius: '12px',
        backgroundColor: '#1E1E1E',
        zIndex: 1
      }} 
    />
  );
}
