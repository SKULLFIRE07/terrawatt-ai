import { useEffect, useState } from 'react';

interface CoordinateDisplayProps {
  latitude: number;
  longitude: number;
}

export default function CoordinateDisplay({ latitude, longitude }: CoordinateDisplayProps) {
  const [displayLat, setDisplayLat] = useState(latitude);
  const [displayLon, setDisplayLon] = useState(longitude);

  // Animate coordinate changes
  useEffect(() => {
    const steps = 20;
    const latStep = (latitude - displayLat) / steps;
    const lonStep = (longitude - displayLon) / steps;
    
    let current = 0;
    const interval = setInterval(() => {
      current++;
      setDisplayLat(prev => prev + latStep);
      setDisplayLon(prev => prev + lonStep);
      
      if (current >= steps) {
        setDisplayLat(latitude);
        setDisplayLon(longitude);
        clearInterval(interval);
      }
    }, 20);

    return () => clearInterval(interval);
  }, [latitude, longitude]);

  return (
    <div className="absolute top-8 left-8 z-10 font-mono text-xs text-gray-500 space-y-1">
      <div className="flex items-center gap-2 bg-black/60 backdrop-blur-sm border border-primary-500/20 rounded px-3 py-1.5">
        <span className="text-primary-400">LAT:</span>
        <span className="text-white font-bold tabular-nums">{displayLat.toFixed(6)}°</span>
      </div>
      <div className="flex items-center gap-2 bg-black/60 backdrop-blur-sm border border-primary-500/20 rounded px-3 py-1.5">
        <span className="text-purple-400">LON:</span>
        <span className="text-white font-bold tabular-nums">{displayLon.toFixed(6)}°</span>
      </div>
    </div>
  );
}

