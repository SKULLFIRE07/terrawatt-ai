# Backend Integration Guide

## Overview

The TerraWatt AI frontend has been integrated with a FastAPI backend that handles:
- **Geocoding** - Location search and reverse geocoding using OpenStreetMap Nominatim
- **Renewable Energy Predictions** - AI-powered recommendations based on weather, elevation, and climate data

## Backend API Endpoints

### 1. Geocoding Endpoints

#### `POST /api/geocode`
Geocode a location name to coordinates.

**Request:**
```json
{
  "query": "New York City"
}
```

**Response:**
```json
{
  "latitude": 40.7128,
  "longitude": -74.0060,
  "display_name": "New York, NY, USA",
  "precise_address": "New York, New York, United States",
  "success": true
}
```

#### `GET /api/geocode/search?q={query}`
Search for locations (autocomplete).

**Response:**
```json
{
  "results": [
    {
      "latitude": 40.7128,
      "longitude": -74.0060,
      "display_name": "New York, NY",
      "building_name": "Empire State Building",
      "importance": 0.9
    }
  ],
  "success": true
}
```

#### `GET /api/geocode/reverse?lat={lat}&lon={lon}`
Reverse geocode coordinates to address.

**Response:**
```json
{
  "display_name": "123 Main St, New York, NY",
  "precise_address": "123 Main St, Manhattan, New York, NY, 10001, United States",
  "short_address": "123 Main St, New York",
  "success": true
}
```

### 2. Prediction Endpoint

#### `POST /api/predict`
Get renewable energy recommendation for a location.

**Request:**
```json
{
  "latitude": 40.7128,
  "longitude": -74.0060,
  "location_name": "New York City"  // Optional
}
```

**Response:**
```json
{
  "recommended_source": "solar",
  "confidence": 0.85,
  "key_factors": [
    "High solar irradiance",
    "Low rainfall",
    "Moderate elevation"
  ],
  "data_summary": {
    "solar_radiation_w_m2": 450.5,
    "solar_radiation_max": 850.2,
    "solar_kwh_per_day": 10.8,
    "wind_speed_ms": 4.2,
    "wind_speed_max": 8.5,
    "precipitation_mm": 2.5,
    "annual_precipitation": 912.5,
    "temperature_c": 22.5,
    "humidity_percent": 65.0,
    "elevation_m": 10.0
  },
  "latitude": 40.7128,
  "longitude": -74.0060
}
```

## Frontend Integration

### API Client (`src/services/api.ts`)

All backend communication is handled through the API client service:

```typescript
import { geocodeLocation, searchLocations, predictRenewableEnergy } from '../services/api';

// Geocode a location
const location = await geocodeLocation("New York City");

// Search locations (autocomplete)
const results = await searchLocations("New");

// Get renewable energy prediction
const prediction = await predictRenewableEnergy({
  latitude: 40.7128,
  longitude: -74.0060
});
```

### Updated Hooks

#### `useGeocoding` Hook
Now uses backend `/api/geocode/search` endpoint with debounced autocomplete.

**Features:**
- Debounced search (300ms)
- Coordinate parsing support (lat,lon format)
- Autocomplete dropdown

#### `useRenewableRecommendation` Hook
Now uses backend `/api/predict` endpoint instead of client-side calculation.

**Features:**
- Fetches real-time weather data from Open-Meteo
- Gets elevation data from Open-Elevation API
- Returns AI-powered recommendations with confidence scores

### Updated Components

#### `SearchBar` Component
- Auto-searches as user types (debounced)
- Shows autocomplete dropdown
- Uses backend geocoding API

## Environment Variables

### Frontend (`.env.local`)
```env
VITE_CESIUM_ION_TOKEN=your_token_here
VITE_API_BASE_URL=http://localhost:8000
```

### Backend (`backend/.env`)
```env
OPENWEATHER_API_KEY=your_key_here  # Optional, uses Open-Meteo by default
```

## Running the Application

### Option 1: Run Both Together
```bash
npm run dev:all
```

### Option 2: Run Separately

**Terminal 1 - Backend:**
```bash
npm run dev:backend
# Backend runs on http://localhost:8000
```

**Terminal 2 - Frontend:**
```bash
npm run dev
# Frontend runs on http://localhost:5173
```

## Backend Services

The backend uses the following free APIs (no API keys required by default):

1. **OpenStreetMap Nominatim** - Geocoding and reverse geocoding
2. **Open-Meteo** - Weather, solar radiation, wind speed, precipitation
3. **Open-Elevation** - Elevation data

Optional:
- **OpenWeatherMap** - Fallback for temperature/humidity (requires API key)

## Data Flow

1. **User searches location** → Frontend calls `/api/geocode/search`
2. **User selects location** → Frontend calls `/api/predict` with coordinates
3. **Backend fetches data** → Parallel requests to Open-Meteo, Open-Elevation
4. **Backend calculates recommendation** → Uses `recommend_energy()` logic
5. **Frontend displays result** → Shows recommendation with confidence and factors

## Error Handling

The API client includes error handling:
- Network errors are caught and logged
- HTTP errors return user-friendly messages
- Fallback behavior for missing data

## Testing the Backend

You can test the backend API directly:

```bash
# Health check
curl http://localhost:8000/health

# Geocode
curl -X POST http://localhost:8000/api/geocode \
  -H "Content-Type: application/json" \
  -d '{"query": "New York"}'

# Predict
curl -X POST http://localhost:8000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"latitude": 40.7128, "longitude": -74.0060}'
```

## Benefits of Backend Integration

1. **Centralized API Management** - All external API calls handled in one place
2. **Better Error Handling** - Consistent error responses
3. **Rate Limiting** - Can implement rate limiting on backend
4. **Caching** - Can cache API responses
5. **Security** - API keys stay on backend, not exposed to frontend
6. **Scalability** - Backend can be scaled independently

