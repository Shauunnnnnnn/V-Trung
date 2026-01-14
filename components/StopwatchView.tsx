import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, RefreshCw, Flag } from 'lucide-react';
import { Lap } from '../types';

const StopwatchView: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [laps, setLaps] = useState<Lap[]>([]);
  
  const startTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);
  const previousElapsedRef = useRef<number>(0);

  const updateTime = useCallback(() => {
    const now = Date.now();
    const totalElapsed = now - startTimeRef.current + previousElapsedRef.current;
    setElapsedTime(totalElapsed);
    animationFrameRef.current = requestAnimationFrame(updateTime);
  }, []);

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now();
      animationFrameRef.current = requestAnimationFrame(updateTime);
    } else {
      cancelAnimationFrame(animationFrameRef.current);
      previousElapsedRef.current = elapsedTime;
    }
    return () => cancelAnimationFrame(animationFrameRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning]);

  const toggleStopwatch = () => {
    setIsRunning(!isRunning);
  };

  const resetStopwatch = () => {
    setIsRunning(false);
    setElapsedTime(0);
    setLaps([]);
    previousElapsedRef.current = 0;
  };

  const recordLap = () => {
    const currentLapTime = elapsedTime;
    const lastLapTime = laps.length > 0 ? laps[0].time : 0;
    const split = currentLapTime - lastLapTime;
    
    setLaps([{
      id: laps.length + 1,
      time: currentLapTime,
      split: split
    }, ...laps]);
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const milliseconds = Math.floor((ms % 1000) / 10); // 2 digits
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const hours = Math.floor(minutes / 60);

    const pad = (n: number) => n.toString().padStart(2, '0');

    if (hours > 0) {
        return `${pad(hours)}:${pad(minutes % 60)}:${pad(seconds)}.${pad(milliseconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}.${pad(milliseconds)}`;
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full px-4 pt-8 pb-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Main Display */}
      <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
        <div className="text-7xl md:text-9xl font-mono font-bold text-white tracking-tighter tabular-nums drop-shadow-2xl">
          {formatTime(elapsedTime)}
        </div>
        <div className="mt-4 text-slate-400 text-sm uppercase tracking-widest font-semibold">
           Total Elapsed Time
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center space-x-6 mb-12">
        <button
          onClick={toggleStopwatch}
          className={`group relative flex items-center justify-center w-20 h-20 rounded-full transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg ${
            isRunning 
              ? 'bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border-2 border-red-500' 
              : 'bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white border-2 border-green-500'
          }`}
        >
          {isRunning ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
        </button>

        <button
          onClick={recordLap}
          disabled={!isRunning && elapsedTime === 0}
          className="group flex items-center justify-center w-16 h-16 rounded-full bg-surface border border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95 shadow-lg"
        >
          <Flag size={24} />
        </button>

        <button
          onClick={resetStopwatch}
          className="group flex items-center justify-center w-16 h-16 rounded-full bg-surface border border-slate-700 text-slate-300 hover:bg-red-900/50 hover:text-red-400 hover:border-red-900 transition-all transform active:scale-95 shadow-lg"
        >
          <RefreshCw size={24} />
        </button>
      </div>

      {/* Laps List */}
      <div className="flex-1 bg-surface rounded-xl border border-slate-700 overflow-hidden flex flex-col max-h-64 shadow-inner">
        <div className="grid grid-cols-3 gap-4 p-4 border-b border-slate-700 bg-slate-900/50 text-slate-400 font-semibold text-sm uppercase tracking-wider">
          <div className="text-center">Lap</div>
          <div className="text-center">Split</div>
          <div className="text-center">Total</div>
        </div>
        <div className="overflow-y-auto flex-1 p-2 space-y-1">
          {laps.map((lap) => (
            <div key={lap.id} className="grid grid-cols-3 gap-4 p-3 rounded-lg hover:bg-slate-700/50 transition-colors text-slate-200 font-mono text-sm md:text-base border-b border-slate-800 last:border-0">
              <div className="text-center text-slate-500">#{lap.id.toString().padStart(2, '0')}</div>
              <div className="text-center text-primary">{formatTime(lap.split)}</div>
              <div className="text-center">{formatTime(lap.time)}</div>
            </div>
          ))}
          {laps.length === 0 && (
            <div className="flex items-center justify-center h-full text-slate-500 italic">
              No laps recorded yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StopwatchView;
