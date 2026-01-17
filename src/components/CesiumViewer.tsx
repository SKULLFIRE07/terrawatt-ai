import React, { useEffect, useRef, useState } from 'react';
import * as Cesium from 'cesium';

interface CesiumViewerProps {
  onLocationSelect?: (lat: number, lon: number) => void;
  layers?: {
    satellite?: boolean;
    terrain?: boolean;
  };
  selectedLocation?: {
    latitude: number;
    longitude: number;
    name?: string;
  } | null;
  children?: React.ReactNode;
  viewerRef?: React.RefObject<Cesium.Viewer | null>;
}

/**
 * Direct Cesium Viewer component without Resium
 * This avoids the React JSX runtime compatibility issues with Resium
 */
export const CesiumViewer: React.FC<CesiumViewerProps> = ({
  onLocationSelect,
  layers = {},
  selectedLocation,
  children,
  viewerRef: externalViewerRef,
}) => {
  const cesiumContainerRef = useRef<HTMLDivElement>(null);
  const internalViewerRef = useRef<Cesium.Viewer | null>(null);
  const viewerRef = externalViewerRef || internalViewerRef;
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!cesiumContainerRef.current) return;

    try {
      console.log('Initializing Cesium Viewer directly...');

      // Create Cesium Viewer
      const viewer = new Cesium.Viewer(cesiumContainerRef.current, {
        terrainProvider: layers.terrain 
          ? new Cesium.EllipsoidTerrainProvider() 
          : undefined,
        baseLayerPicker: false,
        animation: false,
        timeline: false,
        vrButton: false,
        geocoder: false,
        homeButton: false,
        infoBox: false,
        sceneModePicker: false,
        selectionIndicator: false,
        navigationHelpButton: false,
        navigationInstructionsInitiallyVisible: false,
        requestRenderMode: false,
        maximumRenderTimeChange: Infinity,
      });

      viewerRef.current = viewer;
      setIsReady(true);
      console.log('✅ Cesium Viewer initialized');
      
      // Expose viewer for DeckOverlay compatibility
      (viewer as any).cesiumElement = viewer;

      // Enable mouse wheel zoom (should be enabled by default, but ensure it's on)
      viewer.scene.screenSpaceCameraController.enableZoom = true;
      
      // Configure zoom settings for better control
      const controller = viewer.scene.screenSpaceCameraController;
      controller.minimumZoomDistance = 100; // Minimum zoom distance in meters
      controller.maximumZoomDistance = 40000000; // Maximum zoom distance (40,000 km)
      
      // Enable smooth zoom with mouse wheel
      controller.enableRotate = true;
      controller.enableTranslate = true;
      controller.enableTilt = true;
      controller.enableLook = true;

      // Set up click handler
      if (onLocationSelect) {
        const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
        handler.setInputAction((click: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
          const cartesian = viewer.camera.pickEllipsoid(click.position, viewer.scene.globe.ellipsoid);
          if (cartesian) {
            const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
            const longitude = Cesium.Math.toDegrees(cartographic.longitude);
            const latitude = Cesium.Math.toDegrees(cartographic.latitude);
            console.log(`Clicked: ${latitude}, ${longitude}`);
            onLocationSelect(latitude, longitude);
          }
        }, Cesium.ScreenSpaceEventType.LEFT_CLICK);
      }

      // Cleanup
      return () => {
        console.log('Cleaning up Cesium Viewer...');
        if (viewerRef.current) {
          viewerRef.current.destroy();
          viewerRef.current = null;
        }
      };
    } catch (err: any) {
      console.error('Error initializing Cesium:', err);
      setError(err.message || 'Failed to initialize Cesium Viewer');
    }
  }, []); // Only run once on mount

  // Handle selected location changes
  useEffect(() => {
    if (!viewerRef.current || !selectedLocation) return;

    try {
      const position = Cesium.Cartesian3.fromDegrees(
        selectedLocation.longitude,
        selectedLocation.latitude,
        1000
      );

      // Add or update entity
      const entities = viewerRef.current.entities;
      const existingEntity = entities.getById('selectedLocation');
      
      if (existingEntity) {
        existingEntity.position = position;
        existingEntity.label = new Cesium.LabelGraphics({
          text: selectedLocation.name || 'Selected Location',
          font: '16px sans-serif',
          fillColor: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          pixelOffset: new Cesium.Cartesian3(0, -40),
        });
        existingEntity.point = new Cesium.PointGraphics({
          pixelSize: 15,
          color: Cesium.Color.YELLOW,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 2,
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        });
      } else {
        entities.add({
          id: 'selectedLocation',
          position: position,
          point: new Cesium.PointGraphics({
            pixelSize: 15,
            color: Cesium.Color.YELLOW,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 2,
            heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
          }),
          label: new Cesium.LabelGraphics({
            text: selectedLocation.name || 'Selected Location',
            font: '16px sans-serif',
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 2,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            pixelOffset: new Cesium.Cartesian3(0, -40),
          }),
        });
      }

      // Fly to location
      viewerRef.current.camera.flyTo({
        destination: position,
        duration: 2.0,
      });
    } catch (err) {
      console.error('Error updating selected location:', err);
    }
  }, [selectedLocation]);

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <h2 className="text-xl mb-2">Error loading Cesium</h2>
          <p className="text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      <div ref={cesiumContainerRef} className="w-full h-full" />
      {isReady && children}
    </div>
  );
};

// Export viewer ref getter for use in DeckOverlay
export const useCesiumViewerRef = () => {
  return useRef<Cesium.Viewer | null>(null);
};

