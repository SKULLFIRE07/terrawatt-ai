/**
 * API Client for TerraWatt AI Backend
 * Handles all communication with the FastAPI backend
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

// Log API configuration on module load
console.log('🌐 API Configuration:', {
  API_BASE_URL,
  envVar: import.meta.env.VITE_API_BASE_URL || 'not set (using default)',
});

export interface GeocodeResponse {
  latitude: number;
  longitude: number;
  display_name: string;
  precise_address?: string;
  address_components?: {
    house_number?: string;
    road?: string;
    building?: string;
    suburb?: string;
    city?: string;
    state?: string;
    country?: string;
    postcode?: string;
  };
  success: boolean;
}

export interface GeocodeSearchResult {
  latitude: number;
  longitude: number;
  display_name: string;
  building_name?: string;
  precise_address?: string;
  type?: string;
  class?: string;
  importance?: number;
}

export interface GeocodeSearchResponse {
  results: GeocodeSearchResult[];
  success: boolean;
}

export interface ReverseGeocodeResponse {
  display_name: string;
  precise_address: string;
  short_address: string;
  house_number?: string;
  road?: string;
  suburb?: string;
  district?: string;
  city?: string;
  state?: string;
  country?: string;
  postcode?: string;
  country_code?: string;
  success: boolean;
}

export interface PredictionRequest {
  latitude?: number;
  longitude?: number;
  location_name?: string;
}

export interface PredictionResponse {
  recommended_source: string;
  confidence: number;
  key_factors: string[];
  data_summary: {
    solar_radiation_w_m2: number;
    solar_radiation_max: number;
    solar_kwh_per_day: number;
    wind_speed_ms: number;
    wind_speed_max: number;
    precipitation_mm: number;
    annual_precipitation: number;
    temperature_c: number;
    humidity_percent: number;
    elevation_m: number;
    air_pressure_hpa: number;
  };
  source_scores: {
    solar: number;
    wind: number;
    hydro: number;
    biomass: number;
    mixed: number;
  };
  latitude?: number;
  longitude?: number;
  location_name?: string;
}

/**
 * Geocode a location name to coordinates
 */
export async function geocodeLocation(query: string): Promise<GeocodeResponse> {
  try {
    const url = `${API_BASE_URL}/api/geocode`;
    console.log('🌍 Geocoding location:', url);
    console.log('🌍 Query:', query);
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ query }),
      mode: 'cors', // Explicitly set CORS mode
    });

    console.log('📡 Geocode response status:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Geocode API Error:', errorText);
      let error;
      try {
        error = JSON.parse(errorText);
      } catch {
        error = { detail: errorText || 'Geocoding failed' };
      }
      throw new Error(error.detail || `HTTP ${response.status}: Geocoding failed`);
    }

    const data = await response.json();
    console.log('✅ Geocode result:', data);
    return data;
  } catch (error: any) {
    console.error('❌ Geocoding error:', error);
    console.error('Error details:', {
      message: error.message,
      name: error.name,
      API_BASE_URL,
    });
    
    // Check if it's a network error
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      console.error('🌐 Network error - Backend may not be running!');
      console.error('🌐 Backend should be at:', API_BASE_URL);
      console.error('🌐 Try: npm run dev:backend');
    }
    
    throw error;
  }
}

/**
 * Search for locations (autocomplete)
 */
export async function searchLocations(query: string): Promise<GeocodeSearchResponse> {
  try {
    const url = `${API_BASE_URL}/api/geocode/search?q=${encodeURIComponent(query)}`;
    console.log('🔍 Searching locations:', url);
    console.log('🔍 Full URL:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      mode: 'cors', // Explicitly set CORS mode
    });

    console.log('📡 Response status:', response.status, response.statusText);
    console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ API Error Response:', errorText);
      let error;
      try {
        error = JSON.parse(errorText);
      } catch {
        error = { detail: errorText || 'Location search failed' };
      }
      throw new Error(error.detail || `HTTP ${response.status}: Location search failed`);
    }

    const data = await response.json();
    console.log('✅ Search results:', data);
    console.log('✅ Results count:', data.results?.length || 0);
    return data;
  } catch (error: any) {
    console.error('❌ Location search error:', error);
    console.error('Error details:', {
      message: error.message,
      name: error.name,
      stack: error.stack,
      API_BASE_URL,
    });
    
    // Check if it's a network error
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      console.error('🌐 Network error - is the backend running?');
      console.error('🌐 Backend should be at:', API_BASE_URL);
    }
    
    return { results: [], success: false };
  }
}

/**
 * Reverse geocode coordinates to address
 */
export async function reverseGeocode(lat: number, lon: number): Promise<ReverseGeocodeResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/geocode/reverse?lat=${lat}&lon=${lon}`
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Reverse geocoding failed');
    }

    return await response.json();
  } catch (error: any) {
    console.error('Reverse geocoding error:', error);
    throw error;
  }
}

/**
 * Get renewable energy prediction for a location
 */
export async function predictRenewableEnergy(
  request: PredictionRequest
): Promise<PredictionResponse> {
  try {
    console.log('🌐 Calling prediction API:', `${API_BASE_URL}/api/predict`, request);
    const response = await fetch(`${API_BASE_URL}/api/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(request),
      mode: 'cors',
    });

    console.log('📡 Prediction response status:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Prediction API Error:', errorText);
      let error;
      try {
        error = JSON.parse(errorText);
      } catch {
        error = { detail: errorText || 'Prediction failed' };
      }
      throw new Error(error.detail || `HTTP ${response.status}: Prediction failed`);
    }

    const data = await response.json();
    console.log('✅ Prediction result:', data);
    return data;
  } catch (error: any) {
    console.error('❌ Prediction error:', error);
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      console.error('🌐 Network error - Backend may not be running!');
      console.error('🌐 Backend should be at:', API_BASE_URL);
      throw new Error('Backend server is not responding. Please ensure the backend is running.');
    }
    throw error;
  }
}

/**
 * Check if backend is healthy
 */
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch (error) {
    console.warn('Backend health check failed:', error);
    return false;
  }
}

