import asyncio
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.services import open_meteo, openweather, elevation, geocoding
from app.utils.logic import recommend_energy

router = APIRouter()

class LocationRequest(BaseModel):
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location_name: Optional[str] = None

class PredictionResponse(BaseModel):
    recommended_source: str
    confidence: float
    key_factors: list[str]
    data_summary: dict
    source_scores: dict
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location_name: Optional[str] = None

@router.post("/predict", response_model=PredictionResponse)
async def predict_energy_source(request: LocationRequest):
    """
    Predict the best renewable energy source for a given location.
    Accepts either location_name or latitude/longitude coordinates.
    """
    try:
        latitude = request.latitude
        longitude = request.longitude
        
        # If location name is provided, geocode it first
        if request.location_name:
            geocode_result = await geocoding.geocode_location(request.location_name)
            if not geocode_result.get("success"):
                raise HTTPException(
                    status_code=400, 
                    detail=f"Could not find location: {geocode_result.get('error', 'Unknown error')}"
                )
            latitude = geocode_result["latitude"]
            longitude = geocode_result["longitude"]
        
        # Validate that we have coordinates
        if latitude is None or longitude is None:
            raise HTTPException(
                status_code=400, 
                detail="Please provide either location_name or both latitude and longitude"
            )
        
        # Validate coordinates
        if not (-90 <= latitude <= 90) or not (-180 <= longitude <= 180):
            raise HTTPException(status_code=400, detail="Invalid coordinates")
        
        # Fetch data from all APIs in parallel
        meteo_data, weather_data, elevation_data = await asyncio.gather(
            open_meteo.fetch_open_meteo_data(latitude, longitude),
            openweather.fetch_openweather_data(latitude, longitude),
            elevation.fetch_elevation_data(latitude, longitude)
        )
        
        # Validate we got real data from Open-Meteo (primary source)
        if not meteo_data.get("success"):
            raise HTTPException(
                status_code=503,
                detail=f"Failed to fetch weather data: {meteo_data.get('error', 'Unknown error')}"
            )
        
        # Use Open-Meteo temperature/humidity if available, otherwise fallback to OpenWeatherMap
        # Open-Meteo is free and doesn't require API key, so prefer it
        temperature = meteo_data.get("temperature")
        humidity = meteo_data.get("humidity")
        
        # Fallback to OpenWeatherMap only if Open-Meteo doesn't have it
        if temperature is None:
            temperature = weather_data.get("temperature")
        if humidity is None:
            humidity = weather_data.get("humidity")
        air_pressure = weather_data.get("pressure") if weather_data else None
        
        # Final fallback - if still None, raise error (don't use fake data)
        if temperature is None or humidity is None:
            raise HTTPException(
                status_code=503,
                detail="Unable to fetch temperature/humidity data from any source"
            )
        
        # Combine all data - use real API data only
        combined_data = {
            "latitude": latitude,
            "longitude": longitude,
            "solar_radiation": meteo_data.get("solar_radiation", 0),
            "solar_radiation_w_m2": meteo_data.get("solar_radiation", 0),
            "solar_radiation_max": meteo_data.get("solar_radiation_max", 0),
            "solar_kwh_per_day": meteo_data.get("solar_kwh_per_day", 0),
            "wind_speed": meteo_data.get("wind_speed", 0),
            "wind_speed_ms": meteo_data.get("wind_speed", 0),
            "wind_speed_max": meteo_data.get("wind_speed_max", 0),
            "precipitation": meteo_data.get("precipitation", 0),
            "precipitation_mm": meteo_data.get("precipitation", 0),
            "annual_precipitation": meteo_data.get("annual_precipitation", 0),
            "temperature": temperature,
            "temperature_c": temperature,
            "humidity": humidity,
            "humidity_percent": humidity,
            "air_pressure": air_pressure or 1013.25,
            "elevation": elevation_data.get("elevation", 0),
            "elevation_m": elevation_data.get("elevation", 0),
        }
        
        # Validate we have real data (not zeros for critical metrics)
        if combined_data["solar_radiation"] == 0 and combined_data["wind_speed"] == 0:
            raise HTTPException(
                status_code=503,
                detail="Received invalid data from weather APIs. Please try again."
            )
        
        # Get recommendation
        recommended_source, confidence, key_factors, source_scores = recommend_energy(combined_data)
        
        # Prepare data summary with all available data
        data_summary = {
            "solar_radiation_w_m2": round(combined_data["solar_radiation"], 2),
            "solar_radiation_max": round(meteo_data.get("solar_radiation_max", 0), 2),
            "solar_kwh_per_day": round(combined_data["solar_kwh_per_day"], 2),
            "wind_speed_ms": round(combined_data["wind_speed"], 2),
            "wind_speed_max": round(meteo_data.get("wind_speed_max", 0), 2),
            "precipitation_mm": round(combined_data["precipitation"], 2),
            "annual_precipitation": round(meteo_data.get("annual_precipitation", 0), 2),
            "temperature_c": round(combined_data["temperature"], 2),
            "humidity_percent": round(combined_data["humidity"], 2),
            "air_pressure_hpa": round(combined_data["air_pressure"], 2),
            "elevation_m": round(combined_data["elevation"], 2)
        }
        
        return PredictionResponse(
            recommended_source=recommended_source,
            confidence=round(confidence, 2),
            key_factors=key_factors,
            data_summary=data_summary,
            source_scores={source: round(score, 2) for source, score in source_scores.items()},
            latitude=latitude,
            longitude=longitude,
            location_name=request.location_name if request.location_name else None
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing request: {str(e)}")

