import { useState, useEffect } from 'react';
import { MapPin, Crosshair } from 'lucide-react';
import EarthViewer from './components/EarthViewer';
import Sidebar from './components/Sidebar';
import SearchBar from './components/SearchBar';
import LayerToggle from './components/LayerToggle';
import TimeSlider from './components/TimeSlider';
import WeatherAnimation from './components/WeatherAnimation';
import StreetView from './components/StreetView';
import HUDPanel from './components/HUDPanel';
import MiniMap from './components/MiniMap';
import EarthAnimations from './components/EarthAnimations';
import CoordinateDisplay from './components/CoordinateDisplay';
import { LocationData } from './types';
import { loadGoogleMapsScript } from './utils/loadGoogleMaps';

function App() {
  console.log('🎯 App component rendering...');
  
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [streetViewOpen, setStreetViewOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [layers, setLayers] = useState({
    satellite: true,
    terrain: true,
    solar: false,
    wind: false,
    elevation: false,
    ndvi: false,
    weather: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [renderError, setRenderError] = useState<string | null>(null);

  useEffect(() => {
    console.log('📱 App useEffect running...');
    
    try {
      let cesiumLoaded = false;
      let googleMapsLoaded = false;

      const checkReady = () => {
        if (cesiumLoaded && googleMapsLoaded) {
          console.log('✅ All systems ready!');
          setIsLoading(false);
        }
      };

      // Check if Cesium is loaded
      const checkCesium = setInterval(() => {
        if (typeof window !== 'undefined' && (window as any).Cesium) {
          console.log('✅ Cesium found!');
          cesiumLoaded = true;
          clearInterval(checkCesium);
          checkReady();
        }
      }, 100);

      // Load Google Maps
      loadGoogleMapsScript()
        .then(() => {
          console.log('✅ Google Maps loaded successfully!');
          googleMapsLoaded = true;
          checkReady();
        })
        .catch((error) => {
          console.error('❌ Failed to load Google Maps:', error);
          // Continue anyway - show app without Google Maps
          googleMapsLoaded = true;
          checkReady();
        });

      // Timeout after 5 seconds - show app anyway
      setTimeout(() => {
        console.log('⏱️ Timeout reached, showing app');
        clearInterval(checkCesium);
        setIsLoading(false);
      }, 5000);

      return () => {
        clearInterval(checkCesium);
      };
    } catch (error: any) {
      console.error('❌ Error in App useEffect:', error);
      setRenderError(error.message);
      setIsLoading(false);
    }
  }, []);

  if (renderError) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900 text-white p-8">
        <div className="text-center max-w-2xl">
          <h1 className="text-2xl font-bold mb-4 text-red-400">Render Error</h1>
          <p className="text-gray-300 mb-4">{renderError}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-primary-600 hover:bg-primary-700 px-6 py-2 rounded-lg"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-700 mx-auto"></div>
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary-500 mx-auto absolute top-0 left-1/2 -translate-x-1/2"></div>
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold gradient-text">TerraWatt AI</h1>
            <p className="text-sm text-gray-400">Initializing 3D Earth Engine...</p>
          </div>
          <div className="flex gap-2 justify-center">
            <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
          </div>
        </div>
      </div>
    );
  }
  
  console.log('✅ App rendering main content...');

  return (
    <div className="relative w-full h-full">
      {/* Animated Background Grid */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-15">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(59, 130, 246, 0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.15) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
          animation: 'gridMove 20s linear infinite'
        }}></div>
        {/* Diagonal lines overlay */}
        <div className="absolute inset-0" style={{
          backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 50px, rgba(139, 92, 246, 0.05) 50px, rgba(139, 92, 246, 0.05) 51px)',
          animation: 'gridMove 30s linear infinite reverse'
        }}></div>
      </div>

      {/* Scanline Overlay */}
      <div className="absolute inset-0 z-0 scanlines pointer-events-none opacity-25"></div>

      {/* Vignette Effect */}
      <div className="absolute inset-0 z-0 pointer-events-none" style={{
        background: 'radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.4) 100%)'
      }}></div>

      <EarthViewer
        selectedLocation={selectedLocation}
        onLocationSelect={setSelectedLocation}
        layers={layers}
        currentTime={currentTime}
      />

      {/* Earth Animations Layer */}
      <EarthAnimations selectedLocation={selectedLocation} />

      {/* Coordinate Display */}
      {selectedLocation && (
        <CoordinateDisplay 
          latitude={selectedLocation.latitude} 
          longitude={selectedLocation.longitude} 
        />
      )}

      {/* Radar Sweep on Location Select */}
      {selectedLocation && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
          <div className="relative w-48 h-48">
            {/* Outer ring */}
            <div className="absolute inset-0 border-2 border-primary-500/40 rounded-full"></div>
            
            {/* Middle ring */}
            <div className="absolute inset-4 border-2 border-primary-500/30 rounded-full animate-pulse"></div>
            
            {/* Inner ring */}
            <div className="absolute inset-8 border-2 border-primary-500/20 rounded-full" style={{ animation: 'pulse 2s ease-in-out infinite reverse' }}></div>
            
            {/* Radar sweep */}
            <div className="absolute inset-0 radar-sweep rounded-full"></div>
            
            {/* Crosshair */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <Crosshair className="w-8 h-8 text-primary-400 animate-pulse" />
              <div className="absolute inset-0 bg-primary-400/50 rounded-full ping"></div>
              <div className="absolute inset-0 bg-primary-400/30 rounded-full ring"></div>
            </div>

            {/* Corner markers */}
            <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-primary-400"></div>
            <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-primary-400"></div>
            <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-primary-400"></div>
            <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-primary-400"></div>
          </div>
        </div>
      )}
      
      {/* HUD Panels - Left Side */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-4 max-w-md">
        <HUDPanel title="SEARCH" cornerColor="primary">
          <SearchBar onLocationSelect={setSelectedLocation} />
        </HUDPanel>
        
        <HUDPanel title="LAYERS" cornerColor="purple">
          <LayerToggle layers={layers} onLayersChange={setLayers} />
        </HUDPanel>
        
        <HUDPanel title="TIME CONTROL" cornerColor="success">
          <TimeSlider onTimeChange={setCurrentTime} />
        </HUDPanel>
      </div>

      {/* Floating Status Indicator - Top Right */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-4">
        <div className="glass-strong rounded-xl px-4 py-2 border border-primary-500/30 flex items-center gap-3">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-[0_0_10px_rgba(74,222,128,0.5)]"></div>
          <span className="text-xs font-mono text-gray-400 uppercase">LIVE</span>
        </div>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="glass neon-glow-hover text-white px-5 py-3 rounded-xl shadow-2xl transition-all duration-300 hover:scale-105 float ripple tech-border"
        >
          <span className="font-mono font-bold gradient-text text-sm">
            {sidebarOpen ? '← CLOSE' : 'DATA →'}
          </span>
        </button>
      </div>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        location={selectedLocation}
        onStreetViewClick={() => setStreetViewOpen(true)}
      />

      {layers.weather && (
        <WeatherAnimation location={selectedLocation} enabled={layers.weather} />
      )}

      {/* Street View Modal */}
      {streetViewOpen && selectedLocation && (
        <StreetView
          location={selectedLocation}
          onClose={() => setStreetViewOpen(false)}
        />
      )}

      {/* Street View Button - HUD Style */}
      {selectedLocation && !streetViewOpen && (
        <div className="absolute bottom-8 left-4 z-50">
          <HUDPanel cornerColor="warning">
            <button
              onClick={() => {
                console.log('📍 Street View button clicked');
                setStreetViewOpen(true);
              }}
              className="relative bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-4 rounded-xl shadow-2xl transition-all duration-300 hover:scale-110 ripple flex items-center gap-3 group font-mono font-bold overflow-hidden"
              title="View Street View"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-orange-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <MapPin className="w-6 h-6 relative z-10 group-hover:animate-bounce" />
              <span className="relative z-10 text-sm uppercase tracking-wider">STREET VIEW</span>
            </button>
          </HUDPanel>
        </div>
      )}

      {/* Location Info HUD - Bottom Center */}
      {selectedLocation && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
          <div className="relative">
            <div className="hud-corners hud-corners-primary"></div>
            <div className="glass-strong rounded-xl px-8 py-4 border border-primary-500/30 backdrop-blur-xl">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary-400 rounded-full animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.8)]"></div>
                  <span className="font-mono text-xs text-gray-500 uppercase tracking-widest">TARGET LOCKED</span>
                </div>
                <div className="h-6 w-px bg-primary-500/30"></div>
                <div className="font-mono text-base text-white font-semibold">
                  {selectedLocation.name || `${selectedLocation.latitude.toFixed(4)}°, ${selectedLocation.longitude.toFixed(4)}°`}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mini-Map Widget */}
      <MiniMap currentLocation={selectedLocation} />
    </div>
  );
}

export default App;

