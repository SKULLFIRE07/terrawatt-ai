export interface LocationData {
  latitude: number;
  longitude: number;
  name?: string;
  country?: string;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  pressure: number;
  cloudCover: number;
  solarRadiation?: number;
  rainfall?: number;
}

export interface ElevationData {
  elevation: number;
  slope: number;
  aspect: number;
}

export interface RenewableRecommendation {
  source: 'solar' | 'wind' | 'hydro' | 'biomass' | 'geothermal' | 'mixed';
  score: number;
  confidence: number;
  reasoning: string;
  potential: {
    solar?: number;
    wind?: number;
    hydro?: number;
    biomass?: number;
    geothermal?: number;
    mixed?: number;
  };
  dataSummary?: {
    solarRadiation?: number;
    solarKwhPerDay?: number;
    windSpeed?: number;
    precipitation?: number;
    temperature?: number;
    humidity?: number;
    elevation?: number;
    airPressure?: number;
  };
  sourceScores?: {
    solar: number;
    wind: number;
    hydro: number;
    biomass: number;
    mixed: number;
  };
}

export interface LayerConfig {
  satellite: boolean;
  terrain: boolean;
  solar: boolean;
  wind: boolean;
  elevation: boolean;
  ndvi: boolean;
  weather: boolean;
}

export interface TimeRange {
  start: Date;
  end: Date;
  current: Date;
}

export interface HistoricalWeatherPoint {
  date: string;
  temperature: number | null;
  humidity: number | null;
  windSpeed: number | null;
  pressure: number | null;
  precipitation: number;
  solarRadiation: number;
}

export interface HistoricalWeatherSummary {
  averageTemperature: number | null;
  averageHumidity: number | null;
  averageWindSpeed: number | null;
  meanPressure: number | null;
  totalPrecipitation: number;
  averageSolarRadiation: number | null;
  days: number;
}

export interface HistoricalWeatherData {
  daily: HistoricalWeatherPoint[];
  summary: HistoricalWeatherSummary;
  range: {
    start: string;
    end: string;
  };
  fetchedAt: string;
}

