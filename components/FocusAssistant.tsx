import React, { useState } from 'react';
import { Sparkles, ArrowRight, Loader2, Brain, CheckCircle2 } from 'lucide-react';
import { generateSmartTimer } from '../services/geminiService';
import { SmartTimerResponse } from '../types';

interface FocusAssistantProps {
  onApplyTimer: (data: SmartTimerResponse) => void;
}

const FocusAssistant: React.FC<FocusAssistantProps> = ({ onApplyTimer }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SmartTimerResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setResult(null);
    const response = await generateSmartTimer(prompt);
    setResult(response);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full max-w-2xl mx-auto px-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 mb-6 shadow-lg shadow-indigo-500/20">
            <Brain className="text-white w-8 h-8" />
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">Smart Focus Assistant</h2>
        <p className="text-slate-400 text-lg">
          Not sure how long to focus? Tell Gemini what you're doing.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full relative mb-8">
        <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg blur opacity-30 group-hover:opacity-60 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex items-center bg-surface rounded-lg p-1.5 ring-1 ring-white/10">
                <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., 'Boiling a soft egg' or 'Studying for math exam'..."
                className="flex-1 bg-transparent border-none text-white px-4 py-3 focus:outline-none placeholder-slate-500 text-lg"
                autoFocus
                />
                <button
                type="submit"
                disabled={isLoading || !prompt.trim()}
                className="bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-md transition-colors disabled:opacity-50 disabled:hover:bg-indigo-600"
                >
                {isLoading ? <Loader2 className="animate-spin" size={24} /> : <Sparkles size={24} />}
                </button>
            </div>
        </div>
      </form>

      {result && (
        <div className="w-full bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-6 md:p-8 animate-in zoom-in-95 duration-300 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-4 flex-1">
              <div>
                <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-1">Suggested Timer</h3>
                <p className="text-2xl text-white font-bold">{result.label}</p>
              </div>
              
              <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-800">
                <h4 className="flex items-center gap-2 text-slate-300 font-medium mb-2">
                    <Sparkles size={16} className="text-amber-400" /> 
                    Gemini's Advice
                </h4>
                <p className="text-slate-400 italic leading-relaxed">"{result.advice}"</p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center bg-slate-900/80 rounded-xl p-6 min-w-[160px] border border-slate-800">
                <span className="text-4xl font-mono font-bold text-white mb-2">
                    {Math.floor(result.durationSeconds / 60)}<span className="text-lg text-slate-500 font-sans font-normal ml-1">min</span>
                </span>
                {result.durationSeconds % 60 > 0 && (
                     <span className="text-xl font-mono text-slate-400">
                        {result.durationSeconds % 60}<span className="text-sm text-slate-600 ml-1">sec</span>
                    </span>
                )}
                <button
                    onClick={() => onApplyTimer(result)}
                    className="mt-4 w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white py-2 px-4 rounded-lg font-medium transition-colors shadow-lg shadow-green-900/20"
                >
                    Start <ArrowRight size={16} />
                </button>
            </div>
          </div>
        </div>
      )}

      {!result && !isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full opacity-60">
            <div className="p-4 border border-slate-800 rounded-xl bg-slate-900/30 hover:bg-slate-800/50 hover:border-slate-700 transition-all cursor-pointer" onClick={() => setPrompt("Power nap length")}>
                <span className="text-indigo-400 block mb-1 font-mono text-xs">REST</span>
                <span className="text-slate-300">"Power nap length"</span>
            </div>
            <div className="p-4 border border-slate-800 rounded-xl bg-slate-900/30 hover:bg-slate-800/50 hover:border-slate-700 transition-all cursor-pointer" onClick={() => setPrompt("Pomodoro technique session")}>
                <span className="text-indigo-400 block mb-1 font-mono text-xs">PRODUCTIVITY</span>
                <span className="text-slate-300">"Pomodoro session"</span>
            </div>
        </div>
      )}
    </div>
  );
};

export default FocusAssistant;
