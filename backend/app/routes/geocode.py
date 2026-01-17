from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, List, Dict
from app.services import geocoding

router = APIRouter()

class GeocodeRequest(BaseModel):
    query: str

@router.post("/geocode")
async def geocode_location_endpoint(request: GeocodeRequest):
    """
    Geocode a location name to get coordinates.
    Returns coordinates for a single location.
    """
    
    try:
        result = await geocoding.geocode_location(request.query, limit=1)
        
        if not result.get("success"):
            raise HTTPException(
                status_code=404,
                detail=f"Location not found: {result.get('error', 'Unknown error')}"
            )
        
        return {
            "latitude": result["latitude"],
            "longitude": result["longitude"],
            "display_name": result["display_name"],
            "success": True
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error geocoding location: {str(e)}")

@router.get("/geocode/search")
async def search_locations(q: str = Query(..., description="Search query")):
    """
    Search for locations (autocomplete) with precise results.
    Returns a list of matching locations sorted by relevance.
    """
    
    try:
        result = await geocoding.geocode_location(q, limit=10)  # Increased limit for better results
        
        if not result.get("success"):
            return {"results": [], "success": False}
        
        results = result.get("results", [])
        
        # Enhanced sorting: prioritize buildings, then by importance
        results.sort(key=lambda x: (
            2 if x.get("class") in ["building", "amenity"] else 1 if x.get("building_name") else 0,
            x.get("importance", 0)
        ), reverse=True)
        
        return {
            "results": results[:8],  # Return top 8 most relevant (increased for better building search)
            "success": True
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error searching locations: {str(e)}")

@router.get("/geocode/reverse")
async def reverse_geocode_location(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude")
):
    """
    Reverse geocode coordinates to get precise address (street, building level).
    """
    from app.services import geocoding
    
    try:
        result = await geocoding.reverse_geocode(lat, lon)
        
        if not result.get("success"):
            raise HTTPException(
                status_code=404,
                detail=f"Could not reverse geocode: {result.get('error', 'Unknown error')}"
            )
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error reverse geocoding: {str(e)}")

