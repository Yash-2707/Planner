import React, { useEffect } from 'react';
import { Play, Pause, RotateCcw, Coffee, Target, CheckCircle } from 'lucide-react';
import { useTimerStore } from '@/store/useTimerStore';
import { tasksApi } from '@/api/tasks';

const FocusTimer: React.FC = () => {
  const { 
    isActive, timeLeft, mode, currentTaskId, 
    start, pause, reset, tick, setMode 
  } = useTimerStore();

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        tick();
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      handleComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, tick]);

  const handleComplete = async () => {
    pause();
    if (mode === 'focus' && currentTaskId) {
      try {
        await tasksApi.incrementFocus(currentTaskId);
      } catch (error) {
        console.error('Failed to increment focus sessions', error);
      }
    }
    // Auto-switch to break if focus, or back to focus if break
    setMode(mode === 'focus' ? 'break' : 'focus');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-executive p-5 shadow-2xl relative overflow-hidden group">
      <div className={`absolute -top-24 -right-24 w-48 h-48 rounded-full blur-[100px] transition-colors duration-1000 ${isActive ? 'bg-blue-600/20' : 'bg-slate-600/10'}`}></div>
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {mode === 'break' ? (
              <Coffee className="w-4 h-4 text-emerald-400" />
            ) : (
              <Target className="w-4 h-4 text-blue-400" />
            )}
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              {mode === 'break' ? 'Short Break' : 'Deep Focus'}
            </span>
          </div>
        </div>

        <div className="text-center mb-6">
          <h2 className="text-4xl font-black text-white tracking-tighter font-mono tabular-nums">
            {formatTime(timeLeft)}
          </h2>
        </div>

        <div className="flex items-center justify-center gap-4">
          <button 
            onClick={reset}
            className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-white/10 transition-all active:scale-90"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          
          <button 
            onClick={isActive ? pause : () => start()}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-lg active:scale-90 ${
              isActive 
                ? 'bg-white/10 text-white border border-white/20' 
                : 'bg-blue-600 text-white border border-blue-500 shadow-blue-900/20'
            }`}
          >
            {isActive ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
          </button>

          <button 
            onClick={handleComplete}
            className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-white/10 transition-all active:scale-90"
          >
            <CheckCircle className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FocusTimer;
