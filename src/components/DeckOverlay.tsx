import { useEffect, useRef, useState } from 'react';
import { DeckGL } from '@deck.gl/react';
import { ArcLayer, ScatterplotLayer } from '@deck.gl/layers';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import { MapView } from '@deck.gl/core';
import { LocationData, LayerConfig } from '../types';
import { useSolarData } from '../hooks/useSolarData';
import { useWindData } from '../hooks/useWindData';
import { useElevationData } from '../hooks/useElevationData';

interface DeckOverlayProps {
  layers: LayerConfig;
  selectedLocation: LocationData | null;
  viewerRef: React.RefObject<any>;
}

export default function DeckOverlay({ layers, selectedLocation, viewerRef }: DeckOverlayProps) {
  const [viewState, setViewState] = useState({
    longitude: 0,
    latitude: 0,
    zoom: 2,
    pitch: 0,
    bearing: 0,
  });

  const solarData = useSolarData(layers.solar);
  const windData = useWindData(layers.wind, selectedLocation);
  const elevationData = useElevationData(layers.elevation, selectedLocation);

  useEffect(() => {
    // Support both Resium viewer structure and direct Cesium viewer
    const viewer = viewerRef.current?.cesiumElement || viewerRef.current;
    if (!viewer) return;
    const camera = viewer.camera;

    const updateViewState = () => {
      const center = camera.pickEllipsoid(
        new (window as any).Cesium.Cartesian2(
          viewer.canvas.clientWidth / 2,
          viewer.canvas.clientHeight / 2
        ),
        (window as any).Cesium.Ellipsoid.WGS84
      );

      if (center) {
        const cartographic = (window as any).Cesium.Cartographic.fromCartesian(center);
        setViewState({
          longitude: (cartographic.longitude * 180) / Math.PI,
          latitude: (cartographic.latitude * 180) / Math.PI,
          zoom: Math.log2(camera.positionCartographic.height / 100),
          pitch: camera.pitch,
          bearing: camera.heading,
        });
      }
    };

    viewer.camera.changed.addEventListener(updateViewState);
    updateViewState();

    return () => {
      viewer.camera.changed.removeEventListener(updateViewState);
    };
  }, [viewerRef]);

  const deckLayers = [];

  // Solar potential heatmap
  if (layers.solar && solarData) {
    deckLayers.push(
      new HeatmapLayer({
        id: 'solar-heatmap',
        data: solarData,
        getPosition: (d: any) => [d.longitude, d.latitude],
        getWeight: (d: any) => d.potential || 0,
        radiusPixels: 60,
        intensity: 1,
        threshold: 0.05,
        colorRange: [
          [0, 0, 255, 0],
          [0, 255, 255, 128],
          [255, 255, 0, 192],
          [255, 0, 0, 255],
        ],
      })
    );
  }

  // Wind vector field
  if (layers.wind && windData.length > 0) {
    deckLayers.push(
      new ArcLayer({
        id: 'wind-vectors',
        data: windData,
        getSourcePosition: (d: any) => [d.longitude, d.latitude],
        getTargetPosition: (d: any) => [
          d.longitude + Math.cos(d.direction) * d.speed * 0.01,
          d.latitude + Math.sin(d.direction) * d.speed * 0.01,
        ],
        getSourceColor: [0, 100, 255],
        getTargetColor: [255, 200, 0],
        getWidth: (d: any) => Math.min(d.speed * 2, 10),
        widthMinPixels: 2,
      })
    );
  }

  // Elevation markers
  if (layers.elevation && elevationData) {
    deckLayers.push(
      new ScatterplotLayer({
        id: 'elevation-markers',
        data: [elevationData],
        getPosition: (d: any) => [d.longitude, d.latitude],
        getRadius: 1000,
        getFillColor: [0, 255, 0, 128],
        radiusMinPixels: 5,
        radiusMaxPixels: 20,
      })
    );
  }

  // Selected location marker
  if (selectedLocation) {
    deckLayers.push(
      new ScatterplotLayer({
        id: 'selected-location',
        data: [selectedLocation],
        getPosition: (d: any) => [d.longitude, d.latitude],
        getRadius: 2000,
        getFillColor: [255, 255, 0, 200],
        radiusMinPixels: 10,
        radiusMaxPixels: 30,
        stroked: true,
        getLineColor: [255, 255, 255],
        lineWidthMinPixels: 2,
      })
    );
  }

  return (
    <DeckGL
      viewState={viewState}
      onViewStateChange={({ viewState }) => setViewState(viewState)}
      layers={deckLayers}
      controller={false}
      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
    />
  );
}

