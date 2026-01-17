import { useEffect, useMemo, useRef, useState } from 'react';
import Spline from '@splinetool/react-spline';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Brain,
  ChevronDown,
  Code,
  Cpu,
  Globe,
  Layers,
  MapPin,
  Play,
  Satellite,
  Sparkles,
  Terminal,
  Zap
} from 'lucide-react';
import { usePerformanceMode } from '../hooks/usePerformanceMode';

interface LandingPageProps {
  onEnter: () => void;
}

type MissionStage = {
  id: string;
  label: string;
  stage: string;
  type: 'hero' | 'phase';
  description?: string;
  overlay?: string;
  accent?: string;
  checklist?: string[];
  metrics?: { label: string; value: string; detail?: string }[];
  status?: string;
  cta?: string;
};

const heroCards = [
  {
    title: 'Orbital Sensors',
    value: '98.7%',
    detail: 'precision lock',
    icon: Satellite
  },
  {
    title: 'Layer Fusion',
    value: '12 feeds',
    detail: 'weather • terrain • NDVI',
    icon: Layers
  },
  {
    title: 'AI Confidence',
    value: '0.91',
    detail: 'real-time signal',
    icon: Activity
  }
];

const stageData: MissionStage[] = [
  {
    id: 'boot-sequence',
    label: 'Boot Sequence',
    stage: '00',
    type: 'hero',
    description: 'Command the TerraWatt console and choreograph renewable intelligence through a cinematic scroll journey.'
  },
  {
    id: 'initiate-scan',
    label: 'Initiate Planetary Scan',
    stage: '01',
    type: 'phase',
    description: 'Synchronize orbital beacons, capture irradiance, humidity, and elevation streams across the globe.',
    overlay: 'radial-gradient(circle at top, rgba(14,165,233,0.3), transparent 70%)',
    accent: '#0ea5e9',
    checklist: [
      'Lock multi-spectrum satellites',
      'Calibrate irradiance probes',
      'Prime atmospheric sensors'
    ],
    metrics: [
      { label: 'Scan Radius', value: '42,000 km' },
      { label: 'Data Streams', value: '12 live feeds' },
      { label: 'Latency', value: '0.7s', detail: 'edge optimized' },
      { label: 'Signal', value: '↑ Stable', detail: 'telemetry nominal' }
    ],
    status: 'SCAN-LINK STABLE'
  },
  {
    id: 'decode-climate',
    label: 'Decode Climate Layers',
    stage: '02',
    type: 'phase',
    description: 'Blend weather, terrain, and historical performance into a living hologram of opportunity.',
    overlay: 'radial-gradient(circle at center, rgba(139,92,246,0.25), transparent 75%)',
    accent: '#a855f7',
    checklist: [
      'Overlay hydro + solar corridors',
      'Detect anomalies & cloud cover',
      'Rank renewable candidates'
    ],
    metrics: [
      { label: 'Layer Stack', value: '27 datasets' },
      { label: 'GPU Load', value: '63%', detail: 'deck.gl' },
      { label: 'Insight Speed', value: '120 ms' },
      { label: 'Confidence', value: '0.88', detail: 'AI consensus' }
    ],
    status: 'ANALYSIS LOOP RUNNING'
  },
  {
    id: 'deploy-strategy',
    label: 'Deploy TerraWatt Strategy',
    stage: '03',
    type: 'phase',
    description: 'Pinpoint the optimal renewable mix and surface the narrative stakeholders can act on immediately.',
    overlay: 'radial-gradient(circle at 20% 80%, rgba(16,185,129,0.25), transparent 65%)',
    accent: '#10b981',
    checklist: [
      'Translate AI output into actions',
      'Simulate resilience per source',
      'Generate executive briefing'
    ],
    metrics: [
      { label: 'Recommended Mix', value: 'Solar + Wind' },
      { label: 'Projected Yield', value: '+37%' },
      { label: 'CO₂ Offset', value: '1.2 Mt/yr' },
      { label: 'Alert Level', value: 'Green', detail: 'all clear' }
    ],
    status: 'STRATEGY READY',
    cta: 'Deploy Strategy'
  }
];

