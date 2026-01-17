import httpx
from typing import Dict, Optional, Tuple

async def geocode_location(location_name: str, limit: int = 1) -> Dict:
    """
    Geocode a location name to coordinates using OpenStreetMap Nominatim API.
    Enhanced for maximum precision like Google Maps - handles building names, landmarks, etc.
    Returns latitude and longitude for the given location name.
    """
    url = "https://nominatim.openstreetmap.org/search"
    
    # Enhanced parameters for better building/landmark search
    params = {
        "q": location_name,
        "format": "json",
        "limit": limit * 2 if limit > 1 else limit,  # Get more results for better filtering
        "addressdetails": 1,
        "extratags": 1,  # Get extra tags for better precision
        "namedetails": 1,  # Get name details (important for building names)
        "accept-language": "en",  # Prefer English names
        "dedupe": 1,  # Deduplicate results
        "polygon_geojson": 0  # Don't need polygon data
    }
    
    headers = {
        "User-Agent": "RenewableEnergyRecommender/1.0",  # Required by Nominatim
        "Accept-Language": "en"
    }
    
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.get(url, params=params, headers=headers)
            response.raise_for_status()
            data = response.json()
            
            # If no results, try with different search approach (remove common words, try as landmark)
            if not data or len(data) == 0:
                # Try searching as a named place/landmark
                params_landmark = params.copy()
                params_landmark["q"] = f"{location_name} building"
                try:
                    response_landmark = await client.get(url, params=params_landmark, headers=headers)
                    if response_landmark.status_code == 200:
                        data_landmark = response_landmark.json()
                        if data_landmark and len(data_landmark) > 0:
                            data = data_landmark
                except:
                    pass
            
            if data and len(data) > 0:
                if limit == 1:
                    result = data[0]
                    lat = float(result.get("lat", 0))
                    lon = float(result.get("lon", 0))
                    display_name = result.get("display_name", location_name)
                    address = result.get("address", {})
                    
                    # Build precise address components
                    precise_components = {
                        "house_number": address.get("house_number"),
                        "road": address.get("road"),
                        "suburb": address.get("suburb") or address.get("neighbourhood"),
                        "city": address.get("city") or address.get("town") or address.get("village"),
                        "state": address.get("state"),
                        "country": address.get("country"),
                        "postcode": address.get("postcode")
                    }
                    
                    return {
                        "latitude": lat,
                        "longitude": lon,
                        "display_name": display_name,
                        "precise_address": ", ".join([v for v in precise_components.values() if v]),
                        "address_components": precise_components,
                        "type": result.get("type", ""),
                        "importance": result.get("importance", 0),
                        "success": True
                    }
                else:
                    # Return multiple results for autocomplete with enhanced data
                    results = []
                    for item in data:
                        address = item.get("address", {})
                        extratags = item.get("extratags", {})
                        namedetails = item.get("namedetails", {})
                        
                        # Get building name from various sources - enhanced extraction
                        # Try multiple fields in order of preference
                        building_name = None
                        
                        # First try namedetails (most reliable for named places)
                        if namedetails:
                            building_name = (
                                namedetails.get("name:en") or 
                                namedetails.get("name") or
                                namedetails.get("alt_name")
                            )
                        
                        # Then try extratags
                        if not building_name and extratags:
                            building_name = (
                                extratags.get("name") or
                                extratags.get("name:en") or
                                extratags.get("alt_name")
                            )
                        
                        # Then try top-level name field
                        if not building_name:
                            building_name = item.get("name")
                        
                        # Then try address fields
                        if not building_name:
                            building_name = (
                                address.get("building") or
                                address.get("amenity") or
                                address.get("shop") or
                                address.get("tourism") or
                                address.get("leisure")
                            )
                        
                        # If still no building name but it's a building type, use display_name
                        if not building_name and item.get("class") in ["building", "amenity", "tourism", "leisure", "shop"]:
                            # Extract first part of display_name as building name
                            display_name_parts = item.get("display_name", "").split(",")
                            if display_name_parts:
                                building_name = display_name_parts[0].strip()
                        
                        precise_components = {
                            "house_number": address.get("house_number"),
                            "road": address.get("road"),
                            "building": building_name or address.get("building"),
                            "suburb": address.get("suburb") or address.get("neighbourhood"),
                            "city": address.get("city") or address.get("town") or address.get("village"),
                            "state": address.get("state"),
                            "country": address.get("country")
                        }
                        
                        # Build display name prioritizing building name
                        display_parts = []
                        if building_name:
                            display_parts.append(building_name)
                        if address.get("road"):
                            display_parts.append(address["road"])
                        if address.get("city") or address.get("town"):
                            display_parts.append(address.get("city") or address.get("town"))
                        
                        display_name = item.get("display_name", "")
                        if display_parts:
                            display_name = ", ".join(display_parts) + (f" ({display_name})" if display_name and display_name != ", ".join(display_parts) else "")
                        
                        results.append({
                            "latitude": float(item.get("lat", 0)),
                            "longitude": float(item.get("lon", 0)),
                            "display_name": display_name,
                            "building_name": building_name,
                            "precise_address": ", ".join([v for v in precise_components.values() if v]),
                            "type": item.get("type", ""),
                            "class": item.get("class", ""),  # e.g., "building", "amenity"
                            "importance": item.get("importance", 0),
                            "address_components": precise_components
                        })
                    
                    # Enhanced sorting: prioritize buildings with names, then by importance
                    results.sort(key=lambda x: (
                        3 if x.get("building_name") and x.get("class") in ["building", "amenity", "tourism", "leisure"] else
                        2 if x.get("class") in ["building", "amenity", "tourism", "leisure"] else
                        1 if x.get("building_name") else 0,
                        x.get("importance", 0)
                    ), reverse=True)
                    
                    return {
                        "results": results[:limit] if limit > 1 else results,
                        "success": True
                    }
            else:
                return {
                    "latitude": None,
                    "longitude": None,
                    "display_name": None,
                    "success": False,
                    "error": "Location not found"
                }
    except Exception as e:
        return {
            "latitude": None,
            "longitude": None,
            "display_name": None,
            "success": False,
            "error": str(e)
        }

