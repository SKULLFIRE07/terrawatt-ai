import httpx
from typing import Dict

async def fetch_elevation_data(latitude: float, longitude: float) -> Dict:
    """
    Fetch elevation data from Open-Elevation API (free, no API key required)
    """
    url = "https://api.open-elevation.com/api/v1/lookup"
    payload = {
        "locations": [{"latitude": latitude, "longitude": longitude}]
    }
    
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(url, json=payload)
            response.raise_for_status()
            data = response.json()
            
            if not data or "results" not in data:
                raise ValueError("Invalid response from Open-Elevation API")
            
            results = data.get("results", [])
            if results and len(results) > 0:
                elevation = results[0].get("elevation")
                if elevation is not None:
                    return {
                        "elevation": float(elevation),  # meters
                        "success": True
                    }
            
            return {
                "elevation": 0,
                "success": False,
                "error": "No elevation data found in response"
            }
    except httpx.TimeoutException:
        return {
            "elevation": 0,
            "success": False,
            "error": "Request timeout"
        }
    except httpx.HTTPStatusError as e:
        return {
            "elevation": 0,
            "success": False,
            "error": f"HTTP error: {e.response.status_code}"
        }
    except Exception as e:
        return {
            "elevation": 0,
            "success": False,
            "error": str(e)
        }