const storylineFrames = [
  {
    id: 'solar-dawn',
    title: 'Solar Dawn Sweep',
    subtitle: 'Terminator Corridor Online',
    detail: 'Sunrise band exposes Sahara through the Arabian range with uninterrupted irradiance. Deploy flexible mirrors to capture the surge.',
    badge: 'Irradiance +18%',
    accent: '#f97316',
    gradient: 'linear-gradient(135deg, rgba(249,115,22,0.25), rgba(14,165,233,0.08))'
  },
  {
    id: 'polar-stream',
    title: 'Polar Jet Loop',
    subtitle: 'Circumpolar Winds Stabilized',
    detail: 'Jet stream bends create a corridor over the North Atlantic. Ideal for offshore turbines with synchronized gusts.',
    badge: 'Wind 12.4 m/s',
    accent: '#0ea5e9',
    gradient: 'linear-gradient(135deg, rgba(14,165,233,0.25), rgba(14,116,144,0.08))'
  },
  {
    id: 'hydro-fall',
    title: 'Cascade Hydrofall',
    subtitle: 'Andean Reservoir Sync',
    detail: 'Sequential rainfall pulses align across Andean walls giving hydroelectric plants 27% more headroom.',
    badge: 'Hydro +27%',
    accent: '#22c55e',
    gradient: 'linear-gradient(135deg, rgba(16,185,129,0.25), rgba(15,118,110,0.08))'
  },
  {
    id: 'biome-breath',
    title: 'Biome Breath Cycle',
    subtitle: 'Savannah Respiration Detected',
    detail: 'NDVI oscillations show biomass surge windows. Route bio-reactors to mid-latitude belts for constant feedstock.',
    badge: 'NDVI Spike',
    accent: '#a855f7',
    gradient: 'linear-gradient(135deg, rgba(168,85,247,0.3), rgba(59,130,246,0.08))'
  }
];

const aiWhispers = [
  'AI core: Tracking humidity collapse over Altiplano — recommend wind-hydro blend.',
  'Quantum mesh: Solar terminator shift detected. Reposition orbital mirrors +2°.',
  'Signal: Biomass respiration high in savannah arc; optimize biomass routing.',
  'Telemetry: Jet stream shear steady. Extend offshore wind dispatch window by 4h.'
];

const minimapTargets = [
  { id: 'initiate-scan', label: 'Pan-Atlantic', angle: 25, radius: 34 },
  { id: 'decode-climate', label: 'Indic Steppe', angle: 145, radius: 36 },
  { id: 'deploy-strategy', label: 'Pacific Rim', angle: 260, radius: 30 }
];

