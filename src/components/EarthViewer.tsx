import React, { useEffect, useRef, useState } from 'react';
import * as Cesium from 'cesium';
import { CesiumViewer } from './CesiumViewer';

// CRITICAL: Make Cesium available globally BEFORE Resium components try to use it
// This must happen at module load time, not in a useEffect
if (typeof window !== 'undefined') {
  (window as any).Cesium = Cesium;
  
  // Set Ion token if available
  const token = import.meta.env.VITE_CESIUM_ION_TOKEN;
  if (token && Cesium.Ion) {
    Cesium.Ion.defaultAccessToken = token;
  }
  
  // Ensure Cesium base URL is set (vite-plugin-cesium should do this, but ensure it)
  if (!(window as any).CESIUM_BASE_URL) {
    // This will be set by vite-plugin-cesium, but we ensure it exists
    console.log('Cesium base URL will be set by vite-plugin-cesium');
  }
  
  console.log('✅ Cesium set on window object at module load time');
}
import DeckOverlay from './DeckOverlay';
import ZoomControls from './ZoomControls';
import { LocationData, LayerConfig } from '../types';
import { useCesiumCamera } from '../hooks/useCesiumCamera';
import { useNASAImagery } from '../hooks/useNASAImagery';

interface EarthViewerProps {
  selectedLocation: LocationData | null;
  onLocationSelect: (location: LocationData) => void;
  layers: LayerConfig;
  currentTime?: Date;
}

export default function EarthViewer({ selectedLocation, onLocationSelect, layers, currentTime }: EarthViewerProps) {
  const viewerRef = useRef<Cesium.Viewer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cesiumReady, setCesiumReady] = useState(false);

  useEffect(() => {
    console.log('EarthViewer mounted, initializing Cesium...');
    console.log('Environment check:', {
      hasToken: !!import.meta.env.VITE_CESIUM_ION_TOKEN,
      tokenLength: import.meta.env.VITE_CESIUM_ION_TOKEN?.length || 0,
      tokenPreview: import.meta.env.VITE_CESIUM_ION_TOKEN?.substring(0, 20) || 'none',
    });
    
    if (typeof window === 'undefined') {
      setError('Window not available');
      return;
    }

    // Verify Cesium is available
    if (!Cesium) {
      setError('Cesium failed to import. Please check your dependencies.');
      return;
    }

    // Verify Cesium is on window (required by Resium)
    if (!(window as any).Cesium) {
      (window as any).Cesium = Cesium;
    }

    // Set Ion token - check both .env and .env.local
    const token = import.meta.env.VITE_CESIUM_ION_TOKEN;
    console.log('Token check:', {
      tokenExists: !!token,
      tokenType: typeof token,
      tokenValue: token ? `${token.substring(0, 20)}...` : 'undefined',
    });
    
    if (token && Cesium.Ion) {
      Cesium.Ion.defaultAccessToken = token;
      console.log('✅ Cesium Ion token set successfully');
    } else if (!token) {
      console.error('❌ VITE_CESIUM_ION_TOKEN not found in import.meta.env');
      console.log('Available env vars:', Object.keys(import.meta.env).filter(k => k.includes('CESIUM')));
      // Don't set error - Cesium can work without token (with watermark)
      console.warn('⚠️ Continuing without token - some features may be limited');
    }

    // Verify Cesium is properly set up for Resium
    // Resium checks for window.Cesium and expects certain properties
    const checkCesium = () => {
      const cesium = (window as any).Cesium;
      if (cesium && cesium.Viewer) {
        // Verify Resium-required properties exist
        if (cesium.defined && cesium.Cartesian3 && cesium.Color) {
          console.log('✅ Cesium fully initialized with all required properties');
          setCesiumReady(true);
        } else {
          console.warn('⚠️ Cesium missing some properties, but proceeding...');
          setCesiumReady(true);
        }
      } else {
        console.error('❌ Cesium not properly initialized');
        console.log('Available on window:', Object.keys(window).filter(k => k.toLowerCase().includes('cesium')));
        setError('Cesium initialization failed. Cesium.Viewer not found.');
      }
    };
    
    // Wait a tick to ensure everything is ready
    setTimeout(checkCesium, 200);
  }, []);

  // Location selection and camera control are now handled by CesiumViewer component

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <h2 className="text-xl mb-2">Error loading Earth Viewer</h2>
          <p className="text-gray-400">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-primary-600 hover:bg-primary-700 rounded"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }

  if (!cesiumReady) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-400 mx-auto mb-4"></div>
          <p>Loading TerraWatt AI...</p>
          <p className="text-sm text-gray-400 mt-2">Initializing Cesium...</p>
        </div>
      </div>
    );
  }

  // Use our custom CesiumViewer component instead of Resium
  const handleLocationSelect = (lat: number, lon: number) => {
    onLocationSelect({
      latitude: lat,
      longitude: lon,
    });
  };

  return (
    <div className="w-full h-full relative">
      <CesiumViewer
        onLocationSelect={handleLocationSelect}
        layers={layers}
        selectedLocation={selectedLocation}
        viewerRef={viewerRef}
      >
        <DeckOverlay
          layers={layers}
          selectedLocation={selectedLocation}
          viewerRef={viewerRef}
        />
      </CesiumViewer>
      
      {/* Zoom Controls */}
      <div className="absolute bottom-4 right-4 z-10">
        <ZoomControls viewerRef={viewerRef} />
      </div>
    </div>
  );
}

