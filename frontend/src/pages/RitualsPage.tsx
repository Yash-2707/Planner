import React, { useState, useEffect } from 'react';
import { 
  Sun, 
  Moon, 
  Battery, 
  Trophy, 
  ChevronRight, 
  CheckCircle2, 
  Circle,
  Zap,
  Target,
  Sparkles
} from 'lucide-react';
import { format } from 'date-fns';
import { useUIStore } from '@/store/uiStore';
import { useRitualStatus, useMorningRitual, useShutdownRitual } from '@/hooks/useRituals';

const RitualsPage = () => {
  const { selectedDate } = useUIStore();
  const { data: ritual, isLoading } = useRitualStatus(selectedDate);
  const morningMutation = useMorningRitual(selectedDate);
  const shutdownMutation = useShutdownRitual(selectedDate);

  const [energyLevel, setEnergyLevel] = useState<number>(3);
  const [intention, setIntention] = useState('');
  const [dayRating, setDayRating] = useState<number>(3);
  const [dailyWin, setDailyWin] = useState('');

  // Sync state with data when loaded
  useEffect(() => {
    if (ritual) {
      if (ritual.energy_level) setEnergyLevel(ritual.energy_level);
      if (ritual.intention) setIntention(ritual.intention);
      if (ritual.day_rating) setDayRating(ritual.day_rating);
      if (ritual.daily_win) setDailyWin(ritual.daily_win);
    }
  }, [ritual]);

  const handleMorningSubmit = () => {
    morningMutation.mutate({ energyLevel, intention });
  };

  const handleShutdownSubmit = () => {
    shutdownMutation.mutate({ dailyWin, dayRating });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] opacity-50">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mb-4" />
        <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Synchronizing Rituals...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-16 animate-in fade-in duration-700 pb-24">
      {/* Page Header */}
      <header className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest border border-slate-200">
          <Sparkles className="w-3 h-3" />
          <span>Strategic Alignment</span>
        </div>
        <h1 className="text-6xl font-black text-slate-950 tracking-tightest leading-tight">
          Daily <span className="text-blue-600 underline decoration-blue-100 underline-offset-8">Rituals</span>
        </h1>
        <p className="text-slate-400 font-serif italic text-xl">
          {format(new Date(selectedDate), 'EEEE, MMMM do, yyyy')}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-12">
        
        {/* Morning Check-in Section */}
        <section className={`relative group p-10 rounded-[40px] border-2 transition-all duration-700 ${
           ritual?.morning_done 
             ? 'bg-white border-blue-100 shadow-2xl shadow-blue-900/5' 
             : 'bg-slate-50/50 border-slate-100 hover:bg-white hover:border-slate-200'
        }`}>
          <div className="absolute -top-6 left-12 w-12 h-12 bg-amber-400 rounded-2xl flex items-center justify-center shadow-xl shadow-amber-900/10 border border-amber-300">
            <Sun className="text-white w-6 h-6 fill-current" />
          </div>

          <div className="space-y-10">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Morning Check-in</h2>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Priming for maximum execution</p>
              </div>
              {ritual?.morning_done && (
                 <div className="flex items-center gap-2 text-emerald-500 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="text-xs font-black uppercase tracking-widest">Completed</span>
                 </div>
              )}
            </div>

            <div className="space-y-8">
              {/* Energy Level */}
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <Battery className="w-4 h-4" />
                  Cognitive Energy Level
                </label>
                <div className="flex items-center gap-4">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <button
                      key={level}
                      onClick={() => setEnergyLevel(level)}
                      className={`flex-1 h-14 rounded-2xl font-black text-lg transition-all ${
                        energyLevel === level
                          ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/20 active:scale-95'
                          : 'bg-white border border-slate-100 text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary Intention */}
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <Target className="w-4 h-4" />
                  Primary Strategic Intention
                </label>
                <textarea
                  value={intention}
                  onChange={(e) => setIntention(e.target.value)}
                  placeholder="What is the one thing that defines a successful day?"
                  className="w-full bg-white border border-slate-100 rounded-[24px] p-6 text-slate-900 font-bold focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600 outline-none transition-all placeholder:text-slate-200"
                  rows={3}
                />
              </div>

              <button
                onClick={handleMorningSubmit}
                disabled={morningMutation.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-5 rounded-[24px] font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-blue-900/20 transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {morningMutation.isPending ? 'Synchronizing...' : (ritual?.morning_done ? 'Update Check-in' : 'Lock in Intentions')}
              </button>
            </div>
          </div>
        </section>

        {/* Evening Shutdown Section */}
        <section className={`relative group p-10 rounded-[40px] border-2 transition-all duration-700 ${
           ritual?.shutdown_done 
             ? 'bg-white border-purple-100 shadow-2xl shadow-purple-900/5' 
             : 'bg-slate-50/50 border-slate-100 hover:bg-white hover:border-slate-200'
        }`}>
          <div className="absolute -top-6 left-12 w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-900/10 border border-indigo-400">
            <Moon className="text-white w-6 h-6 fill-current" />
          </div>

          <div className="space-y-10">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Executive Shutdown</h2>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Reflection and cognitive offloading</p>
              </div>
              {ritual?.shutdown_done && (
                 <div className="flex items-center gap-2 text-indigo-500 bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-100">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="text-xs font-black uppercase tracking-widest">Completed</span>
                 </div>
              )}
            </div>

            <div className="space-y-8">
              {/* Daily Win */}
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <Trophy className="w-4 h-4" />
                  The Critical Win
                </label>
                <textarea
                  value={dailyWin}
                  onChange={(e) => setDailyWin(e.target.value)}
                  placeholder="Identify your most significant achievement from today."
                  className="w-full bg-white border border-slate-100 rounded-[24px] p-6 text-slate-900 font-bold focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600 outline-none transition-all placeholder:text-slate-200"
                  rows={2}
                />
              </div>

              {/* Day Rating */}
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <Zap className="w-4 h-4" />
                  Effectiveness Rating
                </label>
                <div className="flex items-center gap-4">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <button
                      key={level}
                      onClick={() => setDayRating(level)}
                      className={`flex-1 h-14 rounded-2xl font-black text-lg transition-all ${
                        dayRating === level
                          ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-900/20 active:scale-95'
                          : 'bg-white border border-slate-100 text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleShutdownSubmit}
                disabled={shutdownMutation.isPending}
                className="w-full bg-indigo-600 hover:bg-indigo-800 text-white py-5 rounded-[24px] font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-indigo-900/20 transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {shutdownMutation.isPending ? 'Synchronizing...' : (ritual?.shutdown_done ? 'Update Shutdown' : 'Execute Shutdown Protocol')}
              </button>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};

export default RitualsPage;
