import { Loader2, Sun, Wind, Droplets, Leaf, MapPin, Sparkles, History } from 'lucide-react';
import {
  LocationData,
  WeatherData,
  RenewableRecommendation,
  HistoricalWeatherData,
  HistoricalWeatherSummary,
} from '../types';
import { useWeatherData } from '../hooks/useWeatherData';
import { useRenewableRecommendation } from '../hooks/useRenewableRecommendation';
import { useElevationData } from '../hooks/useElevationData';
import { useHistoricalWeatherData } from '../hooks/useHistoricalWeatherData';

interface LocationDetailsProps {
  location: LocationData;
  onStreetViewClick?: () => void;
}

export default function LocationDetails({ location, onStreetViewClick }: LocationDetailsProps) {
  // Use location coordinates as key to force re-fetch when location changes
  const locationKey = `${location.latitude.toFixed(4)}-${location.longitude.toFixed(4)}`;
  
  const { weather, loading: weatherLoading } = useWeatherData(location);
  const { recommendation, loading: aiLoading } = useRenewableRecommendation(location);
  const { elevation, loading: elevationLoading } = useElevationData(true, location);
  const {
    historical,
    loading: historicalLoading,
    error: historicalError,
    fetchHistorical,
    canFetch: canFetchHistorical,
  } = useHistoricalWeatherData(location);

  return (
    <div className="space-y-4" key={locationKey}>
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-400">
          <div>Lat: {location.latitude.toFixed(4)}°</div>
          <div>Lon: {location.longitude.toFixed(4)}°</div>
        </div>
        {onStreetViewClick && (
          <button
            onClick={onStreetViewClick}
            className="flex items-center gap-2 px-4 py-2 glass neon-glow-hover text-white text-sm rounded-xl transition-all duration-300 hover:scale-105 ripple"
            title="View Street View"
          >
            <MapPin className="w-4 h-4" />
            <span className="font-medium">Street View</span>
          </button>
        )}
      </div>

      {weatherLoading ? (
        <div className="flex items-center gap-2 text-gray-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading weather...</span>
        </div>
      ) : weather ? (
        <WeatherCard weather={weather} />
      ) : null}

      {elevationLoading ? (
        <div className="flex items-center gap-2 text-gray-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading elevation...</span>
        </div>
      ) : elevation ? (
        <div className="glass rounded-xl p-5 tilt-3d card-hover">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-white flex items-center gap-2 gradient-text">
              <span>Elevation Data</span>
            </h4>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs text-gray-400 font-mono">LIVE</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="data-label mb-2">Elevation</div>
              <div className="data-value text-2xl">{elevation.elevation.toFixed(0)} m</div>
            </div>
            <div>
              <div className="data-label mb-2">Slope</div>
              <div className="data-value text-2xl">{elevation.slope.toFixed(1)}°</div>
            </div>
          </div>
        </div>
      ) : null}

      {aiLoading ? (
        <div className="flex items-center gap-2 text-gray-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Analyzing renewable potential with real-time data...</span>
        </div>
      ) : recommendation ? (
        <RenewableCard recommendation={recommendation} />
      ) : (
        <div className="glass rounded-xl p-4 text-center text-gray-400 text-sm">
          Select a location to get AI-powered renewable energy recommendations
        </div>
      )}

      <HistoricalWeatherCard
        historical={historical}
        loading={historicalLoading}
        error={historicalError}
        onFetch={fetchHistorical}
        disabled={!canFetchHistorical}
      />
    </div>
  );
}

