import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { GensetUnit } from '@/data/gensets';

interface MapViewProps {
  units: GensetUnit[];
  activeUnit: string;
  onSelectUnit: (id: string) => void;
}

const statusColor: Record<string, string> = {
  Running: '#22c55e',
  Standby: '#3b82f6',
  Service: '#f59e0b',
};

const MapView = ({ units, activeUnit, onSelectUnit }: MapViewProps) => {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    mapRef.current = L.map(containerRef.current, {
      center: [30.3753, 69.3451],
      zoom: 6,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomleft' }).addTo(mapRef.current);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
    }).addTo(mapRef.current);

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    units.forEach(u => {
      const color = statusColor[u.status] || '#6b7280';
      const isActive = u.id === activeUnit;
      const size = isActive ? 36 : 28;

      const icon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div style="
            width: ${size}px; height: ${size}px;
            background: ${color};
            border: 3px solid ${isActive ? '#fff' : 'rgba(255,255,255,0.7)'};
            border-radius: 50%;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3)${isActive ? ', 0 0 0 4px ' + color + '40' : ''};
            display: flex; align-items: center; justify-content: center;
            cursor: pointer; transition: all 0.2s;
          ">
            <svg width="${size * 0.45}" height="${size * 0.45}" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
            </svg>
          </div>
          <div style="
            position: absolute; top: ${size + 4}px; left: 50%; transform: translateX(-50%);
            background: ${isActive ? color : 'rgba(0,0,0,0.75)'};
            color: white; padding: 2px 8px; border-radius: 4px;
            font-size: 11px; font-weight: 600; white-space: nowrap;
            box-shadow: 0 1px 4px rgba(0,0,0,0.2);
          ">${u.id}</div>
        `,
        iconSize: [size, size + 24],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([u.lat, u.lng], { icon })
        .addTo(mapRef.current!)
        .on('click', () => onSelectUnit(u.id));

      markersRef.current.push(marker);
    });
  }, [units, activeUnit, onSelectUnit]);

  // Pan to active unit
  useEffect(() => {
    if (!mapRef.current) return;
    const u = units.find(u => u.id === activeUnit);
    if (u) {
      mapRef.current.panTo([u.lat, u.lng], { animate: true, duration: 0.5 });
    }
  }, [activeUnit, units]);

  return <div ref={containerRef} className="w-full h-full rounded-r-xl" />;
};

export default MapView;
