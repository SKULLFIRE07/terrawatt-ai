import { ReactNode } from 'react';

interface HUDPanelProps {
  children: ReactNode;
  className?: string;
  title?: string;
  cornerColor?: string;
}

export default function HUDPanel({ children, className = '', title, cornerColor = 'primary' }: HUDPanelProps) {
  // Check if this panel contains SearchBar (for overflow handling)
  const isSearchPanel = title === 'SEARCH';
  
  return (
    <div 
      className={`relative hud-panel ${className}`}
      style={isSearchPanel ? { overflow: 'visible', zIndex: 9999 } : {}}
    >
      {/* Corner Brackets */}
      <div className={`hud-corners hud-corners-${cornerColor}`}>
        {/* Top Left */}
        <svg className="absolute top-0 left-0 w-6 h-6 text-current" viewBox="0 0 24 24">
          <path d="M0 8 L0 0 L8 0" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        
        {/* Top Right */}
        <svg className="absolute top-0 right-0 w-6 h-6 text-current" viewBox="0 0 24 24">
          <path d="M24 8 L24 0 L16 0" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        
        {/* Bottom Left */}
        <svg className="absolute bottom-0 left-0 w-6 h-6 text-current" viewBox="0 0 24 24">
          <path d="M0 16 L0 24 L8 24" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        
        {/* Bottom Right */}
        <svg className="absolute bottom-0 right-0 w-6 h-6 text-current" viewBox="0 0 24 24">
          <path d="M24 16 L24 24 L16 24" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>

      {/* Panel Content */}
      <div 
        className={`relative z-10 glass-strong rounded-xl p-4 border border-white/10`}
        style={isSearchPanel ? { overflow: 'visible' } : {}}
      >
        {title && (
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/10">
            <div className={`w-2 h-2 rounded-full bg-${cornerColor}-400 animate-pulse`}></div>
            <h3 className="font-mono text-sm text-gray-400 uppercase tracking-widest">{title}</h3>
          </div>
        )}
        {children}
      </div>

      {/* Scanline Effect */}
      <div className="absolute inset-0 pointer-events-none scanlines rounded-xl"></div>
    </div>
  );
}

