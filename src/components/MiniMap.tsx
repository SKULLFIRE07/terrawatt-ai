import { memo } from 'react';
import { MapPin } from 'lucide-react';
import { LocationData } from '../types';

interface MiniMapProps {
  currentLocation: LocationData | null;
}

function MiniMapComponent({ currentLocation }: MiniMapProps) {
  return (
    <div className="absolute bottom-8 right-4 z-10">
      <div className="relative w-48 h-48 rounded-2xl overflow-hidden border-2 border-primary-500/30 bg-black/80 backdrop-blur-xl group hover:scale-110 transition-all">
        {/* Corner Brackets */}
        <div className="hud-corners hud-corners-primary"></div>

        {/* Map Grid */}
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}></div>

        {/* Globe Wireframe */}
        <svg className="absolute inset-0 w-full h-full p-4" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(59, 130, 246, 0.2)" strokeWidth="1" />
          <circle cx="50" cy="50" r="35" fill="none" stroke="rgba(59, 130, 246, 0.15)" strokeWidth="0.5" />
          <circle cx="50" cy="50" r="25" fill="none" stroke="rgba(59, 130, 246, 0.1)" strokeWidth="0.5" />
          <line x1="50" y1="5" x2="50" y2="95" stroke="rgba(59, 130, 246, 0.15)" strokeWidth="0.5" />
          <line x1="5" y1="50" x2="95" y2="50" stroke="rgba(59, 130, 246, 0.15)" strokeWidth="0.5" />
        </svg>

        {/* Current Position Indicator */}
        {currentLocation && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="relative">
              <MapPin className="w-5 h-5 text-primary-400" />
              <div className="absolute inset-0 bg-primary-400/50 rounded-full ping"></div>
              <div className="absolute inset-0 bg-primary-400/30 rounded-full ring"></div>
            </div>
          </div>
        )}

        {/* Label */}
        <div className="absolute bottom-2 left-2 right-2 text-center">
          <div className="bg-black/60 backdrop-blur-sm rounded px-2 py-1">
            <span className="text-[10px] font-mono text-gray-400 uppercase">Mini-Map</span>
          </div>
        </div>

        {/* Scanlines */}
        <div className="scanlines"></div>
      </div>
    </div>
  );
}

const areLocationsEqual = (prev: MiniMapProps, next: MiniMapProps) => {
  if (!prev.currentLocation || !next.currentLocation) {
    return prev.currentLocation === next.currentLocation;
  }

  return (
    prev.currentLocation.latitude === next.currentLocation.latitude &&
    prev.currentLocation.longitude === next.currentLocation.longitude
  );
};

export default memo(MiniMapComponent, areLocationsEqual);