function WeatherCard({ weather }: { weather: WeatherData }) {
  return (
    <div className="glass rounded-xl p-4 space-y-3 tilt-3d shimmer">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-white flex items-center gap-2 gradient-text">
          <Sun className="w-5 h-5 text-yellow-400 pulse-glow" />
          Weather Data
        </h4>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-xs text-gray-400 font-mono">LIVE</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="glass-strong rounded-lg p-3 card-hover">
          <div className="data-label">Temperature</div>
          <div className="data-value text-xl mt-1">{weather.temperature.toFixed(1)}°C</div>
        </div>
        <div className="glass-strong rounded-lg p-3 card-hover">
          <div className="data-label">Humidity</div>
          <div className="data-value text-xl mt-1">{weather.humidity.toFixed(0)}%</div>
        </div>
        <div className="glass-strong rounded-lg p-3 card-hover">
          <div className="data-label">Wind Speed</div>
          <div className="data-value text-xl mt-1">{weather.windSpeed.toFixed(1)} m/s</div>
        </div>
        <div className="glass-strong rounded-lg p-3 card-hover">
          <div className="data-label">Pressure</div>
          <div className="data-value text-xl mt-1">{weather.pressure.toFixed(0)} hPa</div>
        </div>
        {weather.solarRadiation && (
          <div className="glass-strong rounded-lg p-3 neon-glow card-hover">
            <div className="data-label">Solar Radiation</div>
            <div className="data-value text-xl mt-1 text-yellow-400">{weather.solarRadiation.toFixed(0)} W/m²</div>
          </div>
        )}
        {weather.rainfall && (
          <div className="glass-strong rounded-lg p-3 card-hover">
            <div className="data-label">Rainfall</div>
            <div className="flex items-center gap-2 mt-1">
              <Droplets className="w-5 h-5 text-cyan-400" />
              <div className="data-value text-xl text-cyan-400">{weather.rainfall.toFixed(1)} mm</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function RenewableCard({ recommendation }: { recommendation: RenewableRecommendation }) {
  const getSourceColor = (source: string) => {
    switch (source) {
      case 'solar':
        return 'text-yellow-400';
      case 'wind':
        return 'text-blue-400';
      case 'hydro':
        return 'text-cyan-400';
      case 'biomass':
        return 'text-green-400';
      case 'mixed':
        return 'text-purple-400';
      case 'geothermal':
        return 'text-orange-400';
      default:
        return 'text-gray-400';
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'solar':
        return <Sun className="w-5 h-5" />;
      case 'wind':
        return <Wind className="w-5 h-5" />;
      case 'hydro':
        return <Droplets className="w-5 h-5" />;
      case 'biomass':
        return <Leaf className="w-5 h-5" />;
      case 'mixed':
        return <Sparkles className="w-5 h-5" />;
      default:
        return null;
    }
  };

  const getSourceGradient = (source: string) => {
    switch (source) {
      case 'solar':
        return 'from-yellow-500/20 via-orange-500/20 to-yellow-500/20';
      case 'wind':
        return 'from-cyan-500/20 via-blue-500/20 to-cyan-500/20';
      case 'hydro':
        return 'from-blue-500/20 via-cyan-500/20 to-blue-500/20';
      case 'biomass':
        return 'from-green-500/20 via-emerald-500/20 to-green-500/20';
      case 'mixed':
        return 'from-purple-500/20 via-fuchsia-500/20 to-purple-500/20';
      default:
        return 'from-primary-500/20 via-primary-600/20 to-primary-500/20';
    }
  };

  // Generate mock graph data for visualization
  const generateGraphData = (score: number, source: string) => {
    const basePoints = [20, 35, 25, 45, 30, 55, 40, 65, 50, 75, 60, 85];
    return basePoints.map((point, i) => {
      // Add some variation based on score and source type
      const variation = source === 'solar' ? Math.sin(i * 0.5) * 10 :
                      source === 'wind' ? Math.cos(i * 0.3) * 15 :
                      source === 'hydro' ? Math.sin(i * 0.7) * 12 :
                      source === 'biomass' ? Math.sin(i * 0.4) * 8 :
                      Math.cos(i * 0.6) * 9;
      return Math.max(10, Math.min(90, point + variation + (score * 20)));
    });
  };

  return (
    <div className={`glass-strong rounded-xl p-5 border border-white/20 bg-gradient-to-br ${getSourceGradient(recommendation.source)} tilt-3d neon-glow`}>
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 glass rounded-lg">
          {getSourceIcon(recommendation.source)}
        </div>
        <div>
          <div className="text-xs text-gray-400 mb-1">AI Recommendation</div>
          <h4 className="font-bold text-white text-lg gradient-text">{recommendation.source.toUpperCase()}</h4>
        </div>
      </div>
      <div className="text-sm text-gray-200 mb-5 leading-relaxed">{recommendation.reasoning}</div>
      
      {/* Real-time Data Summary */}
      {recommendation.dataSummary && (
        <div className="mb-4 p-3 glass rounded-lg space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="data-label">Solar Radiation</span>
            <span className="data-value text-yellow-400">{recommendation.dataSummary.solarRadiation.toFixed(0)} W/m²</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="data-label">Wind Speed</span>
            <span className="data-value text-cyan-400">{recommendation.dataSummary.windSpeed.toFixed(1)} m/s</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="data-label">Precipitation</span>
            <span className="data-value text-blue-400">{recommendation.dataSummary.precipitation.toFixed(1)} mm</span>
          </div>
          {typeof recommendation.dataSummary.airPressure === 'number' && (
            <div className="flex items-center justify-between">
              <span className="data-label">Air Pressure</span>
              <span className="data-value text-purple-300">{recommendation.dataSummary.airPressure.toFixed(0)} hPa</span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="data-label">Elevation</span>
            <span className="data-value">{recommendation.dataSummary.elevation.toFixed(0)} m</span>
          </div>
        </div>
      )}

      {/* Source Confidence Bars and Graphs */}
      {recommendation.sourceScores && (
        <div className="mb-4">
          <h5 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-primary-400 rounded-full animate-pulse"></span>
            Energy Source Analysis
          </h5>
          <div className="space-y-3">
            {['solar', 'wind', 'hydro', 'biomass', 'mixed'].map((source) => {
              const score = recommendation.sourceScores?.[source as keyof typeof recommendation.sourceScores];
              if (typeof score !== 'number') return null;

              const graphData = generateGraphData(score, source);
              const isRecommended = source === recommendation.source;
              const colorClass = getSourceColor(source);
              const icon = getSourceIcon(source);

              return (
                <div key={source} className={`p-3 glass rounded-lg border transition-all ${isRecommended ? 'border-primary-400/50 bg-primary-500/5' : 'border-white/10'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={colorClass}>
                        {icon}
                      </div>
                      <span className="text-sm font-medium text-white capitalize">{source}</span>
                      {isRecommended && (
                        <span className="text-xs bg-primary-500/20 text-primary-300 px-2 py-0.5 rounded-full border border-primary-400/30">
                          RECOMMENDED
                        </span>
                      )}
                    </div>
                    <span className={`text-sm font-bold ${colorClass}`}>
                      {Math.round(score * 100)}%
                    </span>
                  </div>

                  {/* Confidence Bar */}
                  <div className="flex-1 glass rounded-full h-2 mb-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all duration-1000 ease-out ${
                        source === 'solar' ? 'bg-gradient-to-r from-yellow-400 to-orange-500' :
                        source === 'wind' ? 'bg-gradient-to-r from-cyan-400 to-blue-500' :
                        source === 'hydro' ? 'bg-gradient-to-r from-blue-400 to-cyan-500' :
                        source === 'biomass' ? 'bg-gradient-to-r from-green-400 to-emerald-500' :
                        'bg-gradient-to-r from-purple-400 to-fuchsia-500'
                      }`}
                      style={{ width: `${score * 100}%` }}
                    />
                  </div>

                  {/* Mini Sparkline Graph */}
                  <div className="h-8 flex items-end">
                    <svg
                      className="w-full h-full"
                      viewBox="0 0 120 32"
                      preserveAspectRatio="none"
                    >
                      <path
                        d={`M0,${32 - graphData[0]} ${graphData.map((point, i) =>
                          `L${(i / (graphData.length - 1)) * 120},${32 - point}`
                        ).join(' ')}`}
                        stroke={`${
                          source === 'solar' ? '#fbbf24' :
                          source === 'wind' ? '#22d3ee' :
                          source === 'hydro' ? '#06b6d4' :
                          source === 'biomass' ? '#10b981' :
                          '#a855f7'
                        }`}
                        strokeWidth="1.5"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="opacity-70"
                      />
                      {/* Area fill */}
                      <path
                        d={`M0,32 L0,${32 - graphData[0]} ${graphData.map((point, i) =>
                          `L${(i / (graphData.length - 1)) * 120},${32 - point}`
                        ).join(' ')} L120,32 Z`}
                        fill={`${
                          source === 'solar' ? 'rgba(251, 191, 36, 0.1)' :
                          source === 'wind' ? 'rgba(34, 211, 238, 0.1)' :
                          source === 'hydro' ? 'rgba(6, 182, 212, 0.1)' :
                          source === 'biomass' ? 'rgba(16, 185, 129, 0.1)' :
                          'rgba(168, 85, 247, 0.1)'
                        }`}
                      />
                    </svg>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="data-label">Confidence</span>
          <span className="data-value text-lg">{((recommendation.confidence * 100).toFixed(0))}%</span>
        </div>
        <div className="flex-1 glass rounded-full h-2.5 overflow-hidden">
          <div
            className="h-2.5 rounded-full bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600 transition-all duration-1000 ease-out"
            style={{ width: `${recommendation.confidence * 100}%` }}
          />
        </div>
        <div className="flex items-center justify-end gap-2 mt-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-xs text-gray-400 font-mono">REAL-TIME DATA</span>
        </div>
      </div>
    </div>
  );
}

interface HistoricalWeatherCardProps {
  historical: HistoricalWeatherData | null;
  loading: boolean;
  error: string | null;
  onFetch: () => Promise<void> | void;
  disabled?: boolean;
}

function HistoricalWeatherCard({
  historical,
  loading,
  error,
  onFetch,
  disabled,
}: HistoricalWeatherCardProps) {
  const recentDays = historical?.daily.slice(-7) ?? [];

  const formatDateLabel = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const confidenceScores = historical
    ? deriveConfidenceScores(historical.summary)
    : null;

  return (
    <div className="glass rounded-xl p-4 space-y-3 tilt-3d card-hover border border-white/10">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-primary-400" />
          <h4 className="font-semibold text-white gradient-text">Historical Data</h4>
        </div>
        <button
          onClick={onFetch}
          disabled={loading || disabled}
          className="px-4 py-2 text-xs font-semibold rounded-lg glass neon-glow-hover border border-primary-500/40 uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Fetching…' : 'Historical Data'}
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {historical ? (
        <>
          <div className="text-xs text-gray-400 font-mono">
            Range: {historical.range.start} → {historical.range.end} ({historical.summary.days}{' '}
            days)
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="glass-strong rounded-lg p-3">
              <div className="data-label">Avg Temp</div>
              <div className="data-value text-xl mt-1">
                {historical.summary.averageTemperature?.toFixed(1) ?? '—'}°C
              </div>
            </div>
            <div className="glass-strong rounded-lg p-3">
              <div className="data-label">Avg Humidity</div>
              <div className="data-value text-xl mt-1">
                {historical.summary.averageHumidity?.toFixed(0) ?? '—'}%
              </div>
            </div>
            <div className="glass-strong rounded-lg p-3">
              <div className="data-label">Avg Wind</div>
              <div className="data-value text-xl mt-1">
                {historical.summary.averageWindSpeed?.toFixed(1) ?? '—'} m/s
              </div>
            </div>
            <div className="glass-strong rounded-lg p-3">
              <div className="data-label">Mean Pressure</div>
              <div className="data-value text-xl mt-1">
                {historical.summary.meanPressure?.toFixed(0) ?? '—'} hPa
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="glass-strong rounded-lg p-3">
              <div className="data-label text-xs">Total Rain (12 mo)</div>
              <div className="data-value text-xl mt-1 text-cyan-300">
                {historical.summary.totalPrecipitation.toFixed(1)} mm
              </div>
            </div>
            <div className="glass-strong rounded-lg p-3">
              <div className="data-label text-xs">Solar Gain</div>
              <div className="data-value text-xl mt-1 text-yellow-300">
                {historical.summary.averageSolarRadiation
                  ? `${historical.summary.averageSolarRadiation.toFixed(0)} W/m²`
                  : '—'}
              </div>
            </div>
          </div>

          {!!recentDays.length && (
            <div>
              <div className="text-xs text-gray-400 uppercase tracking-wide mb-2">
                Recent Daily Trend
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {recentDays.map((day) => (
                  <div key={day.date} className="glass rounded-lg p-3 min-w-[120px]">
                    <div className="text-[11px] font-mono text-gray-400">
                      {formatDateLabel(day.date)}
                    </div>
                    <div className="text-lg font-semibold text-white">
                      {day.temperature?.toFixed(1) ?? '—'}°C
                    </div>
                    <div className="text-xs text-cyan-300">
                      {day.precipitation.toFixed(1)} mm rain
                    </div>
                    <div className="text-xs text-yellow-300">
                      {day.solarRadiation.toFixed(0)} Wh/m²
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {confidenceScores && (
            <div className="space-y-2">
              <div className="text-xs text-gray-400 uppercase tracking-wide">Confidence (12 mo)</div>
              {Object.entries(confidenceScores).map(([source, value]) => (
                <div key={source} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-gray-300">
                    <span className="capitalize">{source}</span>
                    <span>{Math.round(value * 100)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${getSourceBarClass(source)}`}
                      style={{ width: `${Math.max(4, value * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="text-sm text-gray-400">
          Fetch historical Open-Meteo data for this location to compare the last 12 months of
          weather trends.
        </p>
      )}
    </div>
  );
}

function deriveConfidenceScores(summary: HistoricalWeatherSummary) {
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  const days = summary.days || 365;
  const avgSolar = summary.averageSolarRadiation ?? 0;
  const solarKwhPerDay = (avgSolar * 24) / 1000; // convert mean W/m² to kWh/m²/day
  const rainPerDay = summary.totalPrecipitation / Math.max(1, days); // mm per day
  const solar = clamp(solarKwhPerDay / 6); // strong solar if ~6 kWh/m²/day
  const wind = clamp((summary.averageWindSpeed ?? 0) / 10); // 10 m/s considered very strong
  const hydro = clamp(rainPerDay / 8); // >8 mm/day indicates high hydro potential
  const biomass = clamp(
    ((summary.averageHumidity ?? 0) / 100) * 0.4 +
      (rainPerDay / 10) * 0.4 +
      ((summary.averageTemperature ?? 0) / 40) * 0.2
  );
  const mixed = clamp((solar + wind + hydro) / 3);

  return {
    solar,
    wind,
    hydro,
    biomass,
    mixed,
  };
}

function getSourceBarClass(source: string) {
  switch (source) {
    case 'solar':
      return 'bg-gradient-to-r from-yellow-400 to-orange-500';
    case 'wind':
      return 'bg-gradient-to-r from-cyan-400 to-blue-500';
    case 'hydro':
      return 'bg-gradient-to-r from-blue-400 to-indigo-500';
    case 'biomass':
      return 'bg-gradient-to-r from-green-400 to-emerald-500';
    default:
      return 'bg-gradient-to-r from-purple-400 to-fuchsia-500';
  }
}

