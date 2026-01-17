import { useEffect, useState } from 'react';

/**
 * Detects when we should switch to a lighter visual mode to keep scrolling smooth.
 * Falls back to reduced motion when users request it, or on lower-powered devices.
 */
export function usePerformanceMode() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [autoReduced, setAutoReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setPrefersReducedMotion(mediaQuery.matches);

    handleChange();
    mediaQuery.addEventListener('change', handleChange);

    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const evaluate = () => {
      const narrowViewport = window.innerWidth < 1200;
      const lowCpu =
        typeof navigator !== 'undefined' &&
        'hardwareConcurrency' in navigator &&
        typeof navigator.hardwareConcurrency === 'number' &&
        navigator.hardwareConcurrency > 0 &&
        navigator.hardwareConcurrency <= 4;

      setAutoReduced(narrowViewport || lowCpu);
    };

    evaluate();
    window.addEventListener('resize', evaluate);
    return () => window.removeEventListener('resize', evaluate);
  }, []);

  return prefersReducedMotion || autoReduced;
}


