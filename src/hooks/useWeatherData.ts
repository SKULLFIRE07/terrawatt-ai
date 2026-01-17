import { useState, useEffect } from 'react';
import { LocationData, WeatherData } from '../types';
import axios from 'axios';

export function useWeatherData(location: LocationData | null) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!location) {
      setWeather(null);
      return;
    }

    // Reset weather state when location changes
    setWeather(null);
    setLoading(true);

    const fetchWeather = async () => {
      try {
        // Try Open-Meteo first (no API key required) - using current weather
        const meteoResponse = await axios.get('https://api.open-meteo.com/v1/forecast', {
          params: {
            latitude: location.latitude,
            longitude: location.longitude,
            current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,surface_pressure,cloud_cover,shortwave_radiation,precipitation',
            timezone: 'auto',
          },
        });

        const current = meteoResponse.data.current;
        setWeather({
          temperature: current.temperature_2m || 0,
          humidity: current.relative_humidity_2m || 0,
          windSpeed: current.wind_speed_10m || 0,
          windDirection: current.wind_direction_10m || 0,
          pressure: current.surface_pressure || 0,
          cloudCover: current.cloud_cover || 0,
          solarRadiation: current.shortwave_radiation || undefined,
          rainfall: current.precipitation || undefined,
        });
      } catch (error) {
        console.error('Weather fetch error:', error);
        // Fallback to OpenWeather if available
        const openWeatherKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
        if (openWeatherKey) {
          try {
            const owResponse = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
              params: {
                lat: location.latitude,
                lon: location.longitude,
                appid: openWeatherKey,
                units: 'metric',
              },
            });

            setWeather({
              temperature: owResponse.data.main.temp,
              humidity: owResponse.data.main.humidity,
              windSpeed: owResponse.data.wind.speed,
              windDirection: owResponse.data.wind.deg || 0,
              pressure: owResponse.data.main.pressure,
              cloudCover: owResponse.data.clouds.all,
            });
          } catch (owError) {
            console.error('OpenWeather fallback error:', owError);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [location?.latitude, location?.longitude]);

  return { weather, loading };
}

