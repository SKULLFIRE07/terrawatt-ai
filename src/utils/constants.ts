// API Configuration
export const API_CONFIG = {
  OPENCAGE_BASE_URL: 'https://api.opencagedata.com/geocode/v1/json',
  OPEN_METEO_BASE_URL: 'https://api.open-meteo.com/v1',
  OPENWEATHER_BASE_URL: 'https://api.openweathermap.org/data/2.5',
  NASA_GIBS_BASE_URL: 'https://gibs.earthdata.nasa.gov',
  OPENTOPOGRAPHY_BASE_URL: 'https://cloud.sdsc.edu/v1',
} as const;

// Renewable Energy Constants
export const RENEWABLE_SOURCES = {
  SOLAR: 'solar',
  WIND: 'wind',
  HYDRO: 'hydro',
  BIOMASS: 'biomass',
  GEOTHERMAL: 'geothermal',
} as const;

// Layer Configuration
export const DEFAULT_LAYERS = {
  satellite: true,
  terrain: true,
  solar: false,
  wind: false,
  elevation: false,
  ndvi: false,
  weather: false,
} as const;

// Camera Defaults
export const CAMERA_DEFAULTS = {
  DEFAULT_HEIGHT: 10000,
  FLY_DURATION: 2.0,
  MIN_HEIGHT: 100,
  MAX_HEIGHT: 10000000,
} as const;

