import { useCallback } from 'react';
import * as Cesium from 'cesium';

export function useCesiumCamera(viewerRef: React.RefObject<Cesium.Viewer | null>) {
  const flyToLocation = useCallback(
    (latitude: number, longitude: number, height: number = 10000) => {
      // Support both Resium viewer structure and direct Cesium viewer
      const viewer = viewerRef.current?.cesiumElement || viewerRef.current;
      if (!viewer) return;

      const destination = Cesium.Cartesian3.fromDegrees(longitude, latitude, height);

      viewer.camera.flyTo({
        destination,
        duration: 2.0,
        complete: () => {
          console.log('Camera fly complete');
        },
      });
    },
    [viewerRef]
  );

  return { flyToLocation };
}

