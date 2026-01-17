import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import * as Cesium from 'cesium';

interface ZoomControlsProps {
  viewerRef: React.RefObject<Cesium.Viewer | null>;
}

export default function ZoomControls({ viewerRef }: ZoomControlsProps) {
  const handleZoomIn = () => {
    if (!viewerRef.current) return;
    
    const viewer = viewerRef.current;
    const camera = viewer.camera;
    
    // Get current camera height
    const currentHeight = camera.positionCartographic.height;
    
    // Zoom in by moving camera closer (reduce height by 50%)
    const newHeight = Math.max(currentHeight * 0.5, 100); // Minimum height of 100m
    
    // Smooth zoom animation
    camera.flyTo({
      destination: camera.pickEllipsoid(
        new Cesium.Cartesian2(
          viewer.canvas.clientWidth / 2,
          viewer.canvas.clientHeight / 2
        ),
        viewer.scene.globe.ellipsoid
      ) || camera.position,
      height: newHeight,
      duration: 0.5,
    });
  };

  const handleZoomOut = () => {
    if (!viewerRef.current) return;
    
    const viewer = viewerRef.current;
    const camera = viewer.camera;
    
    // Get current camera height
    const currentHeight = camera.positionCartographic.height;
    
    // Zoom out by moving camera further (increase height by 100%)
    const newHeight = Math.min(currentHeight * 2, 40000000); // Maximum height of 40,000 km
    
    // Smooth zoom animation
    camera.flyTo({
      destination: camera.pickEllipsoid(
        new Cesium.Cartesian2(
          viewer.canvas.clientWidth / 2,
          viewer.canvas.clientHeight / 2
        ),
        viewer.scene.globe.ellipsoid
      ) || camera.position,
      height: newHeight,
      duration: 0.5,
    });
  };

  const handleResetView = () => {
    if (!viewerRef.current) return;
    
    const viewer = viewerRef.current;
    
    // Reset to default view (looking at Earth from space)
    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(0, 0, 20000000), // 20,000 km altitude
      orientation: {
        heading: 0.0,
        pitch: -Cesium.Math.PI_OVER_TWO, // Look straight down
        roll: 0.0,
      },
      duration: 2.0,
    });
  };

  return (
    <div className="flex flex-col gap-2 bg-gray-800/90 backdrop-blur-sm rounded-lg p-2 border border-gray-700 shadow-lg">
      <button
        onClick={handleZoomIn}
        className="p-2 bg-gray-700 hover:bg-gray-600 rounded transition-colors text-white"
        title="Zoom In"
        aria-label="Zoom In"
      >
        <ZoomIn className="w-5 h-5" />
      </button>
      
      <button
        onClick={handleZoomOut}
        className="p-2 bg-gray-700 hover:bg-gray-600 rounded transition-colors text-white"
        title="Zoom Out"
        aria-label="Zoom Out"
      >
        <ZoomOut className="w-5 h-5" />
      </button>
      
      <div className="border-t border-gray-600 my-1"></div>
      
      <button
        onClick={handleResetView}
        className="p-2 bg-gray-700 hover:bg-gray-600 rounded transition-colors text-white"
        title="Reset View"
        aria-label="Reset View"
      >
        <RotateCcw className="w-5 h-5" />
      </button>
    </div>
  );
}

