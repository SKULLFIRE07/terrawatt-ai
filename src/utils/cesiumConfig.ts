// Configure Cesium Ion token
export function configureCesium() {
  // This will be called when Cesium is actually loaded
  // The actual configuration happens in EarthViewer component
  const cesiumIonToken = import.meta.env.VITE_CESIUM_ION_TOKEN;
  
  if (cesiumIonToken) {
    console.log('Cesium Ion token available, will set when Cesium loads');
  } else {
    console.warn('⚠️ VITE_CESIUM_ION_TOKEN not set. Some features may be limited.');
  }
}

