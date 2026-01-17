import { useState, useEffect } from 'react';
import { LocationData } from '../types';
import { useWeatherData } from './useWeatherData';

interface WindDataPoint {
  latitude: number;
  longitude: number;
  speed: number;
  direction: number;
}

export function useWindData(enabled: boolean, location: LocationData | null) {
  const [windData, setWindData] = useState<WindDataPoint[]>([]);
  const { weather } = useWeatherData(location);

  useEffect(() => {
    if (!enabled) {
      setWindData([]);
      return;
    }

    // Generate wind field around selected location or globally
    const generateWindData = () => {
      const data: WindDataPoint[] = [];
      const centerLat = location?.latitude || 0;
      const centerLon = location?.longitude || 0;
      const radius = location ? 5 : 90; // 5 degrees if location selected, global otherwise
      const gridSize = location ? 10 : 30;

      const baseSpeed = weather?.windSpeed || 5;
      const baseDirection = weather?.windDirection || 0;

      for (let lat = centerLat - radius; lat <= centerLat + radius; lat += (radius * 2) / gridSize) {
        for (let lon = centerLon - radius; lon <= centerLon + radius; lon += (radius * 2) / gridSize) {
          // Add some variation to wind field
          const distance = Math.sqrt(
            Math.pow(lat - centerLat, 2) + Math.pow(lon - centerLon, 2)
          );
          const speedVariation = baseSpeed * (1 + (Math.random() - 0.5) * 0.3);
          const directionVariation = baseDirection + (Math.random() - 0.5) * 30;

          data.push({
            latitude: lat,
            longitude: lon,
            speed: Math.max(0, speedVariation),
            direction: (directionVariation * Math.PI) / 180,
          });
        }
      }

      return data;
    };

    setWindData(generateWindData());
  }, [enabled, location, weather]);

  return windData;
}

