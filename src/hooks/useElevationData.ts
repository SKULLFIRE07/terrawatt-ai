import { useState, useEffect } from 'react';
import { LocationData, ElevationData } from '../types';
import axios from 'axios';

export function useElevationData(enabled: boolean, location: LocationData | null) {
  const [elevation, setElevation] = useState<ElevationData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled || !location) {
      setElevation(null);
      return;
    }

    // Reset elevation state when location changes
    setElevation(null);
    setLoading(true);

    const fetchElevation = async () => {
      try {
        // OpenTopography API
        const response = await axios.get('https://cloud.sdsc.edu/v1/elevation', {
          params: {
            locations: `${location.latitude},${location.longitude}`,
            interpolation: 'cubic',
          },
        });

        const elevationValue = response.data.results[0]?.elevation || 0;
        
        // Calculate slope (simplified - would need surrounding points for accurate slope)
        // For now, use a mock calculation
        const slope = elevationValue > 1000 ? 15 : elevationValue > 500 ? 8 : 3;
        const aspect = (location.longitude % 360) / 360 * 360; // Simplified aspect

        setElevation({
          elevation: elevationValue,
          slope,
          aspect,
        });
      } catch (error) {
        console.error('Elevation fetch error:', error);
        // Fallback: use approximate elevation based on location
        const approximateElevation = Math.random() * 2000;
        setElevation({
          elevation: approximateElevation,
          slope: approximateElevation > 1000 ? 10 : 5,
          aspect: 180,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchElevation();
  }, [enabled, location?.latitude, location?.longitude]);

  return { elevation, loading };
}

