import httpx
from typing import Dict, Optional

async def fetch_open_meteo_data(latitude: float, longitude: float) -> Dict:
    """
    Fetch solar radiation, wind speed, precipitation, temperature, and humidity from Open-Meteo API
    This is a free API that doesn't require an API key
    """
    base_url = "https://api.open-meteo.com/v1/forecast"
    
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            # Get all available weather data in one call
            # Note: surface_solar_radiation is not available in forecast, use shortwave_radiation instead
            params = {
                "latitude": latitude,
                "longitude": longitude,
                "hourly": "temperature_2m,relativehumidity_2m,windspeed_10m,precipitation,shortwave_radiation",
                "forecast_days": 7,
                "timezone": "auto"
            }
            
            response = await client.get(base_url, params=params)
            response.raise_for_status()
            data = response.json()
            
            if not data or "hourly" not in data:
                raise ValueError("Invalid response from Open-Meteo API")
            
            hourly = data.get("hourly", {})
            # Use shortwave_radiation as proxy for solar radiation (W/m²)
            solar_radiation = hourly.get("shortwave_radiation", [])
            wind_speed = hourly.get("windspeed_10m", [])
            precipitation = hourly.get("precipitation", [])
            temperature = hourly.get("temperature_2m", [])
            humidity = hourly.get("relativehumidity_2m", [])
            
            # Filter out None values and calculate averages
            valid_solar = [x for x in solar_radiation if x is not None and x >= 0]
            valid_wind = [x for x in wind_speed if x is not None and x >= 0]
            valid_precip = [x for x in precipitation if x is not None and x >= 0]
            valid_temp = [x for x in temperature if x is not None]
            valid_humidity = [x for x in humidity if x is not None and 0 <= x <= 100]
            
            # Calculate averages
            avg_solar = sum(valid_solar) / len(valid_solar) if valid_solar else None
            avg_wind = sum(valid_wind) / len(valid_wind) if valid_wind else None
            avg_precipitation = sum(valid_precip) / len(valid_precip) if valid_precip else None
            avg_temperature = sum(valid_temp) / len(valid_temp) if valid_temp else None
            avg_humidity = sum(valid_humidity) / len(valid_humidity) if valid_humidity else None
            
            # Calculate max values
            max_solar = max(valid_solar) if valid_solar else None
            max_wind = max(valid_wind) if valid_wind else None
            
            # Convert solar radiation from W/m² to kWh/m²/day
            solar_kwh_per_day = (avg_solar * 24) / 1000 if avg_solar else None
            
            # Calculate annual precipitation estimate
            annual_precipitation = (avg_precipitation * 365) if avg_precipitation else None
            
            # Validate we got real data
            if avg_solar is None or avg_wind is None:
                raise ValueError("Missing critical weather data from API")
            
            return {
                "solar_radiation": round(avg_solar, 2) if avg_solar else 0,
                "solar_radiation_max": round(max_solar, 2) if max_solar else 0,
                "solar_kwh_per_day": round(solar_kwh_per_day, 2) if solar_kwh_per_day else 0,
                "wind_speed": round(avg_wind, 2) if avg_wind else 0,
                "wind_speed_max": round(max_wind, 2) if max_wind else 0,
                "precipitation": round(avg_precipitation, 2) if avg_precipitation else 0,
                "annual_precipitation": round(annual_precipitation, 2) if annual_precipitation else 0,
                "temperature": round(avg_temperature, 2) if avg_temperature else None,
                "humidity": round(avg_humidity, 2) if avg_humidity else None,
                "success": True,
                "data_points": len(valid_solar)
            }
    except httpx.TimeoutException:
        return {
            "solar_radiation": 0,
            "solar_kwh_per_day": 0,
            "wind_speed": 0,
            "precipitation": 0,
            "temperature": None,
            "humidity": None,
            "success": False,
            "error": "Request timeout"
        }
    except httpx.HTTPStatusError as e:
        return {
            "solar_radiation": 0,
            "solar_kwh_per_day": 0,
            "wind_speed": 0,
            "precipitation": 0,
            "temperature": None,
            "humidity": None,
            "success": False,
            "error": f"HTTP error {e.response.status_code}: {e.response.text[:200]}"
        }
    except Exception as e:
        return {
            "solar_radiation": 0,
            "solar_kwh_per_day": 0,
            "wind_speed": 0,
            "precipitation": 0,
            "temperature": None,
            "humidity": None,
            "success": False,
            "error": str(e)
        }

