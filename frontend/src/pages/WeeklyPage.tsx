import { useMemo } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Target,
  LayoutGrid,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { 
  format, 
  addWeeks, 
  subWeeks, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  parseISO,
  isSameWeek
} from 'date-fns';
import { useUIStore } from '@/store/uiStore';
import { usePlansRange, useCreatePlanItem, useTogglePlanItem, useDeletePlanItem } from '@/hooks/usePlans';
import { useGoals } from '@/hooks/useGoals';
import WeekDayColumn from '@/components/plans/WeekDayColumn';

const WeeklyPage = () => {
  const { selectedDate, setSelectedDate } = useUIStore();
  
  // Calculate week boundaries (Monday start)
  const weekStart = useMemo(() => {
    return startOfWeek(parseISO(selectedDate), { weekStartsOn: 1 });
  }, [selectedDate]);

  const weekEnd = useMemo(() => {
    return endOfWeek(weekStart, { weekStartsOn: 1 });
  }, [weekStart]);

  const days = useMemo(() => {
    return eachDayOfInterval({ start: weekStart, end: weekEnd });
  }, [weekStart, weekEnd]);

  const { data: items = [], isLoading } = usePlansRange(
    format(weekStart, 'yyyy-MM-dd'),
    format(weekEnd, 'yyyy-MM-dd')
  );

  const createMutation = useCreatePlanItem();
  const toggleMutation = useTogglePlanItem(selectedDate);
  const deleteMutation = useDeletePlanItem(selectedDate);

  const itemsByDay = useMemo(() => {
    const map: Record<string, any[]> = {};
    days.forEach(day => map[format(day, 'yyyy-MM-dd')] = []);
    items.forEach(item => {
      if (map[item.date]) map[item.date].push(item);
    });
    return map;
  }, [items, days]);

  const weeklyProgress = useMemo(() => {
    if (items.length === 0) return 0;
    const done = items.filter(i => i.is_done).length;
    return (done / items.length) * 100;
  }, [items]);

  const currentMonth = useMemo(() => weekStart.getMonth() + 1, [weekStart]);
  const currentYear = useMemo(() => weekStart.getFullYear(), [weekStart]);
  const { data: monthGoals = [] } = useGoals(currentMonth, currentYear);
  
  const currentWeekStartStr = format(weekStart, 'yyyy-MM-dd');
  const activeMilestones = useMemo(() => {
    const list: any[] = [];
    monthGoals.forEach(goal => {
      goal.milestones?.forEach((m: any) => {
        if (m.week_start === currentWeekStartStr) {
          list.push({ ...m, goalColor: goal.color, goalTitle: goal.title });
        }
      });
    });
    return list;
  }, [monthGoals, currentWeekStartStr]);

  const handlePrevWeek = () => {
    const prev = subWeeks(parseISO(selectedDate), 1);
    setSelectedDate(format(prev, 'yyyy-MM-dd'));
  };

  const handleNextWeek = () => {
    const next = addWeeks(parseISO(selectedDate), 1);
    setSelectedDate(format(next, 'yyyy-MM-dd'));
  };

  return (
    <div className="h-full flex flex-col space-y-12 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="flex items-center gap-6">
           <div className="p-4 bg-slate-900 rounded-3xl shadow-2xl shadow-slate-950/20">
              <LayoutGrid className="w-8 h-8 text-white" />
           </div>
           <div>
              <h2 className="text-5xl font-black text-slate-950 tracking-tightest leading-none">
                Week {format(weekStart, 'w')}
              </h2>
              <p className="text-[10px] font-black text-slate-400 mt-3 uppercase tracking-[0.3em]">Operational Cycle Oversight</p>
           </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm">
             <button 
               onClick={handlePrevWeek}
               className="p-3 hover:bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-all"
             >
               <ChevronLeft className="w-5 h-5" />
             </button>
             <div className="flex items-center px-6">
               <span className={`text-[10px] font-black uppercase tracking-widest ${isSameWeek(parseISO(selectedDate), new Date(), { weekStartsOn: 1 }) ? 'text-blue-600' : 'text-slate-400'}`}>
                 {format(weekStart, 'MMM d')} — {format(weekEnd, 'MMM d')}
               </span>
             </div>
             <button 
               onClick={handleNextWeek}
               className="p-3 hover:bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-all"
             >
               <ChevronRight className="w-5 h-5" />
             </button>
          </div>
        </div>
      </header>

      {/* Progress Architecture */}
      <section className="bg-slate-50/50 p-2 rounded-[32px] border border-slate-100 relative group overflow-hidden">
          <div 
            className="absolute inset-y-0 left-0 bg-blue-600/10 transition-all duration-1000 ease-out" 
            style={{ width: `${weeklyProgress}%` }}
          />
          <div className="relative flex items-center justify-between px-8 py-5">
             <div className="flex items-center gap-4">
                <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-900/20">
                   <Zap className="w-4 h-4 text-white" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-950">System Velocity</span>
             </div>
             <div className="flex items-center gap-6">
                <span className="text-2xl font-black text-slate-950 tracking-tighter">{Math.round(weeklyProgress)}%</span>
                <div className="w-48 bg-slate-200/50 rounded-full h-1.5 overflow-hidden">
                   <div className="bg-blue-600 h-full rounded-full transition-all duration-1000" style={{ width: `${weeklyProgress}%` }} />
                </div>
             </div>
          </div>
      </section>

      {/* Linked OKR Milestone Banner */}
      <section className="grid grid-cols-1 gap-6">
        {activeMilestones.length > 0 ? (
           activeMilestones.map(milestone => (
            <div key={milestone.id} className="bg-white rounded-[40px] p-8 md:p-10 border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-slate-200/20 transition-all group relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center gap-10">
                <div className="flex-1 flex items-center gap-8">
                  <div className={`p-6 rounded-3xl border text-white shadow-2xl ${
                    milestone.goalColor === 'blue' ? 'bg-blue-600 border-blue-400 shadow-blue-500/20' :
                    milestone.goalColor === 'purple' ? 'bg-purple-600 border-purple-400 shadow-purple-500/20' :
                    milestone.goalColor === 'emerald' ? 'bg-emerald-600 border-emerald-400 shadow-emerald-500/20' :
                    milestone.goalColor === 'amber' ? 'bg-amber-600 border-amber-400 shadow-amber-500/20' :
                    milestone.goalColor === 'rose' ? 'bg-rose-600 border-rose-400 shadow-rose-500/20' :
                    milestone.goalColor === 'indigo' ? 'bg-indigo-600 border-indigo-400 shadow-indigo-500/20' :
                    'bg-slate-900 border-slate-700 shadow-slate-900/20'
                  }`}>
                    <Target className="w-8 h-8" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                       <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">{milestone.goalTitle}</span>
                       <div className="w-1 h-1 rounded-full bg-slate-200" />
                       <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600">Active Milestone</span>
                    </div>
                    <h3 className="text-3xl font-black text-slate-950 tracking-tight leading-tight italic font-serif">
                      {milestone.title}
                    </h3>
                  </div>
                </div>
                <div className="w-full md:w-96 space-y-4">
                  <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Verifiable Progress</span>
                      <span className="text-sm font-black text-slate-950 tracking-tighter">{Math.round(milestone.progress)}%</span>
                  </div>
                  <div className="w-full bg-slate-50 rounded-full h-2.5 border border-slate-100 shadow-inner overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-1000 ${
                        milestone.goalColor === 'blue' ? 'bg-blue-600' :
                        milestone.goalColor === 'purple' ? 'bg-purple-600' :
                        milestone.goalColor === 'emerald' ? 'bg-emerald-600' :
                        milestone.goalColor === 'amber' ? 'bg-amber-600' :
                        milestone.goalColor === 'rose' ? 'bg-rose-600' :
                        milestone.goalColor === 'indigo' ? 'bg-indigo-600' :
                        'bg-slate-900'
                      }`} style={{ width: `${milestone.progress}%` }} />
                  </div>
                </div>
              </div>
            </div>
           ))
        ) : (
          <div className="bg-slate-50/50 rounded-[40px] py-16 px-8 border-2 border-dashed border-slate-200 text-center space-y-4">
             <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto border border-slate-100">
                <LayoutGrid className="w-6 h-6 text-slate-200" />
             </div>
             <div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Empty Strategic Deck</p>
                <p className="text-xs font-bold text-slate-400 mt-2">No active milestones registered for this operational week.</p>
             </div>
          </div>
        )}
      </section>

      {/* 7-Day Matrix */}
      <section className="flex-1 min-h-0 overflow-x-auto custom-scrollbar -mx-2 px-2 pb-8">
        {isLoading ? (
           <div className="flex flex-col items-center justify-center py-40 space-y-6 opacity-50">
             <div className="w-16 h-16 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin" />
             <p className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Assembling Matrix...</p>
           </div>
        ) : (
          <div className="grid grid-cols-7 gap-6 min-w-[1400px] h-full">
            {days.map(day => {
              const dateStr = format(day, 'yyyy-MM-dd');
              return (
                <WeekDayColumn 
                  key={dateStr}
                  date={dateStr}
                  items={itemsByDay[dateStr] || []}
                  onToggle={(id) => toggleMutation.mutate(id)}
                  onDelete={(id) => deleteMutation.mutate(id)}
                  onQuickAdd={(title, date, milestoneId) => 
                    createMutation.mutate({ 
                      title, 
                      date, 
                      priority: 'medium',
                      milestone: milestoneId 
                    })
                  }
                  activeMilestones={activeMilestones}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default WeeklyPage;
