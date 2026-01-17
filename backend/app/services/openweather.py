import httpx
import os
from typing import Dict, Optional

async def fetch_openweather_data(latitude: float, longitude: float) -> Dict:
    """
    Fetch temperature and humidity from OpenWeatherMap API (optional fallback)
    Note: Requires API key in environment variable OPENWEATHER_API_KEY
    If not available, returns None values (Open-Meteo will be used instead)
    """
    api_key = os.getenv("OPENWEATHER_API_KEY", "")
    
    if not api_key:
        # Return None to indicate we should use Open-Meteo data instead
        return {
            "temperature": None,
            "humidity": None,
            "success": False,
            "error": "API key not configured - using Open-Meteo data instead"
        }
    
    url = "https://api.openweathermap.org/data/2.5/weather"
    params = {
        "lat": latitude,
        "lon": longitude,
        "appid": api_key,
        "units": "metric"
    }
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            
            if not data or "main" not in data:
                raise ValueError("Invalid response from OpenWeatherMap API")
            
            main = data.get("main", {})
            temp = main.get("temp")
            humidity = main.get("humidity")
            
            # Validate we got real data
            if temp is None or humidity is None:
                raise ValueError("Missing temperature or humidity data")
            
            return {
                "temperature": float(temp),
                "humidity": float(humidity),
                "pressure": main.get("pressure", 1013.25),
                "success": True
            }
    except httpx.HTTPStatusError as e:
        return {
            "temperature": None,
            "humidity": None,
            "success": False,
            "error": f"HTTP error: {e.response.status_code}"
        }
    except Exception as e:
        return {
            "temperature": None,
            "humidity": None,
            "success": False,
            "error": str(e)
        }

