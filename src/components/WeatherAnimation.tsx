import { useEffect, useRef } from 'react';
import { useWeatherData } from '../hooks/useWeatherData';
import { LocationData } from '../types';

interface WeatherAnimationProps {
  location: LocationData | null;
  enabled: boolean;
}

export default function WeatherAnimation({ location, enabled }: WeatherAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { weather } = useWeatherData(location);

  useEffect(() => {
    if (!enabled || !canvasRef.current || !weather) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
    }> = [];

    // Create cloud particles
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (weather.windSpeed / 10) * (Math.random() - 0.5),
        vy: Math.random() * 0.5,
        size: Math.random() * 30 + 10,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      ctx.fillStyle = `rgba(255, 255, 255, ${weather.cloudCover / 100})`;
      
      particles.forEach((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;
        if (particle.y < 0) particle.y = canvas.height;
        if (particle.y > canvas.height) particle.y = 0;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      });

      requestAnimationFrame(animate);
    };

    animate();
  }, [enabled, weather]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none opacity-50"
      style={{ zIndex: 1000 }}
    />
  );
}

