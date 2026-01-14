import React, { useState, useEffect } from 'react';

const ClockView: React.FC = () => {
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setDate(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = date.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateString = date.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // Analog clock calculations
  const seconds = date.getSeconds();
  const minutes = date.getMinutes();
  const hours = date.getHours();

  const secondDeg = (seconds / 60) * 360;
  const minuteDeg = ((minutes * 60 + seconds) / 3600) * 360;
  const hourDeg = ((hours % 12 * 3600 + minutes * 60 + seconds) / 43200) * 360;

  return (
    <div className="flex flex-col items-center justify-center h-full space-y-12 animate-in fade-in duration-500">
      <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-full border-4 border-surface bg-surface shadow-2xl flex items-center justify-center">
        {/* Clock Face Markers */}
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className={`absolute w-1 h-3 bg-slate-600 ${i % 3 === 0 ? 'h-6 w-1.5 bg-slate-400' : ''}`}
            style={{
              transform: `rotate(${i * 30}deg) translateY(-140px)`, // 140px is slightly less than radius
              transformOrigin: 'center center',
              top: '50%',
              left: '50%',
              marginTop: '-6px', // Half height
              marginLeft: '-2px' // Half width
            }}
          />
        ))}

        {/* Hour Hand */}
        <div
          className="absolute w-2 h-20 bg-white rounded-full origin-bottom z-10 shadow-lg"
          style={{ transform: `translateY(-50%) rotate(${hourDeg}deg)` }}
        />
        {/* Minute Hand */}
        <div
          className="absolute w-1.5 h-28 bg-slate-300 rounded-full origin-bottom z-10 shadow-lg"
          style={{ transform: `translateY(-50%) rotate(${minuteDeg}deg)` }}
        />
        {/* Second Hand */}
        <div
          className="absolute w-1 h-32 bg-primary rounded-full origin-bottom z-20 shadow-md"
          style={{ transform: `translateY(-20%) rotate(${secondDeg}deg)` }}
        />
        {/* Center Dot */}
        <div className="absolute w-4 h-4 bg-primary rounded-full z-30 border-2 border-white shadow-sm" />
      </div>

      <div className="text-center space-y-2">
        <h1 className="text-7xl md:text-9xl font-mono font-bold tracking-tighter text-white drop-shadow-lg">
          {timeString}
        </h1>
        <p className="text-slate-400 text-lg md:text-xl font-light uppercase tracking-widest">
          {dateString}
        </p>
      </div>
    </div>
  );
};

export default ClockView;
