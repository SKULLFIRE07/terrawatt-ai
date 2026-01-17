import { useState, useEffect } from 'react';
import { Search, Loader2, AlertCircle } from 'lucide-react';
import { useGeocoding } from '../hooks/useGeocoding';
import { LocationData } from '../types';

interface SearchBarProps {
  onLocationSelect: (location: LocationData) => void;
}

export default function SearchBar({ onLocationSelect }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const { search, geocode, loading, results } = useGeocoding();
  const [googleMapsReady, setGoogleMapsReady] = useState(false);

  // Check if Google Maps is loaded
  useEffect(() => {
    const checkGoogleMaps = setInterval(() => {
      if (window.google?.maps?.places) {
        setGoogleMapsReady(true);
        clearInterval(checkGoogleMaps);
      }
    }, 500);

    setTimeout(() => clearInterval(checkGoogleMaps), 10000);
    return () => clearInterval(checkGoogleMaps);
  }, []);

  // Auto-search as user types (debounced in hook)
  useEffect(() => {
    if (query.trim() && googleMapsReady) {
      console.log('🔍 SearchBar: Searching for:', query, 'Google Maps ready:', googleMapsReady);
      search(query);
    } else if (!query.trim()) {
      // Clear results when query is empty
      console.log('🔍 SearchBar: Query cleared, clearing results');
      // Don't call search with empty string, just clear results
    } else if (!googleMapsReady) {
      console.log('⏳ SearchBar: Waiting for Google Maps to load...');
    }
  }, [query, search, googleMapsReady]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      console.log('🔍 SearchBar: Form submitted, query:', query);
      
      // If we have autocomplete results, use the first one
      if (results.length > 0) {
        console.log('📍 SearchBar: Using first autocomplete result');
        handleSelect(results[0]);
        return;
      }
      
      // Otherwise try to geocode the exact query
      try {
        console.log('🌍 SearchBar: Attempting to geocode:', query);
        const location = await geocode(query);
        if (location) {
          console.log('✅ SearchBar: Geocode successful:', location);
          onLocationSelect(location);
          setQuery('');
        } else {
          console.warn('⚠️ SearchBar: Geocode returned null');
        }
      } catch (error) {
        console.error('❌ SearchBar: Geocode failed:', error);
        // Don't show error to user, just log it
      }
    }
  };

  const handleSelect = (location: LocationData) => {
    onLocationSelect(location);
    setQuery('');
  };

  return (
    <div className="relative w-full" style={{ zIndex: 9999 }}>
      <form onSubmit={handleSearch} className="relative">
        <div className="relative bg-black/40 rounded-xl overflow-hidden border border-primary-500/30">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-primary-500/20">
            <Search className="w-4 h-4 text-primary-400" />
            <span className="font-mono text-xs text-gray-500 uppercase tracking-wider">LOCATION SEARCH</span>
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={googleMapsReady ? "Enter coordinates or location..." : "Initializing Google Maps..."}
            className="w-full bg-transparent text-white px-4 py-3 pr-12 border-0 focus:outline-none focus:ring-0 placeholder:text-gray-600 font-mono text-sm"
            disabled={!googleMapsReady}
            onFocus={() => console.log('🔍 Input focused, query:', query, 'results:', results.length)}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {!googleMapsReady ? (
              <AlertCircle className="w-4 h-4 text-yellow-500 animate-pulse" />
            ) : loading ? (
              <div className="w-4 h-4 border-2 border-primary-400 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <div className="w-2 h-2 bg-primary-400 rounded-full animate-pulse"></div>
            )}
          </div>
        </div>
      </form>

      {/* Dropdown - Fixed positioning with high z-index, positioned above other elements */}
      {(results.length > 0 || (loading && query.trim())) && (
        <div 
          className="absolute top-full left-0 mt-2 w-full bg-black/98 backdrop-blur-2xl rounded-xl shadow-2xl border border-primary-500/50"
          style={{ 
            zIndex: 99999,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8), 0 0 20px rgba(59, 130, 246, 0.3)',
            position: 'absolute',
            top: '100%',
            left: 0,
            marginTop: '0.5rem'
          }}
        >
          {loading && query.trim() ? (
            <div className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 border-2 border-primary-400 border-t-transparent rounded-full animate-spin"></div>
                <span className="font-mono text-sm text-gray-400">Searching...</span>
              </div>
            </div>
          ) : results.length > 0 ? (
            <div className="max-h-80 overflow-y-auto custom-scrollbar">
              {results.map((result, index) => (
                <button
                  key={`${result.latitude}-${result.longitude}-${index}`}
                  onClick={() => {
                    console.log('📍 SearchBar: Selected location:', result);
                    handleSelect(result);
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-primary-500/20 transition-all border-b border-gray-800/50 last:border-b-0 group flex items-center justify-between hover:border-primary-500/30"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-mono text-sm text-white group-hover:text-primary-400 transition-colors truncate">
                      {result.name || `${result.latitude}, ${result.longitude}`}
                    </div>
                    {result.country && (
                      <div className="text-xs font-mono text-gray-500 group-hover:text-gray-400 transition-colors mt-1">
                        {result.country}
                      </div>
                    )}
                  </div>
                  <div className="text-gray-600 group-hover:text-primary-400 transition-colors ml-3 flex-shrink-0">→</div>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

