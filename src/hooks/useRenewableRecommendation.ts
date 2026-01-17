import { useState, useEffect } from 'react';
import { LocationData, RenewableRecommendation } from '../types';
import { predictRenewableEnergy, PredictionResponse } from '../services/api';

export function useRenewableRecommendation(location: LocationData | null) {
  const [recommendation, setRecommendation] = useState<RenewableRecommendation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!location) {
      setRecommendation(null);
      setError(null);
      return;
    }

    // Reset recommendation state when location changes
    setRecommendation(null);
    setError(null);
    setLoading(true);

    const fetchRecommendation = async () => {
      try {
        console.log('🔄 Fetching renewable recommendation for:', location.latitude, location.longitude);
        const response: PredictionResponse = await predictRenewableEnergy({
          latitude: location.latitude,
          longitude: location.longitude,
          location_name: location.name || undefined,
        });
        
        console.log('✅ Renewable recommendation received:', response);

        // Convert backend response to frontend format
        const recommendation: RenewableRecommendation = {
          source: response.recommended_source as RenewableRecommendation['source'],
          score: response.confidence,
          confidence: response.confidence,
          reasoning: response.key_factors.join('. '),
          potential: {
            solar: response.data_summary.solar_kwh_per_day / 10, // Normalize
            wind: response.data_summary.wind_speed_ms / 10, // Normalize
            hydro: response.data_summary.precipitation_mm / 100, // Normalize
            biomass: 0.5, // Default moderate
            geothermal: 0.2, // Default low
            mixed: response.source_scores.mixed,
          },
          dataSummary: {
            solarRadiation: response.data_summary.solar_radiation_w_m2,
            solarKwhPerDay: response.data_summary.solar_kwh_per_day,
            windSpeed: response.data_summary.wind_speed_ms,
            precipitation: response.data_summary.precipitation_mm,
            temperature: response.data_summary.temperature_c,
            humidity: response.data_summary.humidity_percent,
            elevation: response.data_summary.elevation_m,
            airPressure: response.data_summary.air_pressure_hpa,
          },
          sourceScores: response.source_scores,
        };

        setRecommendation(recommendation);
      } catch (err: any) {
        console.error('Renewable recommendation error:', err);
        setError(err.message || 'Failed to get recommendation');
        setRecommendation(null);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendation();
  }, [location?.latitude, location?.longitude]);

  return { recommendation, loading, error };
}

