import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Plus, Minus } from 'lucide-react';
import { TimerSession } from '../types';

interface TimerViewProps {
  initialDuration?: number; // Optional initial duration passed from AI
  initialLabel?: string;
  onComplete?: (session: TimerSession) => void;
}

const TimerView: React.FC<TimerViewProps> = ({ initialDuration, initialLabel, onComplete }) => {
  // Default to 5 minutes if no input
  const [duration, setDuration] = useState(initialDuration || 300);
  const [timeLeft, setTimeLeft] = useState(initialDuration || 300);
  const [isActive, setIsActive] = useState(false);
  const [label, setLabel] = useState(initialLabel || '');
  
  const endTimeRef = useRef<number | null>(null);

  // Update state when props change (e.g. from AI)
  useEffect(() => {
    if (initialDuration) {
      setDuration(initialDuration);
      setTimeLeft(initialDuration);
      setIsActive(false);
    }
    if (initialLabel) {
      setLabel(initialLabel);
    }
  }, [initialDuration, initialLabel]);

  useEffect(() => {
    // Fix: Use ReturnType<typeof setInterval> instead of NodeJS.Timeout to avoid namespace error in browser environment
    let interval: ReturnType<typeof setInterval>;

    if (isActive && timeLeft > 0) {
      if (!endTimeRef.current) {
        endTimeRef.current = Date.now() + timeLeft * 1000;
      }

      interval = setInterval(() => {
        if (endTimeRef.current) {
            const now = Date.now();
            const remaining = Math.ceil((endTimeRef.current - now) / 1000);
            
            if (remaining <= 0) {
                setTimeLeft(0);
                setIsActive(false);
                endTimeRef.current = null;
                // Play sound or notify
                const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
                audio.play().catch(e => console.log('Audio play failed', e));
                
                if (onComplete) {
                  onComplete({
                    id: crypto.randomUUID(),
                    label: label || 'Untitled Session',
                    durationSeconds: duration,
                    completedAt: new Date().toISOString()
                  });
                }
            } else {
                setTimeLeft(remaining);
            }
        }
      }, 100);
    } else {
      endTimeRef.current = null;
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft, onComplete, duration, label]);

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(duration);
    endTimeRef.current = null;
  };

  const adjustTime = (seconds: number) => {
    if (isActive) return;
    const newDuration = Math.max(0, duration + seconds);
    setDuration(newDuration);
    setTimeLeft(newDuration);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? ((duration - timeLeft) / duration) * 100 : 0;
  const strokeDasharray = 283; // 2 * PI * 45 (radius)
  const strokeDashoffset = strokeDasharray - (progress / 100) * strokeDasharray;

  return (
    <div className="flex flex-col h-full items-center justify-center p-6 animate-in zoom-in-95 duration-500 w-full max-w-lg mx-auto">
      {label && (
        <div className="mb-6 text-xl text-primary font-medium px-4 py-2 bg-primary/10 rounded-full border border-primary/20">
          {label}
        </div>
      )}

      {/* Circular Progress */}
      <div className="relative w-72 h-72 md:w-96 md:h-96 mb-8 flex items-center justify-center">
        {/* Background Circle */}
        <svg className="absolute top-0 left-0 w-full h-full transform -rotate-90 drop-shadow-2xl" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="transparent"
            stroke="#1e293b" // surface
            strokeWidth="4"
          />
          {/* Progress Circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="transparent"
            stroke={timeLeft <= 10 && isActive ? '#ef4444' : '#6366f1'} // Red alert or Primary
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-500 ease-linear"
          />
        </svg>

        {/* Digital Time Display */}
        <div className="absolute flex flex-col items-center">
            <span className={`text-7xl md:text-8xl font-mono font-bold tracking-tighter tabular-nums transition-colors duration-300 ${timeLeft <= 10 && isActive ? 'text-red-500' : 'text-white'}`}>
                {formatTime(timeLeft)}
            </span>
            <span className="text-slate-400 text-sm font-semibold uppercase tracking-widest mt-2">Remaining</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center space-x-6">
        <div className="flex space-x-2">
            <button onClick={() => adjustTime(-60)} disabled={isActive} className="p-3 rounded-full bg-surface border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700 disabled:opacity-30 transition-all">
                <Minus size={20} />
            </button>
            <button onClick={() => adjustTime(60)} disabled={isActive} className="p-3 rounded-full bg-surface border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700 disabled:opacity-30 transition-all">
                <Plus size={20} />
            </button>
        </div>

        <button
          onClick={toggleTimer}
          className={`flex items-center justify-center w-20 h-20 rounded-full transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg ${
            isActive
              ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-white border-2 border-amber-500'
              : 'bg-primary/10 text-primary hover:bg-primary hover:text-white border-2 border-primary'
          }`}
        >
          {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
        </button>

        <button
          onClick={resetTimer}
          className="p-4 rounded-full bg-surface border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 transition-all active:scale-95 shadow-lg"
        >
          <RotateCcw size={24} />
        </button>
      </div>

      {/* Presets */}
      {!isActive && (
        <div className="mt-12 flex gap-3 flex-wrap justify-center">
             {[
                 { l: 'Focus', s: 1500 }, 
                 { l: 'Short Break', s: 300 }, 
                 { l: 'Long Break', s: 900 },
                 { l: '1 Min', s: 60 }
             ].map((preset) => (
                 <button
                    key={preset.l}
                    onClick={() => { setDuration(preset.s); setTimeLeft(preset.s); setLabel(preset.l); }}
                    className="px-4 py-2 rounded-lg bg-surface border border-slate-700 text-slate-400 text-sm font-medium hover:bg-slate-700 hover:text-white hover:border-slate-500 transition-colors"
                 >
                     {preset.l}
                 </button>
             ))}
        </div>
      )}
    </div>
  );
};

export default TimerView;