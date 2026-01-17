import { useState, useEffect, useRef, useCallback } from 'react';
import { X, MapPin, Navigation, Map as MapIcon } from 'lucide-react';
import { LocationData } from '../types';
import { loadGoogleMapsScript } from '../utils/loadGoogleMaps';

interface StreetViewProps {
  location: LocationData | null;
  onClose: () => void;
}

export default function StreetView({ location, onClose }: StreetViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const panoramaContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const panoramaRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showStreetView, setShowStreetView] = useState(true);
  const [streetViewAvailable, setStreetViewAvailable] = useState(false);

  // Initialize Street View Panorama
  const initializeStreetViewPanorama = useCallback((loc: LocationData, panoramaData?: any) => {
    if (!panoramaContainerRef.current || !window.google?.maps) {
      console.error('❌ Panorama container or API not available');
      return;
    }

    if (panoramaRef.current) {
      try {
        panoramaContainerRef.current.innerHTML = '';
      } catch (e) {
        console.warn('Error cleaning up panorama:', e);
      }
    }

    try {
      console.log('🌐 Initializing Google Street View Panorama...');

      const position = { lat: loc.latitude, lng: loc.longitude };
      const panoramaPosition = panoramaData?.location?.latLng || position;

      const panorama = new window.google.maps.StreetViewPanorama(
        panoramaContainerRef.current,
        {
          position: panoramaPosition,
          pov: { heading: 34, pitch: 10 },
          zoom: 1,
          visible: true,
          addressControl: false,
          linksControl: true,
          panControl: true,
          enableCloseButton: false,
          showRoadLabels: false,
        }
      );

      panoramaRef.current = panorama;
      console.log('✅ Google Street View Panorama initialized');

      window.google.maps.event.addListenerOnce(panorama, 'status_changed', () => {
        const status = panorama.getStatus();
        if (status === window.google.maps.StreetViewStatus.OK) {
          console.log('✅ Street View Panorama loaded successfully');
          setLoading(false);
          setError(null);
        } else {
          console.warn('⚠️ Street View Panorama status:', status);
          setStreetViewAvailable(false);
          setShowStreetView(false);
          if (!mapRef.current) {
            initializeMap();
          }
        }
      });

      setLoading(false);
    } catch (err: any) {
      console.error('❌ Error initializing Street View Panorama:', err);
      setStreetViewAvailable(false);
      setShowStreetView(false);
      if (!mapRef.current) {
        initializeMap();
      }
    }
  }, []);

  const initializeMap = useCallback(() => {
    if (!mapContainerRef.current || !window.google?.maps) {
      return;
    }

    if (!mapRef.current) {
      try {
        console.log('🗺️ Creating Google Maps instance...');
        
        const center = location 
          ? { lat: location.latitude, lng: location.longitude }
          : { lat: 28.549948, lng: 77.268241 };

        const map = new window.google.maps.Map(mapContainerRef.current, {
          center: center,
          zoom: 15,
          mapTypeControl: true,
          streetViewControl: true,
          fullscreenControl: true,
          zoomControl: true,
          mapTypeId: window.google.maps.MapTypeId.ROADMAP,
        });

        mapRef.current = map;

        if (location) {
          const marker = new window.google.maps.Marker({
            position: { lat: location.latitude, lng: location.longitude },
            map: map,
            title: location.name || `${location.latitude}, ${location.longitude}`,
          });
          markerRef.current = marker;
        }

        window.google.maps.event.addListenerOnce(map, 'tilesloaded', () => {
          console.log('✅ Google Maps tiles loaded');
          setLoading(false);
          setError(null);
        });

        setTimeout(() => {
          setLoading(false);
        }, 2000);

      } catch (err: any) {
        console.error('❌ Error initializing Google Maps:', err);
        setError(`Failed to initialize map: ${err.message || 'Unknown error'}`);
        setLoading(false);
      }
    }
  }, [location]);

  // Check Street View availability
  const checkStreetViewAvailability = useCallback((loc: LocationData) => {
    if (!window.google?.maps) return;

    const streetViewService = new window.google.maps.StreetViewService();
    const position = { lat: loc.latitude, lng: loc.longitude };

    console.log('🔍 Checking Google Street View availability for:', position);

    streetViewService.getPanorama(
      { location: position, radius: 50 },
      (data: any, status: any) => {
        if (status === window.google.maps.StreetViewStatus.OK) {
          console.log('✅ Google Street View available at this location');
          setStreetViewAvailable(true);
          initializeStreetViewPanorama(loc, data);
        } else {
          console.log('⚠️ Google Street View not available at this location:', status);
          setStreetViewAvailable(false);
          setShowStreetView(false);
          initializeMap();
        }
      }
    );
  }, [initializeStreetViewPanorama, initializeMap]);

  // Load Google Maps and initialize
  useEffect(() => {
    if (!location) {
      return;
    }

    const init = async () => {
      try {
        setLoading(true);
        setError(null);

        // Wait for containers
        let attempts = 0;
        while (attempts < 30) {
          if (panoramaContainerRef.current && mapContainerRef.current &&
              document.body.contains(panoramaContainerRef.current) &&
              document.body.contains(mapContainerRef.current)) {
            break;
          }
          await new Promise(resolve => setTimeout(resolve, 100));
          attempts++;
        }

        // Load Google Maps
        await loadGoogleMapsScript();
        console.log('✅ Google Maps ready for Street View');
        
        // Check Street View availability
        if (location) {
          checkStreetViewAvailability(location);
        }
      } catch (error: any) {
        console.error('❌ Error:', error);
        setError(error.message || 'Failed to load');
        setLoading(false);
      }
    };

    init();
  }, [location, checkStreetViewAvailability]);

  // Toggle between Street View and Map
  const toggleView = () => {
    const newShowStreetView = !showStreetView;
    setShowStreetView(newShowStreetView);
    
    if (!location) return;

    if (newShowStreetView) {
      checkStreetViewAvailability(location);
    } else {
      if (!mapRef.current) {
        initializeMap();
      }
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (markerRef.current) {
        try {
          markerRef.current.setMap(null);
        } catch (e) {
          console.warn('Error removing marker:', e);
        }
        markerRef.current = null;
      }
    };
  }, []);

  if (!location) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-lg shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-primary-400" />
            <div>
              <h2 className="text-xl font-bold text-white">
                {location.name || `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleView}
              className="flex items-center gap-2 px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded transition-colors text-white text-sm"
              title={showStreetView ? 'Switch to Map View' : 'Switch to Street View'}
            >
              {showStreetView ? (
                <>
                  <MapIcon className="w-4 h-4" />
                  <span>Map</span>
                </>
              ) : (
                <>
                  <Navigation className="w-4 h-4" />
                  <span>Street View</span>
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-700 rounded transition-colors text-gray-400 hover:text-white"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden relative">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900 z-20">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-400 mx-auto mb-4"></div>
                <p className="text-gray-400">
                  {showStreetView ? 'Loading Google Street View...' : 'Loading Google Maps...'}
                </p>
              </div>
            </div>
          )}

          {error && !loading && (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <MapPin className="w-16 h-16 text-gray-600 mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Not Available</h3>
              <p className="text-gray-400 mb-4">{error}</p>
              <div className="mt-4 text-xs text-gray-500 text-left max-w-md">
                <p>Make sure:</p>
                <ul className="list-disc list-inside mt-2">
                  <li>VITE_GOOGLE_MAPS_API_KEY is set in .env.local</li>
                  <li>You've restarted the dev server after adding the key</li>
                  <li>Your API key is valid and has Maps JavaScript API enabled</li>
                  <li>Billing is enabled in Google Cloud Console</li>
                </ul>
              </div>
            </div>
          )}

          {!error && (
            <div className="w-full h-full min-h-[600px] relative bg-gray-800">
              {/* Google Street View Panorama */}
              <div
                id="street-view-panorama"
                ref={panoramaContainerRef}
                className={`w-full h-full ${showStreetView && streetViewAvailable ? 'block' : 'hidden'}`}
                style={{ 
                  minHeight: '600px', 
                  minWidth: '100%',
                  position: 'relative',
                  display: showStreetView && streetViewAvailable ? 'block' : 'none',
                  visibility: 'visible'
                }}
              />

              {/* Google Maps View */}
              <div
                id="google-maps-container"
                ref={mapContainerRef}
                className={`w-full h-full ${!showStreetView || !streetViewAvailable ? 'block' : 'hidden'}`}
                style={{ 
                  minHeight: '600px', 
                  minWidth: '100%',
                  position: 'relative',
                  display: (!showStreetView || !streetViewAvailable) ? 'block' : 'none',
                  visibility: 'visible'
                }}
              />

              {/* Info message when Street View not available */}
              {showStreetView && !streetViewAvailable && !loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-800/80 z-10">
                  <div className="text-center p-6 bg-gray-900 rounded-lg border border-gray-700 max-w-md">
                    <Navigation className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">Street View Not Available</h3>
                    <p className="text-gray-400 mb-4">
                      Google Street View imagery is not available for this location. Showing Google Maps view instead.
                    </p>
                    <button
                      onClick={toggleView}
                      className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded transition-colors"
                    >
                      View Google Map
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

