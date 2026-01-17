import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import cesium from 'vite-plugin-cesium';
import path from 'path';

export default defineConfig({
  plugins: [
    react({
      jsxRuntime: 'automatic',
    }),
    cesium({
      // Ensure Cesium is properly configured
      rebuildTangentSpace: false,
    }),
  ],
  server: {
    port: 3000,
    open: true,
  },
  build: {
    target: 'esnext',
  },
  optimizeDeps: {
    include: ['cesium', 'react', 'react-dom', 'react/jsx-runtime', 'resium'],
    exclude: ['@kepler.gl'],
    esbuildOptions: {
      jsx: 'automatic',
      jsxDev: false,
    },
  },
  resolve: {
    dedupe: [
      'react',
      'react-dom',
      'react/jsx-runtime',
    ],
  },
  define: {
    // Make sure Cesium can access the token
    'process.env.VITE_CESIUM_ION_TOKEN': JSON.stringify(process.env.VITE_CESIUM_ION_TOKEN),
  },
});

