import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, TrendingUp, MapPin } from 'lucide-react';
import { LocationData } from '../types';
import LocationDetails from './LocationDetails';
import KeplerPanel from './KeplerPanel';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  location: LocationData | null;
  onStreetViewClick?: () => void;
}

export default function Sidebar({ isOpen, onClose, location, onStreetViewClick }: SidebarProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-[900px] xl:max-w-[1040px] glass-strong border-l border-white/10 z-50 shadow-2xl overflow-y-auto backdrop-blur-2xl"
          >
            <div className="p-5 border-b border-white/10 flex items-center justify-between glass">
              <div className="flex items-center gap-3">
                <div className="p-2 glass rounded-lg neon-glow">
                  <Zap className="w-6 h-6 text-primary-400 pulse-glow" />
                </div>
                <h2 className="text-xl font-bold gradient-text">TerraWatt AI</h2>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-lg ripple"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {location && (
                <div className="glass rounded-xl p-4 border border-white/10 tilt-3d shimmer w-full">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="w-5 h-5 text-primary-400 pulse-glow" />
                    <h3 className="font-semibold text-white gradient-text">Selected Location</h3>
                  </div>
                  <LocationDetails location={location} onStreetViewClick={onStreetViewClick} />
                </div>
              )}

              <KeplerPanel />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

