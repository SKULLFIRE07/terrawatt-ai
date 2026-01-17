import { useState, useCallback, useRef } from 'react';
import { LocationData } from '../types';

// Declare Google Maps types
declare global {
  interface Window {
    google: any;
  }
}

export function useGeocoding() {
  const [results, setResults] = useState<LocationData[]>([]);
  const [loading, setLoading] = useState(false);
  const debounceTimeout = useRef<NodeJS.Timeout>();
  const geocoderRef = useRef<any>(null);
  const autocompleteServiceRef = useRef<any>(null);

  // Initialize Google Maps services
  const initializeServices = useCallback(() => {
    if (window.google?.maps && !geocoderRef.current) {
      geocoderRef.current = new window.google.maps.Geocoder();
      autocompleteServiceRef.current = new window.google.maps.places.AutocompleteService();
      console.log('✅ Google Maps Geocoding services initialized');
    }
  }, []);

  const search = useCallback(async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    // Check if Google Maps is loaded
    if (!window.google?.maps?.places) {
      console.warn('⚠️ Google Maps Places API not loaded yet');
      setLoading(false);
      return;
    }

    initializeServices();

    // Clear previous timeout
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    // Check if query is coordinates
    const coords = parseCoordinates(query);
    if (coords) {
      setResults([coords]);
      setLoading(false);
      return;
    }

    // Debounce the search
    debounceTimeout.current = setTimeout(async () => {
      if (!autocompleteServiceRef.current) {
        console.warn('⚠️ Google Maps Autocomplete not available. Make sure VITE_GOOGLE_MAPS_API_KEY is set.');
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        console.log('🔍 Google Places Autocomplete:', query);
        
        autocompleteServiceRef.current.getPlacePredictions(
          { 
            input: query,
            types: ['geocode', 'establishment'] // Focus on locations
          },
          async (predictions: any, status: any) => {
            console.log('📡 Autocomplete response - Status:', status, 'Predictions:', predictions?.length || 0);
            
            if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions && predictions.length > 0) {
              console.log('✅ Autocomplete predictions:', predictions.length);
              
              // Geocode each prediction to get coordinates
              const geocodePromises = predictions.slice(0, 5).map((prediction: any) => 
                new Promise<LocationData | null>((resolve) => {
                  if (!geocoderRef.current) {
                    console.warn('⚠️ Geocoder not initialized');
                    resolve(null);
                    return;
                  }

                  geocoderRef.current.geocode(
                    { placeId: prediction.place_id },
                    (geoResults: any, geoStatus: any) => {
                      if (geoStatus === 'OK' && geoResults && geoResults[0]) {
                        const result = geoResults[0];
                        const location: LocationData = {
                          name: prediction.description,
                          latitude: result.geometry.location.lat(),
                          longitude: result.geometry.location.lng(),
                          country: result.address_components?.find((c: any) => 
                            c.types.includes('country')
                          )?.long_name || '',
                        };
                        console.log('✅ Geocoded location:', location.name);
                        resolve(location);
                      } else {
                        console.warn('⚠️ Geocode failed for place:', prediction.description, 'Status:', geoStatus);
                        resolve(null);
                      }
                    }
                  );
                })
              );

              const locations = await Promise.all(geocodePromises);
              const validLocations = locations.filter((l): l is LocationData => l !== null);
              console.log('✅ Valid locations found:', validLocations.length);
              setResults(validLocations);
              setLoading(false);
            } else {
              console.warn('⚠️ Autocomplete status:', status, 'No predictions');
              setResults([]);
              setLoading(false);
            }
          }
        );
      } catch (error: any) {
        console.error('❌ Google Places error:', error);
        setResults([]);
        setLoading(false);
      }
    }, 300); // 300ms debounce
  }, [initializeServices]);

  const geocode = useCallback(async (query: string): Promise<LocationData | null> => {
    initializeServices();

    // Check if query is coordinates
    const coords = parseCoordinates(query);
    if (coords) {
      return coords;
    }

    if (!geocoderRef.current) {
      console.warn('⚠️ Google Maps Geocoder not available. Make sure VITE_GOOGLE_MAPS_API_KEY is set.');
      return null;
    }

    try {
      console.log('🌍 Google Geocoding:', query);
      setLoading(true);
      
      return new Promise((resolve) => {
        geocoderRef.current.geocode({ address: query }, (results: any, status: any) => {
          setLoading(false);
          
          if (status === 'OK' && results[0]) {
            const result = results[0];
            console.log('✅ Geocode result:', result);
            
            const location: LocationData = {
              name: result.formatted_address,
              latitude: result.geometry.location.lat(),
              longitude: result.geometry.location.lng(),
              country: result.address_components?.find((c: any) => 
                c.types.includes('country')
              )?.long_name || '',
            };
            resolve(location);
          } else {
            console.warn('⚠️ Geocode status:', status);
            resolve(null);
          }
        });
      });
    } catch (error: any) {
      console.error('❌ Google Geocoding error:', error);
      setLoading(false);
      return null;
    }
  }, [initializeServices]);

  return {
    results,
    loading,
    search,
    geocode,
  };
}

// Helper function to parse coordinate strings
function parseCoordinates(query: string): LocationData | null {
  // Try to parse "lat,lon" or "lat, lon" format
  const match = query.match(/(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/);
  if (match) {
    const lat = parseFloat(match[1]);
    const lon = parseFloat(match[2]);
    
    // Validate coordinates
    if (lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
      return {
        latitude: lat,
        longitude: lon,
        name: `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`,
      };
    }
  }
  return null;
}
