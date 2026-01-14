import React, { useState } from 'react';
import { Clock, Timer, Hourglass, BrainCircuit, BarChart3 } from 'lucide-react';
import ClockView from './components/ClockView';
import StopwatchView from './components/StopwatchView';
import TimerView from './components/TimerView';
import FocusAssistant from './components/FocusAssistant';
import { AppMode, SmartTimerResponse, TimerSession } from './types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.CLOCK);
  const [smartTimerData, setSmartTimerData] = useState<{ duration: number; label: string } | null>(null);
  const [sessions, setSessions] = useState<TimerSession[]>([]);

  const handleApplySmartTimer = (data: SmartTimerResponse) => {
    setSmartTimerData({ duration: data.durationSeconds, label: data.label });
    setMode(AppMode.TIMER);
  };

  const handleTimerComplete = (session: TimerSession) => {
    setSessions(prev => [session, ...prev]);
  };

  const NavButton = ({ active, onClick, icon: Icon, label }: { active: boolean; onClick: () => void; icon: any; label: string }) => (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full py-3 md:py-4 transition-all duration-300 relative overflow-hidden ${
        active ? 'text-white' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
      }`}
    >
      <div className={`absolute inset-0 bg-gradient-to-t from-indigo-600/20 to-transparent transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-0'}`} />
      <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.7)] transition-transform duration-300 ${active ? 'scale-x-100' : 'scale-x-0'}`} />
      
      <Icon size={24} className={`mb-1 transition-transform duration-300 ${active ? 'scale-110 drop-shadow-md' : ''}`} strokeWidth={active ? 2.5 : 2} />
      <span className="text-[10px] md:text-xs font-medium tracking-wide uppercase">{label}</span>
    </button>
  );

  // Stats Data preparation for Recharts
  const statsData = sessions.slice(0, 7).reverse().map(s => ({
    name: s.label.length > 10 ? s.label.substring(0, 8) + '..' : s.label,
    minutes: Math.round(s.durationSeconds / 60)
  }));

  return (
    <div className="min-h-screen bg-dark text-slate-200 font-sans flex flex-col overflow-hidden selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* Header/Top Bar */}
      <header className="flex-none h-16 border-b border-slate-800 bg-dark/50 backdrop-blur-md flex items-center justify-between px-6 z-20">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Clock className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight">
            Chronos<span className="font-light text-indigo-400">AI</span>
            </h1>
        </div>
        
        {/* Simple Stats Mini-view if sessions exist */}
        {sessions.length > 0 && (
            <div className="hidden md:flex items-center gap-4 text-xs font-mono text-slate-500">
                <span className="flex items-center gap-1">
                    <BarChart3 size={14} />
                    {sessions.length} Sessions Today
                </span>
            </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden">
        {/* Background Ambient Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="absolute inset-0 z-10 p-4 md:p-8 overflow-y-auto">
            {mode === AppMode.CLOCK && <ClockView />}
            {mode === AppMode.STOPWATCH && <StopwatchView />}
            {mode === AppMode.TIMER && (
                <TimerView 
                    initialDuration={smartTimerData?.duration} 
                    initialLabel={smartTimerData?.label} 
                    onComplete={handleTimerComplete}
                />
            )}
            {mode === AppMode.FOCUS_AI && <FocusAssistant onApplyTimer={handleApplySmartTimer} />}
        </div>
      </main>

      {/* Visual Stats Drawer (Bottom Overlay for large screens if needed, or just integrated) */}
      {/* We keep it simple: No extra drawer, just the bottom nav */}

      {/* Bottom Navigation */}
      <nav className="flex-none h-20 bg-surface border-t border-slate-800 z-30 shadow-2xl">
        <div className="grid grid-cols-4 h-full max-w-2xl mx-auto">
          <NavButton 
            active={mode === AppMode.CLOCK} 
            onClick={() => setMode(AppMode.CLOCK)} 
            icon={Clock} 
            label="Clock" 
          />
          <NavButton 
            active={mode === AppMode.STOPWATCH} 
            onClick={() => setMode(AppMode.STOPWATCH)} 
            icon={Timer} 
            label="Stopwatch" 
          />
          <NavButton 
            active={mode === AppMode.TIMER} 
            onClick={() => setMode(AppMode.TIMER)} 
            icon={Hourglass} 
            label="Timer" 
          />
          <NavButton 
            active={mode === AppMode.FOCUS_AI} 
            onClick={() => setMode(AppMode.FOCUS_AI)} 
            icon={BrainCircuit} 
            label="Smart Focus" 
          />
        </div>
      </nav>
      
      {/* Session History Overlay (Desktop only side panel possibility, but let's put it in Timer view or just leave as hidden gem) */}
      {/* Implementing a small floating session history if we have sessions, only visible in Timer mode maybe? */}
      {mode === AppMode.TIMER && sessions.length > 0 && (
          <div className="hidden lg:block absolute right-8 top-24 w-64 bg-slate-900/80 backdrop-blur border border-slate-800 rounded-xl p-4 z-20 shadow-xl animate-in fade-in slide-in-from-right-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <BarChart3 size={14} /> Recent Sessions
              </h3>
              <div className="h-32 mb-4">
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statsData}>
                        <XAxis dataKey="name" hide />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', fontSize: '12px' }}
                            cursor={{fill: 'rgba(255,255,255,0.05)'}}
                        />
                        <Bar dataKey="minutes" radius={[4, 4, 0, 0]}>
                            {statsData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={index === statsData.length - 1 ? '#6366f1' : '#475569'} />
                            ))}
                        </Bar>
                    </BarChart>
                 </ResponsiveContainer>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                  {sessions.slice(0, 5).map(s => (
                      <div key={s.id} className="flex justify-between items-center text-xs text-slate-300 border-b border-slate-800 pb-1 last:border-0">
                          <span className="truncate max-w-[120px]">{s.label}</span>
                          <span className="font-mono text-indigo-400">{Math.round(s.durationSeconds/60)}m</span>
                      </div>
                  ))}
              </div>
          </div>
      )}

    </div>
  );
};

export default App;
