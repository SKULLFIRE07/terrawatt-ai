import { Layers, Sun, Wind, Mountain, Leaf, Cloud } from 'lucide-react';
import { LayerConfig } from '../types';

interface LayerToggleProps {
  layers: LayerConfig;
  onLayersChange: (layers: LayerConfig) => void;
}

export default function LayerToggle({ layers, onLayersChange }: LayerToggleProps) {
  const toggleLayer = (key: keyof LayerConfig) => {
    onLayersChange({
      ...layers,
      [key]: !layers[key],
    });
  };

  return (
    <div className="relative">
      <div className="space-y-2">
        <LayerButton
          icon={<Sun className="w-4 h-4" />}
          label="Satellite"
          active={layers.satellite}
          onClick={() => toggleLayer('satellite')}
        />
        <LayerButton
          icon={<Mountain className="w-4 h-4" />}
          label="Terrain"
          active={layers.terrain}
          onClick={() => toggleLayer('terrain')}
        />
        <LayerButton
          icon={<Sun className="w-4 h-4" />}
          label="Solar Potential"
          active={layers.solar}
          onClick={() => toggleLayer('solar')}
        />
        <LayerButton
          icon={<Wind className="w-4 h-4" />}
          label="Wind Field"
          active={layers.wind}
          onClick={() => toggleLayer('wind')}
        />
        <LayerButton
          icon={<Mountain className="w-4 h-4" />}
          label="Elevation"
          active={layers.elevation}
          onClick={() => toggleLayer('elevation')}
        />
        <LayerButton
          icon={<Leaf className="w-4 h-4" />}
          label="NDVI"
          active={layers.ndvi}
          onClick={() => toggleLayer('ndvi')}
        />
        <LayerButton
          icon={<Cloud className="w-4 h-4" />}
          label="Weather"
          active={layers.weather}
          onClick={() => toggleLayer('weather')}
        />
      </div>
    </div>
  );
}

function LayerButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 relative group ${
        active
          ? 'bg-primary-500/20 border-l-2 border-primary-400 text-white'
          : 'bg-white/5 border-l-2 border-transparent text-gray-400 hover:bg-white/10 hover:text-white hover:border-gray-600'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`transition-all ${active ? 'text-primary-400' : 'text-gray-500 group-hover:text-gray-300'}`}>
          {icon}
        </div>
        <span className="text-sm font-mono uppercase tracking-wide">{label}</span>
      </div>
      {active && (
        <div className="flex items-center gap-2">
          <div className="w-1 h-1 rounded-full bg-primary-400 animate-pulse"></div>
          <span className="text-xs font-mono text-primary-400">ON</span>
        </div>
      )}
    </button>
  );
}

