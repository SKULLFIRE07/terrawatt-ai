import { useState, useEffect } from 'react';
import { Calendar, Play, Pause } from 'lucide-react';
import { format } from 'date-fns';

interface TimeSliderProps {
  onTimeChange: (date: Date) => void;
}

export default function TimeSlider({ onTimeChange }: TimeSliderProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  const startDate = new Date();
  startDate.setFullYear(startDate.getFullYear() - 10);
  const endDate = new Date();
  endDate.setFullYear(endDate.getFullYear() + 1);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = new Date(e.target.value);
    setCurrentDate(newDate);
    onTimeChange(newDate);
  };

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
  };

  // Simulate time progression
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentDate((prev) => {
        const next = new Date(prev);
        next.setDate(next.getDate() + playbackSpeed);
        
        if (next > endDate) {
          setIsPlaying(false);
          return prev;
        }
        
        onTimeChange(next);
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, endDate, onTimeChange]);

  return (
    <div className="relative">
      <div className="space-y-3">
        <div className="bg-black/40 border border-primary-500/30 rounded-lg px-4 py-3 text-center">
          <div className="text-xs font-mono text-gray-500 uppercase mb-1">Date</div>
          <div className="text-lg font-mono font-bold text-white">
            {format(currentDate, 'MMM d, yyyy')}
          </div>
        </div>

        <div className="relative">
          <input
            type="range"
            min={startDate.getTime()}
            max={endDate.getTime()}
            value={currentDate.getTime()}
            onChange={(e) => handleDateChange({ target: { value: new Date(parseInt(e.target.value)).toISOString().split('T')[0] } } as any)}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
            style={{
              background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((currentDate.getTime() - startDate.getTime()) / (endDate.getTime() - startDate.getTime())) * 100}%, #374151 ${((currentDate.getTime() - startDate.getTime()) / (endDate.getTime() - startDate.getTime())) * 100}%, #374151 100%)`
            }}
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={togglePlayback}
            className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-white text-xs font-mono uppercase transition-all duration-200 ${
              isPlaying 
                ? 'bg-green-500/20 border border-green-400/50 text-green-400' 
                : 'bg-primary-500/20 border border-primary-400/50 text-primary-400 hover:bg-primary-500/30'
            }`}
          >
            {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <select
            value={playbackSpeed}
            onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
            className="bg-black/40 border border-gray-700 text-white px-3 py-2 rounded-lg text-xs font-mono focus:outline-none focus:border-primary-500 flex-1"
          >
            <option value={1}>1x</option>
            <option value={7}>7x</option>
            <option value={30}>30x</option>
            <option value={365}>365x</option>
          </select>
        </div>
      </div>
    </div>
  );
}

