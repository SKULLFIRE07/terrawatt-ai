// Load Google Maps script globally
let scriptLoaded = false;
let scriptLoading = false;

export function loadGoogleMapsScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    // If already loaded, resolve immediately
    if (window.google?.maps?.places) {
      console.log('✅ Google Maps already loaded');
      resolve();
      return;
    }

    // If currently loading, wait for it
    if (scriptLoading) {
      console.log('⏳ Google Maps script already loading...');
      const checkInterval = setInterval(() => {
        if (window.google?.maps?.places) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 100);
      
      setTimeout(() => {
        clearInterval(checkInterval);
        if (!window.google?.maps?.places) {
          reject(new Error('Google Maps script loading timeout'));
        }
      }, 10000);
      return;
    }

    const googleMapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    
    if (!googleMapsKey) {
      console.error('❌ VITE_GOOGLE_MAPS_API_KEY not set');
      reject(new Error('Google Maps API key not configured'));
      return;
    }

    // Check if script already exists
    const existingScript = document.getElementById('google-maps-script');
    if (existingScript) {
      console.log('✅ Google Maps script already in DOM');
      const checkInterval = setInterval(() => {
        if (window.google?.maps?.places) {
          clearInterval(checkInterval);
          scriptLoaded = true;
          resolve();
        }
      }, 100);
      
      setTimeout(() => {
        clearInterval(checkInterval);
        if (window.google?.maps?.places) {
          resolve();
        } else {
          reject(new Error('Google Maps API not available'));
        }
      }, 10000);
      return;
    }

    scriptLoading = true;
    console.log('📥 Loading Google Maps script...');

    // Create callback
    (window as any).initGoogleMaps = () => {
      console.log('✅ Google Maps loaded successfully');
      scriptLoaded = true;
      scriptLoading = false;
      resolve();
    };

    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${googleMapsKey}&callback=initGoogleMaps&libraries=places,geometry`;
    script.async = true;
    script.defer = true;
    
    script.onerror = (e) => {
      console.error('❌ Failed to load Google Maps script:', e);
      scriptLoading = false;
      reject(new Error('Failed to load Google Maps script'));
    };

    document.head.appendChild(script);
  });
}

