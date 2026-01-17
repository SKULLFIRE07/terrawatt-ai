import { useState, useEffect } from 'react';

interface SolarDataPoint {
  latitude: number;
  longitude: number;
  potential: number;
}

export function useSolarData(enabled: boolean) {
  const [solarData, setSolarData] = useState<SolarDataPoint[]>([]);

  useEffect(() => {
    if (!enabled) {
      setSolarData([]);
      return;
    }

    // Generate sample solar potential data
    // In production, this would fetch from a real API or use actual solar irradiance data
    const generateSolarData = () => {
      const data: SolarDataPoint[] = [];
      const gridSize = 20; // 20x20 grid

      for (let lat = -90; lat <= 90; lat += 180 / gridSize) {
        for (let lon = -180; lon <= 180; lon += 360 / gridSize) {
          // Higher potential near equator, lower near poles
          const latFactor = 1 - Math.abs(lat) / 90;
          const basePotential = latFactor * 0.8 + Math.random() * 0.2;
          
          data.push({
            latitude: lat,
            longitude: lon,
            potential: basePotential,
          });
        }
      }

      return data;
    };

    setSolarData(generateSolarData());
  }, [enabled]);

  return solarData;
}

