// IMPORTANT: Import React FIRST
import React from 'react';

// Ensure React is available globally BEFORE anything else
// This is critical for Resium's bundled code
if (typeof window !== 'undefined') {
  (window as any).React = React;
  console.log('✅ React made globally available');
}

// IMPORTANT: Import Cesium SECOND
import * as Cesium from 'cesium';

// Make Cesium available globally immediately - REQUIRED for Resium
if (typeof window !== 'undefined') {
  // Set Cesium on window - Resium requires this
  (window as any).Cesium = Cesium;
  
  // Set Ion token
  const token = import.meta.env.VITE_CESIUM_ION_TOKEN;
  if (token && Cesium.Ion) {
    Cesium.Ion.defaultAccessToken = token;
    console.log('✅ Cesium Ion token set in main.tsx');
  } else {
    console.warn('⚠️ Cesium Ion token not set');
  }
  
  // Verify Cesium is properly set
  console.log('Cesium on window:', typeof (window as any).Cesium);
  console.log('Cesium.Viewer exists:', typeof (window as any).Cesium?.Viewer);
}

import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import AppWrapper from './AppWrapper';
import { store } from './store/keplerStore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { configureCesium } from './utils/cesiumConfig';
import './utils/testApi'; // Load API test utility
import './index.css';

console.log('🚀 Starting TerraWatt AI...');
console.log('Environment variables:', {
  cesium: import.meta.env.VITE_CESIUM_ION_TOKEN ? '✅ Set' : '❌ Missing',
  opencage: import.meta.env.VITE_OPENCAGE_API_KEY ? '✅ Set' : '❌ Missing',
  openweather: import.meta.env.VITE_OPENWEATHER_API_KEY ? '✅ Set' : '❌ Missing',
});

// Configure Cesium before rendering
try {
  configureCesium();
  console.log('✅ Cesium configuration attempted');
} catch (error) {
  console.error('❌ Error configuring Cesium:', error);
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element not found!');
}

console.log('📦 Rendering React app...');

// Temporarily disable StrictMode as it can cause issues with Resium's bundled code
ReactDOM.createRoot(rootElement).render(
  <ErrorBoundary>
    <Provider store={store}>
      <AppWrapper />
    </Provider>
  </ErrorBoundary>,
);

console.log('✅ React app rendered!');

