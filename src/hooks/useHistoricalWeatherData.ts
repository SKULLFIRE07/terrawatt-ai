import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { HistoricalWeatherData, HistoricalWeatherPoint, LocationData } from '../types';

interface HourlyHistoricalPayload {
  time: string[];
  temperature_2m?: number[];
  relative_humidity_2m?: number[];
  wind_speed_10m?: number[];
  precipitation?: number[];
  shortwave_radiation?: number[];
  surface_pressure?: number[];
}

const formatDate = (date: Date) => date.toISOString().split('T')[0];

function aggregateHistoricalData(hourly: HourlyHistoricalPayload): HistoricalWeatherData {
  const {
    time,
    temperature_2m = [],
    relative_humidity_2m = [],
    wind_speed_10m = [],
    precipitation = [],
    shortwave_radiation = [],
    surface_pressure = [],
  } = hourly;

  const dailyMap = new Map<
    string,
    {
      count: number;
      tempSum: number;
      humiditySum: number;
      windSum: number;
      pressureSum: number;
      precipitationSum: number;
      radiationSum: number;
    }
  >();

  time.forEach((timestamp, index) => {
    const dayKey = timestamp.split('T')[0];
    if (!dailyMap.has(dayKey)) {
      dailyMap.set(dayKey, {
        count: 0,
        tempSum: 0,
        humiditySum: 0,
        windSum: 0,
        pressureSum: 0,
        precipitationSum: 0,
        radiationSum: 0,
      });
    }

    const bucket = dailyMap.get(dayKey)!;
    bucket.count += 1;
    bucket.tempSum += temperature_2m[index] ?? 0;
    bucket.humiditySum += relative_humidity_2m[index] ?? 0;
    bucket.windSum += wind_speed_10m[index] ?? 0;
    bucket.pressureSum += surface_pressure[index] ?? 0;
    bucket.precipitationSum += precipitation[index] ?? 0;
    bucket.radiationSum += shortwave_radiation[index] ?? 0;
  });

  const daily: HistoricalWeatherPoint[] = Array.from(dailyMap.entries())
    .map(([date, values]) => {
      const safeDivide = (sum: number) => (values.count ? sum / values.count : null);
      return {
        date,
        temperature: safeDivide(values.tempSum),
        humidity: safeDivide(values.humiditySum),
        windSpeed: safeDivide(values.windSum),
        pressure: safeDivide(values.pressureSum),
        precipitation: values.precipitationSum,
        solarRadiation: safeDivide(values.radiationSum) ?? 0,
      };
    })
    .sort((a, b) => (a.date < b.date ? -1 : 1));

  const summarize = (key: keyof HistoricalWeatherPoint) => {
    const valid = daily
      .map((entry) => entry[key])
      .filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
    if (!valid.length) return null;
    const sum = valid.reduce((acc, value) => acc + value, 0);
    return sum / valid.length;
  };

  const sumField = (key: keyof HistoricalWeatherPoint) =>
    daily.reduce((acc, entry) => acc + (entry[key] ?? 0), 0);

  return {
    daily,
    summary: {
      averageTemperature: summarize('temperature'),
      averageHumidity: summarize('humidity'),
      averageWindSpeed: summarize('windSpeed'),
      meanPressure: summarize('pressure'),
      totalPrecipitation: sumField('precipitation'),
      averageSolarRadiation: summarize('solarRadiation'),
      days: daily.length,
    },
    range: {
      start: daily[0]?.date ?? '',
      end: daily[daily.length - 1]?.date ?? '',
    },
    fetchedAt: new Date().toISOString(),
  };
}

export function useHistoricalWeatherData(location: LocationData | null) {
  const [historical, setHistorical] = useState<HistoricalWeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setHistorical(null);
    setError(null);
    setLoading(false);
  }, [location?.latitude, location?.longitude]);

  const canFetch = useMemo(() => Boolean(location), [location]);

  const fetchHistorical = useCallback(async () => {
    if (!location) return;
    setLoading(true);
    setError(null);

    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setFullYear(endDate.getFullYear() - 1);

      const response = await axios.get('https://archive-api.open-meteo.com/v1/archive', {
        params: {
          latitude: location.latitude,
          longitude: location.longitude,
          start_date: formatDate(startDate),
          end_date: formatDate(endDate),
          hourly:
            'temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,shortwave_radiation,surface_pressure',
          timezone: 'auto',
        },
      });

      const hourlyPayload: HourlyHistoricalPayload = response.data?.hourly;
      if (!hourlyPayload?.time?.length) {
        throw new Error('Historical data is not available for this location yet.');
      }

      const aggregated = aggregateHistoricalData(hourlyPayload);
      setHistorical(aggregated);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to fetch historical weather data right now.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [location?.latitude, location?.longitude]);

  return {
    historical,
    loading,
    error,
    fetchHistorical,
    canFetch,
  };
}