async def reverse_geocode(latitude: float, longitude: float) -> Dict:
    """
    Reverse geocode coordinates to get precise location name (street, building level).
    Enhanced for Google Maps-level precision.
    Returns detailed address information.
    """
    url = "https://nominatim.openstreetmap.org/reverse"
    params = {
        "lat": latitude,
        "lon": longitude,
        "format": "json",
        "addressdetails": 1,
        "extratags": 1,
        "namedetails": 1,
        "zoom": 18,  # Maximum zoom for building-level precision
        "accept-language": "en"
    }
    
    headers = {
        "User-Agent": "RenewableEnergyRecommender/1.0",
        "Accept-Language": "en"
    }
    
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.get(url, params=params, headers=headers)
            response.raise_for_status()
            data = response.json()
            
            address = data.get("address", {})
            display_name = data.get("display_name", "")
            
            # Build precise address with all components
            address_parts = []
            if address.get("house_number"):
                address_parts.append(address["house_number"])
            if address.get("road") or address.get("street"):
                address_parts.append(address.get("road") or address.get("street"))
            if address.get("suburb") or address.get("neighbourhood") or address.get("residential"):
                address_parts.append(address.get("suburb") or address.get("neighbourhood") or address.get("residential"))
            if address.get("city_district") or address.get("district"):
                address_parts.append(address.get("city_district") or address.get("district"))
            if address.get("city") or address.get("town") or address.get("village"):
                address_parts.append(address.get("city") or address.get("town") or address.get("village"))
            if address.get("state") or address.get("region"):
                address_parts.append(address.get("state") or address.get("region"))
            if address.get("postcode"):
                address_parts.append(address["postcode"])
            if address.get("country"):
                address_parts.append(address["country"])
            
            # Build short address (house + road + city)
            short_address_parts = []
            if address.get("house_number"):
                short_address_parts.append(address["house_number"])
            if address.get("road") or address.get("street"):
                short_address_parts.append(address.get("road") or address.get("street"))
            if address.get("city") or address.get("town"):
                short_address_parts.append(address.get("city") or address.get("town"))
            
            return {
                "display_name": display_name,
                "precise_address": ", ".join(address_parts) if address_parts else display_name,
                "short_address": ", ".join(short_address_parts) if short_address_parts else display_name,
                "house_number": address.get("house_number"),
                "road": address.get("road") or address.get("street"),
                "suburb": address.get("suburb") or address.get("neighbourhood") or address.get("residential"),
                "district": address.get("city_district") or address.get("district"),
                "city": address.get("city") or address.get("town") or address.get("village"),
                "state": address.get("state") or address.get("region"),
                "country": address.get("country"),
                "postcode": address.get("postcode"),
                "country_code": address.get("country_code", "").upper(),
                "success": True
            }
    except Exception as e:
        return {
            "display_name": None,
            "precise_address": None,
            "success": False,
            "error": str(e)
        }