export default function LandingPage({ onEnter }: LandingPageProps) {
  const reduceMotion = usePerformanceMode();
  const [prefMode, setPrefMode] = useState<'auto' | 'cinematic'>('auto');
  const [cinematicTheme, setCinematicTheme] = useState<'interstellar' | 'oppenheimer'>('oppenheimer');
  const [showTechStack, setShowTechStack] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [splineLoading, setSplineLoading] = useState(true);
  const [typedText, setTypedText] = useState('');
  const [activeStage, setActiveStage] = useState(0);
  const [activeStory, setActiveStory] = useState(0);
  const [aiWhisperIndex, setAiWhisperIndex] = useState(0);
  const [launchDoorsOpen, setLaunchDoorsOpen] = useState(false);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const text = '> Initializing TerraWatt command console...';
    let index = 0;
    const interval = setInterval(() => {
      if (index <= text.length) {
        setTypedText(text.substring(0, index));
        index += 1;
      } else {
        clearInterval(interval);
      }
    }, 40);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const nextIndex = Number(entry.target.getAttribute('data-stage-index'));
            setActiveStage((prev) => (prev === nextIndex ? prev : nextIndex));
          }
        });
      },
      { threshold: 0.55 }
    );

    stageRefs.current.forEach((section) => section && observer.observe(section));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => setLaunchDoorsOpen(true), 600);
    return () => clearTimeout(timeout);
  }, []);

  const scrollToStage = (index: number) => {
    stageRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    const timelineInterval = setInterval(
      () => setActiveStory((prev) => (prev + 1) % storylineFrames.length),
      6000
    );
    return () => clearInterval(timelineInterval);
  }, []);

  useEffect(() => {
    const whisperInterval = setInterval(
      () => setAiWhisperIndex((prev) => (prev + 1) % aiWhispers.length),
      5000
    );
    return () => clearInterval(whisperInterval);
  }, []);

  const highlightedTarget = minimapTargets[activeStage - 1];
  const earthModes = ['wire', 'heat', 'cloud', 'aurora'];
  const earthMode = earthModes[Math.min(activeStage, earthModes.length - 1)] || 'wire';
  const splineScenes = useMemo(
    () => ({
      interstellar: 'https://prod.spline.design/mhc7sHFq6FzKiua1/scene.splinecode',
      oppenheimer: 'https://prod.spline.design/qS-hWTCLiFRWm2rQ/scene.splinecode'
    }),
    []
  );
  const splineScene =
    prefMode === 'cinematic' ? splineScenes[cinematicTheme] : splineScenes.interstellar;
  const planetStyle = useMemo(
    () => ({
      transform: 'rotateX(0deg) rotateY(0deg) scale(1)',
      transition: 'none'
    }),
    []
  );
  const orbitStyle = useMemo(
    () => ({
      transform: 'translate(-50%, -50%) scale(1)'
    }),
    []
  );
  const glyphs = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, index) => ({
        left: `${Math.random() * 100}%`,
        delay: `${index * 0.8}s`,
        duration: `${12 + Math.random() * 6}s`
      })),
    []
  );

  const effectiveReduceMotion = prefMode === 'cinematic' ? false : reduceMotion;
  const themeClass = prefMode === 'cinematic' ? `theme-${cinematicTheme}` : 'theme-default';
  const shellClass = `mission-shell mode-${earthMode} ${themeClass} ${effectiveReduceMotion ? 'mission-shell--lite' : ''}`;
  const scrollClass = `mission-scroll ${effectiveReduceMotion ? 'mission-scroll-lite' : ''}`;
  const enableHeavyEffects = !effectiveReduceMotion;

  return (
    <div className={shellClass}>
      <div className={`mission-launch-overlay ${launching ? 'active' : ''}`}>
        <div className="mission-launch-overlay__rocket" />
        <div className="mission-launch-overlay__trail" />
      </div>
      <div className="mission-performance-toggle">
        <button
          className="mission-performance-toggle__btn"
          onClick={() => setPrefMode((prev) => (prev === 'cinematic' ? 'auto' : 'cinematic'))}
        >
          {prefMode === 'cinematic' ? 'Disable Cinematic Effects' : 'Enable Cinematic Effects'}
        </button>
        {prefMode === 'auto' && !enableHeavyEffects && (
          <p className="mission-performance-toggle__hint">
            Lightweight mode enabled automatically for smooth scrolling.
          </p>
        )}
        {prefMode === 'cinematic' && (
          <div className="mission-theme-selector">
            <span className="mission-theme-selector__label">Cinematic palette</span>
            <div className="mission-theme-selector__chips">
              <button
                className={`mission-theme-chip ${cinematicTheme === 'oppenheimer' ? 'active' : ''}`}
                onClick={() => setCinematicTheme('oppenheimer')}
              >
                Oppenheimer
              </button>
              <button
                className={`mission-theme-chip ${cinematicTheme === 'interstellar' ? 'active' : ''}`}
                onClick={() => setCinematicTheme('interstellar')}
              >
                Interstellar
              </button>
            </div>
          </div>
        )}
      </div>

      {enableHeavyEffects ? (
        <div className="mission-background" aria-hidden="true">
          {splineLoading && (
            <div className="mission-loader">
              <Terminal className="w-8 h-8 text-green-400 animate-pulse" />
              <span className="text-green-400 font-mono text-sm">loading earth.holo()</span>
            </div>
          )}
          <div className="mission-planet-orbit" style={orbitStyle}>
            <div className="mission-planet" style={planetStyle}>
              <Spline
                scene={splineScene}
                onLoad={() => setSplineLoading(false)}
              />
            </div>
          </div>
          <div className="mission-stream mission-stream--solar" />
          <div className="mission-stream mission-stream--wind" />
          <div className="mission-stream mission-stream--hydro" />
          <div className="mission-grid" />
          <div className="mission-stars" />
          <div className="mission-noise" />
          <div className="mission-watermark-mask" aria-hidden="true" />
          <div className={`mission-launch-door mission-launch-door--left ${launchDoorsOpen ? 'open' : ''}`} />
          <div className={`mission-launch-door mission-launch-door--right ${launchDoorsOpen ? 'open' : ''}`} />
          <div className="mission-light-rails">
            {[...Array(4)].map((_, index) => (
              <span key={index} style={{ animationDelay: `${index * 2}s` }} />
            ))}
          </div>
          <div className="mission-glyph-layer">
            {glyphs.map((glyph, index) => (
              <span
                key={`${glyph.left}-${index}`}
                className="mission-glyph"
                style={{
                  left: glyph.left,
                  animationDelay: glyph.delay,
                  animationDuration: glyph.duration
                }}
              />
            ))}
          </div>
          <div key={activeStage} className="mission-ripple" />
        </div>
      ) : (
        <div className="mission-background-lite" aria-hidden="true">
          <div className="mission-background-lite__orb" />
          <div className="mission-background-lite__grid" />
        </div>
      )}

      <div className={`mission-progress hidden xl:flex flex-col gap-6 fixed top-1/2 right-10 -translate-y-1/2 z-30 ${activeStage > 0 ? 'mission-progress--visible' : ''}`}>
        {stageData.map((stage, index) => (
          <button
            key={stage.id}
            onClick={() => scrollToStage(index)}
            className={`mission-progress-item ${activeStage === index ? 'active' : ''}`}
          >
            <span className="mission-progress-stage">{stage.stage.padStart(2, '0')}</span>
            <span className="mission-progress-label">{stage.label}</span>
          </button>
        ))}
      </div>

      <div className="mission-ai-hud">
        <div className="mission-ai-holo" />
        <div className="mission-ai-panel">
          <div className="mission-ai-label">AI WHISPER • SYNAPTIC LINK</div>
          <p className="mission-ai-message">{aiWhispers[aiWhisperIndex]}</p>
        </div>
      </div>

      <div className="mission-minimap">
        <div className="mission-minimap-core">
          <div className="mission-minimap-rings" />
          <div className="mission-minimap-plane" />
          {minimapTargets.map((target) => (
            <div
              key={target.id}
              className={`mission-minimap-target ${highlightedTarget?.id === target.id ? 'active' : ''}`}
              style={{ transform: `rotate(${target.angle}deg) translate(${target.radius}px)` }}
            >
              <span>{target.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={scrollClass}>
        {stageData.map((stage, index) => (
          <section
            key={stage.id}
            ref={(el: HTMLDivElement | null) => {
              stageRefs.current[index] = el;
            }}
            className={`mission-phase ${stage.type === 'hero' ? 'mission-phase-hero' : ''}`}
            data-stage-index={index}
          >
            {stage.type === 'hero' ? (
              <div className="mission-hero">
                <div className="mission-bridge-panel">
                  <div className="mission-terminal hover-lock">
                    <div className="mission-terminal-header">
                      <div className="mission-terminal-dots">
                        <span className="dot dot-red" />
                        <span className="dot dot-yellow" />
                        <span className="dot dot-green" />
                      </div>
                      <span className="mission-terminal-path">~/terrawatt/command</span>
                    </div>
                    <div className="mission-terminal-body">
                      <span className="text-green-400">{typedText}</span>
                      <span className="animate-pulse text-green-400">_</span>
                    </div>
                  </div>

                  <p className="mission-stage-label">{stage.label}</p>
                  <h1 className="mission-title">
                    <span className="glitch-text" data-text="TerraWatt">
                      TerraWatt
                    </span>{' '}
                    Command
                  </h1>
                  <p className="mission-description">{stage.description}</p>

                  <div className="mission-stats">
                    <div>
                      <p className="mission-stat-label">Live Telemetry</p>
                      <p className="mission-stat-value">15 feeds</p>
                    </div>
                    <div>
                      <p className="mission-stat-label">Orbital Drift</p>
                      <p className="mission-stat-value text-cyan-400">0.03°</p>
                    </div>
                    <div>
                      <p className="mission-stat-label">AI Readiness</p>
                      <p className="mission-stat-value text-green-400">ONLINE</p>
                    </div>
                  </div>

                  <div className="mission-cta-group">
                    <button className="mission-primary-cta" onClick={onEnter}>
                      <div className="mission-primary-cta-glow" />
                      <span className="relative z-10 flex items-center gap-3">
                        <Play className="w-5 h-5" />
                        Start Exploration
                        <ArrowRight className="w-5 h-5" />
                      </span>
                    </button>
                    <div className="mission-secondary-cta">
                      <span className="text-xs font-mono text-gray-400 uppercase">tap into earth core</span>
                      <ChevronDown className="w-4 h-4 text-primary-300 animate-bounce" />
                    </div>
                  </div>
                </div>

                <div className="mission-console-grid mission-bridge-panel">
                  {heroCards.map((card) => {
                    const Icon = card.icon;
                    return (
                      <div key={card.title} className="mission-console-card hover-lock">
                        <div className="mission-console-icon">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="mission-console-label">{card.title}</p>
                          <p className="mission-console-value">{card.value}</p>
                          <p className="mission-console-detail">{card.detail}</p>
                        </div>
                      </div>
                    );
                  })}

                  <div className="mission-console-card mission-console-card-wide">
                    <div className="mission-scanline">
                      <Cpu className="w-10 h-10 text-primary-300" />
                      <div>
                        <p className="mission-console-label">AI Signal</p>
                        <p className="mission-console-value">SYNAPTIC MODE</p>
                        <p className="mission-console-detail">autonomous reasoning engaged</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mission-storyline">
                  <div
                    className="mission-storyline-preview hover-lock"
                    style={{ background: storylineFrames[activeStory].gradient }}
                  >
                    <span className="mission-storyline-badge" style={{ color: storylineFrames[activeStory].accent }}>
                      {storylineFrames[activeStory].badge}
                    </span>
                    <p className="mission-storyline-subtitle">{storylineFrames[activeStory].subtitle}</p>
                    <h3>{storylineFrames[activeStory].title}</h3>
                    <p className="mission-storyline-detail">{storylineFrames[activeStory].detail}</p>
                  </div>
                  <div className="mission-storyline-carousel">
                    {storylineFrames.map((frame, storyIndex) => (
                      <button
                        key={frame.id}
                        className={`mission-story-card hover-lock ${activeStory === storyIndex ? 'active' : ''}`}
                        onClick={() => setActiveStory(storyIndex)}
                      >
                        <span className="mission-story-dot" style={{ background: frame.accent }} />
                        <div>
                          <p className="mission-story-title">{frame.title}</p>
                          <p className="mission-story-subtext">{frame.subtitle}</p>
                        </div>
                        <span className="mission-story-index">{`0${storyIndex + 1}`}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mission-bridge-lines" aria-hidden="true">
                  <span />
                  <span />
                </div>
              </div>
            ) : (
              <div className="mission-phase-grid">
                <div className="phase-overlay" style={{ background: stage.overlay }} />
                <div className="mission-phase-content hover-lock">
                  <p className="mission-stage-label">
                    <span>{stage.stage.padStart(2, '0')}</span>
                    <span className="mission-stage-divider" />
                    {stage.label}
                  </p>
                  <h2>{stage.label}</h2>
                  <p className="mission-description">{stage.description}</p>

                  <ul className="mission-checklist">
                    {stage.checklist?.map((item) => (
                      <li key={item}>
                        <Activity className="w-4 h-4" style={{ color: stage.accent }} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {stage.cta && (
                    <button
                      className="ghost-button"
                      style={{ borderColor: stage.accent, color: stage.accent }}
                      onClick={onEnter}
                    >
                      {stage.cta}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="mission-phase-hud hover-lock">
                  <div className="mission-phase-status">
                    <span className="mission-phase-status-dot" style={{ background: stage.accent }} />
                    <p>{stage.status}</p>
                  </div>
                  <div className="mission-metrics-grid">
                    {stage.metrics?.map((metric) => (
                      <div key={metric.label} className="mission-metric">
                        <p className="mission-metric-label">{metric.label}</p>
                        <p className="mission-metric-value">{metric.value}</p>
                        {metric.detail && <p className="mission-metric-detail">{metric.detail}</p>}
                      </div>
                    ))}
                  </div>
                  <div className="mission-phase-footer">
                    <p>Telemetry pinned • Earth remains visible behind the console at all times.</p>
                  </div>
                </div>
              </div>
            )}
          </section>
        ))}

        {/* Features Grid */}
        <section className="mission-section mission-section--grid no-snap">
          <div className="mission-section-header text-center">
            <div className="mission-pill">
              <Sparkles className="w-5 h-5 text-primary-400" />
              <span>FEATURES</span>
            </div>
            <h2 className="mission-title-xl">
              <span className="glitch-text" data-text="Everything">
                Everything
              </span>
              <span className="gradient-text"> You Need</span>
            </h2>
            <p>Production-ready platform with enterprise-grade capabilities</p>
          </div>

          <div className="mission-feature-grid">
            <article className="mission-feature-card mission-feature-card--xl hover-lock">
              <div className="mission-feature-glow" />
              <Globe className="w-16 h-16 text-blue-400 mb-6 relative z-10" />
              <h3>3D Earth Visualization</h3>
              <p>
                Powered by CesiumJS, explore Earth with real-time satellite imagery, terrain data, and interactive
                layers.
              </p>
              <div className="mission-feature-tags">
                {['NASA GIBS', 'Deck.gl GPU', 'Multi-Layer', 'Real-Time'].map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </article>

            <article className="mission-feature-card hover-lock">
              <Brain className="w-12 h-12 text-purple-400 mb-4" />
              <h3>AI Predictions</h3>
              <p>Smart renewable energy recommendations.</p>
              <span className="mission-feature-index">AI</span>
            </article>

            <article className="mission-feature-card hover-lock">
              <MapPin className="w-12 h-12 text-orange-400 mb-4" />
              <h3>Street View</h3>
              <p>Immersive Google Maps integration.</p>
              <span className="mission-feature-index">360°</span>
            </article>

            <article className="mission-feature-card hover-lock">
              <div className="flex items-center justify-between mb-4">
                <BarChart3 className="w-12 h-12 text-teal-400" />
                <div className="mission-micro-bars">
                  {[60, 80, 40, 90, 70].map((h) => (
                    <span key={h} style={{ height: `${h}px` }}>
                      <i style={{ height: `${h}%` }} />
                    </span>
                  ))}
                </div>
              </div>
              <h3>Real-Time Analytics</h3>
              <p>Weather, elevation, NDVI, and more.</p>
            </article>

            <article className="mission-feature-card hover-lock text-center">
              <Satellite className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
              <h3>Satellite Relay</h3>
              <p>Live data streamed 24/7 from multi-orbit constellations.</p>
              <div className="mission-feature-index">LIVE</div>
            </article>
          </div>

          <div className="mission-section-footer">
            <button
              onClick={() => {
                setShowTechStack((prev) => !prev);
                if (!showTechStack) {
                  requestAnimationFrame(() => {
                    document.getElementById('tech')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  });
                }
              }}
              className={`mission-ghost-btn ${showTechStack ? 'mission-ghost-btn--open' : ''}`}
            >
              <Code className="w-4 h-4" />
              <span>{showTechStack ? 'Hide Technology Stack' : 'View Technology Stack'}</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Technology Section */}
        {showTechStack && (
        <section id="tech" className="mission-section mission-section--tech no-snap">
          <div className="mission-tech-grid">
            <article className="mission-tech-holo hover-lock">
              <div className="mission-tech-radar">
                <div className="mission-tech-radar-line" />
                <div className="mission-tech-radar-dot" />
                <div className="mission-tech-radar-dot" style={{ animationDelay: '1.4s' }} />
              </div>
              <div>
                <p className="mission-tech-label">STACK VECTOR</p>
                <h3>Orbital Data Mesh</h3>
                <p>
                  TerraWatt stitches together satellites, GPU renderers, AI inference and atmospheric models using a
                  low-latency holo bus.
                </p>
              </div>
              <div className="mission-tech-tags">
                {['Cesium', 'Deck.gl', 'AI Core', 'Realtime Bus'].map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </article>

            <div className="mission-terminal-pane hover-lock">
              <div className="mission-terminal-header">
                <Terminal className="w-4 h-4 text-green-400" />
                <span>tech-stack.sh</span>
              </div>
              <div className="mission-terminal-body">
                <div className="mission-terminal-columns">
                  <div>
                    <div className="mission-terminal-label">$ cat visualization.stack</div>
                    <ul>
                      {['CesiumJS (3D Engine)', 'Deck.gl (GPU Rendering)', 'Google Maps (Street View)', 'NASA GIBS (Satellite)'].map(
                        (item) => (
                          <li key={item}>
                            <span>▸</span>
                            {item}
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                  <div>
                    <div className="mission-terminal-label">$ cat ai-data.stack</div>
                    <ul>
                      {['FastAPI (Backend)', 'Open-Meteo (Weather)', 'OpenTopography (Elevation)', 'AI Models (Predictions)'].map(
                        (item) => (
                          <li key={item}>
                            <span>▸</span>
                            {item}
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                </div>
                <div className="mission-terminal-footer">
                  <span className="animate-pulse">█</span> Ready to deploy
                </div>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* Final CTA */}
        <section className="mission-section mission-section--cta no-snap">
          <div className="mission-cta">
            <div className="mission-cta-holo" />
            <div className="mission-cta-radar mission-cta-radar--outer" />
            <div className="mission-cta-radar mission-cta-radar--inner" />
            <div className="mission-cta-content">
              <div className="mission-cta-main">
                <p className="mission-cta-label">$ tech-stack.sh --launch mission</p>
                <h2>
                  <span className="glitch-text" data-text="Ready for Launch?">
                    Ready for Launch?
                  </span>
                </h2>
                <p>
                  &gt; Initiate the TerraWatt console, sync satellite layers, and let the AI navigator assemble the
                  optimal renewable mix in real time.
                </p>

                <div className="mission-cta-telemetry">
                  {[
                    { label: 'Solar Yield', value: '+91%', accent: 'solar' },
                    { label: 'Wind Corridor', value: '12.4 m/s', accent: 'wind' },
                    { label: 'AI Confidence', value: '0.94', accent: 'ai' },
                    { label: 'Latency', value: '120 ms', accent: 'latency' },
                  ].map((stat) => (
                    <div key={stat.label} className={`mission-cta-telemetry-card mission-cta-telemetry-card--${stat.accent}`}>
                      <span>{stat.label}</span>
                      <strong>{stat.value}</strong>
                    </div>
                  ))}
                </div>

                <div className="mission-cta-actions">
                  <div className={`mission-cta-launch-sequence ${launching ? 'launching' : ''}`}>
                    <div className="mission-cta-launch-tower" />
                    <div className="mission-cta-launch-plume" />
                    <div className="mission-cta-launch-rocket">
                      <div className="mission-cta-launch-window" />
                      <div className="mission-cta-launch-nozzle" />
                    </div>
                    <div className="mission-cta-launch-countdown">
                      {['T-03', 'T-02', 'T-01', 'IGNITION'].map((step, idx) => (
                        <span key={step} style={{ animationDelay: `${idx * 0.6}s` }}>
                          {step}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    className="mission-cta-button mission-cta-button--primary"
                    onClick={() => {
                      if (launching) return;
                      setLaunching(true);
                      setTimeout(() => {
                        onEnter();
                        setLaunching(false);
                      }, 1800);
                    }}
                  >
                    <div className="mission-cta-button-glow" />
                    <Zap className="w-5 h-5" />
                    {launching ? 'Launching…' : 'Launch App'}
                    <span className="mission-cta-button-meta">[ ENTER CONSOLE ]</span>
                  </button>
                  <button className="mission-cta-button mission-cta-button--ghost">
                    View Mission Plan
                  </button>
                </div>
              </div>

              <div className="mission-cta-console">
                <div className="mission-cta-console-header">
                  <span>mission.log</span>
                  <div className="mission-cta-live">
                    <span className="mission-cta-live-dot" />
                    LIVE
                  </div>
                </div>
                <div className="mission-cta-console-body">
                  <p>
                    <span className="mission-cta-console-prompt">$</span> ./tech-stack.sh --compose
                  </p>
                  <ul>
                    <li>
                      <span>▸</span> Cesium + Deck.gl &mdash; planet-scale rendering
                    </li>
                    <li>
                      <span>▸</span> FastAPI + AI inference &mdash; renewable intelligence core
                    </li>
                    <li>
                      <span>▸</span> NASA GIBS · Open-Meteo · OpenTopography &mdash; live data feeds
                    </li>
                    <li>
                      <span>▸</span> Mission output &mdash; solar / wind / hydro briefing + API hooks
                    </li>
                  </ul>
                  <div className="mission-cta-console-footer">
                    <span>status:</span> synchronized ▒▒▒▒▒▒▒▒▒▒ 100%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mission-section mission-section--footer no-snap">
          <div className="mission-footer">
            <div className="mission-footer-brand">
              <div className="mission-footer-icon">
                <Zap className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <p>TerraWatt AI</p>
                <span>v1.0.0</span>
              </div>
            </div>
            <p>© 2024 • Built with CesiumJS, AI & ❤️</p>
          </div>
        </footer>
      </div>
    </div>
  );
}