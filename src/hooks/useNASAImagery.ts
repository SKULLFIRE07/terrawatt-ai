import { useState, useEffect } from 'react';
import { UrlTemplateImageryProvider } from 'cesium';

export function useNASAImagery() {
  const [imageryProvider, setImageryProvider] = useState<UrlTemplateImageryProvider | null>(null);

  useEffect(() => {
    // NASA GIBS MODIS True Color
    // Using the public GIBS tile service
    const provider = new UrlTemplateImageryProvider({
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/{time}/{tileMatrixSet}/{z}/{y}/{x}.jpg',
      credit: 'NASA GIBS',
      maximumLevel: 8,
      tileWidth: 256,
      tileHeight: 256,
      tilingScheme: undefined, // Will use default Web Mercator
    });

    setImageryProvider(provider);
  }, []);

  return imageryProvider;
}

