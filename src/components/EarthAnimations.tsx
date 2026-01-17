import { memo, useMemo } from 'react';
import { Zap, Wind, Sun, Droplets } from 'lucide-react';
import { LocationData } from '../types';

interface Particle {
  id: number;
  x: number;
  y: number;
  delay: number;
  color: string;
  size: number;
  duration: number;
  glow: number;
}

interface EnergyOrb {
  id: number;
  angle: number;
}

interface RainStream {
  id: number;
  left: number;
  duration: number;
  delay: number;
}

interface EarthAnimationsProps {
  selectedLocation: LocationData | null;
}

function EarthAnimationsComponent({ selectedLocation }: EarthAnimationsProps) {
  const particles = useMemo<Particle[]>(() => {
    const colors = ['bg-primary-400', 'bg-purple-400', 'bg-cyan-400', 'bg-yellow-400'];
    return Array.from({ length: 30 }, (_, id) => ({
      id,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 2 + Math.random() * 3,
      duration: 8 + Math.random() * 4,
      glow: 5 + Math.random() * 8,
    }));
  }, []);

  const energyOrbs = useMemo<EnergyOrb[]>(() => (
    Array.from({ length: 8 }, (_, id) => ({
      id,
      angle: (id * 360) / 8,
    }))
  ), []);

  const dataBarHeights = useMemo(() => (
    Array.from({ length: 7 }, () => 30 + Math.random() * 70)
  ), []);

  const rainStreams = useMemo<RainStream[]>(() => (
    Array.from({ length: 20 }, (_, id) => ({
      id,
      left: id * 5,
      duration: 2 + Math.random() * 3,
      delay: Math.random() * 5,
    }))
  ), []);

  return (
    <div className="absolute inset-0 pointer-events-none z-5">
      {/* Floating Particles - Enhanced */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className={`absolute ${particle.color} rounded-full opacity-60`}
          style={{
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animation: `floatParticle ${particle.duration}s ease-in-out infinite`,
            animationDelay: `${particle.delay}s`,
            boxShadow: `0 0 ${particle.glow}px currentColor`,
          }}
        />
      ))}

      {/* Orbital Rings with Energy Orbs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px]">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border border-primary-500/20 animate-spin-slow">
          {energyOrbs.slice(0, 4).map((orb, i) => (
            <div
              key={orb.id}
              className="absolute w-3 h-3 bg-primary-400 rounded-full"
              style={{
                top: '50%',
                left: '50%',
                transform: `rotate(${orb.angle}deg) translateX(450px) translateY(-50%)`,
                boxShadow: '0 0 15px rgba(59, 130, 246, 0.8)',
              }}
            >
              <div className="absolute inset-0 bg-primary-400/50 rounded-full ping"></div>
            </div>
          ))}
        </div>
        
        {/* Middle ring */}
        <div className="absolute inset-16 rounded-full border border-purple-500/20" style={{ animation: 'spin 30s linear infinite reverse' }}>
          {energyOrbs.slice(4, 6).map((orb, i) => (
            <div
              key={orb.id}
              className="absolute w-2 h-2 bg-purple-400 rounded-full"
              style={{
                top: '50%',
                left: '50%',
                transform: `rotate(${orb.angle}deg) translateX(380px) translateY(-50%)`,
                boxShadow: '0 0 10px rgba(139, 92, 246, 0.8)',
              }}
            />
          ))}
        </div>
        
        {/* Inner ring */}
        <div className="absolute inset-32 rounded-full border border-cyan-500/20 animate-spin-slow">
          {energyOrbs.slice(6, 8).map((orb, i) => (
            <div
              key={orb.id}
              className="absolute w-2 h-2 bg-cyan-400 rounded-full"
              style={{
                top: '50%',
                left: '50%',
                transform: `rotate(${orb.angle}deg) translateX(310px) translateY(-50%)`,
                boxShadow: '0 0 10px rgba(6, 182, 212, 0.8)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Atmospheric Glow - Multi-layer */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px]">
        <div className="absolute inset-0 bg-primary-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute inset-16 bg-purple-500/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
        <div className="absolute inset-32 bg-cyan-500/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Hexagonal Grid Overlay */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] opacity-20">
        <svg className="w-full h-full animate-spin-slow" viewBox="0 0 100 100">
          <defs>
            <pattern id="hexPattern" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 5 0 L 8 2.5 L 8 7.5 L 5 10 L 2 7.5 L 2 2.5 Z" fill="none" stroke="rgba(59, 130, 246, 0.3)" strokeWidth="0.3" />
            </pattern>
          </defs>
          <circle cx="50" cy="50" r="48" fill="url(#hexPattern)" />
        </svg>
      </div>

      {/* Selection Ripple */}
      {selectedLocation && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          {/* Expanding rings */}
          <div className="absolute inset-0">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-primary-400/30 rounded-full"
                style={{
                  width: '200px',
                  height: '200px',
                  animation: `expandRing 3s ease-out infinite`,
                  animationDelay: `${i * 1}s`,
                }}
              />
            ))}
          </div>

          {/* Pulsing core */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-primary-400 rounded-full animate-pulse shadow-[0_0_20px_rgba(59,130,246,0.8)]">
            <div className="absolute inset-0 bg-primary-400 rounded-full ping"></div>
          </div>
        </div>
      )}

      {/* Data Stream Lines */}
      {selectedLocation && (
        <>
          <svg className="absolute inset-0 w-full h-full">
            <defs>
              <linearGradient id="stream-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="transparent" />
                <stop offset="50%" stopColor="rgba(59, 130, 246, 0.8)" />
                <stop offset="100%" stopColor="transparent" />
              </linearGradient>
            </defs>
            
            {/* Lines connecting to sidebars */}
            <line
              x1="50%"
              y1="50%"
              x2="5%"
              y2="10%"
              stroke="url(#stream-gradient)"
              strokeWidth="2"
              strokeDasharray="5,5"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="0"
                to="10"
                dur="0.5s"
                repeatCount="indefinite"
              />
            </line>

            <line
              x1="50%"
              y1="50%"
              x2="95%"
              y2="10%"
              stroke="url(#stream-gradient)"
              strokeWidth="2"
              strokeDasharray="5,5"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="0"
                to="10"
                dur="0.5s"
                repeatCount="indefinite"
              />
            </line>
          </svg>
        </>
      )}

      {/* Corner Data Indicators - Enhanced */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 flex gap-3">
        {dataBarHeights.map((height, i) => (
          <div
            key={i}
            className="relative w-2 h-16 bg-black/40 border border-primary-400/30 rounded-full overflow-hidden"
          >
            <div
              className="absolute bottom-0 w-full bg-gradient-to-t from-primary-400 to-cyan-400 rounded-full"
              style={{
                height: `${height}%`,
                animation: 'pulse 2s ease-in-out infinite',
                animationDelay: `${i * 0.15}s`,
                boxShadow: '0 0 10px rgba(59, 130, 246, 0.5)',
              }}
            />
          </div>
        ))}
      </div>

      {/* Energy Icons Orbiting */}
      {selectedLocation && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px]">
          {[
            { Icon: Sun, color: 'text-yellow-400', angle: 0 },
            { Icon: Wind, color: 'text-cyan-400', angle: 90 },
            { Icon: Droplets, color: 'text-blue-400', angle: 180 },
            { Icon: Zap, color: 'text-purple-400', angle: 270 },
          ].map((item, i) => (
            <div
              key={i}
              className={`absolute ${item.color} animate-spin-slow`}
              style={{
                top: '50%',
                left: '50%',
                transform: `rotate(${item.angle}deg) translateX(150px) translateY(-50%)`,
                animation: 'orbitIcon 15s linear infinite',
                animationDelay: `${i * 3.75}s`,
              }}
            >
              <div style={{ animation: 'spin 15s linear infinite reverse' }}>
                <item.Icon className="w-6 h-6" style={{ filter: 'drop-shadow(0 0 8px currentColor)' }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Digital Rain Effect */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        {rainStreams.map((stream) => (
          <div
            key={stream.id}
            className="absolute w-px bg-primary-400"
            style={{
              left: `${stream.left}%`,
              height: '100%',
              animation: `digitalRain ${stream.duration}s linear infinite`,
              animationDelay: `${stream.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Lens Flare Effect */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-radial from-white/5 via-primary-500/10 to-transparent rounded-full blur-2xl animate-pulse-slow"></div>
      </div>

      {/* Corner Frame Overlays */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top Left Corner */}
        <div className="absolute top-0 left-0 w-32 h-32">
          <div className="absolute top-4 left-4 w-20 h-20 border-t-2 border-l-2 border-primary-500/30 rounded-tl-lg"></div>
          <div className="absolute top-6 left-6 w-16 h-16 border-t border-l border-cyan-500/20 rounded-tl-lg animate-pulse"></div>
        </div>

        {/* Top Right Corner */}
        <div className="absolute top-0 right-0 w-32 h-32">
          <div className="absolute top-4 right-4 w-20 h-20 border-t-2 border-r-2 border-primary-500/30 rounded-tr-lg"></div>
          <div className="absolute top-6 right-6 w-16 h-16 border-t border-r border-cyan-500/20 rounded-tr-lg animate-pulse"></div>
        </div>

        {/* Bottom Left Corner */}
        <div className="absolute bottom-0 left-0 w-32 h-32">
          <div className="absolute bottom-4 left-4 w-20 h-20 border-b-2 border-l-2 border-primary-500/30 rounded-bl-lg"></div>
          <div className="absolute bottom-6 left-6 w-16 h-16 border-b border-l border-cyan-500/20 rounded-bl-lg animate-pulse"></div>
        </div>

        {/* Bottom Right Corner */}
        <div className="absolute bottom-0 right-0 w-32 h-32">
          <div className="absolute bottom-4 right-4 w-20 h-20 border-b-2 border-r-2 border-primary-500/30 rounded-br-lg"></div>
          <div className="absolute bottom-6 right-6 w-16 h-16 border-b border-r border-cyan-500/20 rounded-br-lg animate-pulse"></div>
        </div>
      </div>

      {/* Circular Progress Rings */}
      <div className="absolute top-8 right-8 w-24 h-24 pointer-events-none">
        <svg className="w-full h-full -rotate-90">
          <circle
            cx="48"
            cy="48"
            r="44"
            fill="none"
            stroke="rgba(59, 130, 246, 0.1)"
            strokeWidth="2"
          />
          <circle
            cx="48"
            cy="48"
            r="44"
            fill="none"
            stroke="rgba(59, 130, 246, 0.6)"
            strokeWidth="2"
            strokeDasharray="276"
            strokeDashoffset="69"
            className="animate-pulse"
          />
        </svg>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary-400 text-xs font-mono font-bold">
          75%
        </div>
      </div>
    </div>
  );
}

const areLocationsEqual = (
  prev: EarthAnimationsProps,
  next: EarthAnimationsProps
) => {
  if (!prev.selectedLocation || !next.selectedLocation) {
    return prev.selectedLocation === next.selectedLocation;
  }

  return (
    prev.selectedLocation.latitude === next.selectedLocation.latitude &&
    prev.selectedLocation.longitude === next.selectedLocation.longitude
  );
};

export default memo(EarthAnimationsComponent, areLocationsEqual);
