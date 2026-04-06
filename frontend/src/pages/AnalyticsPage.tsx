import { 
  TrendingUp, 
  CheckCircle2, 
  Zap,
  Download,
  Flame,
  LayoutGrid
} from 'lucide-react';
import { parseISO } from 'date-fns';
import { useUIStore } from '@/store/uiStore';
import { useDailySummary, useVelocity, useTaskStats, useStreak, useHeatmap } from '@/hooks/useAnalytics';
import { useGoals } from '@/hooks/useGoals';
import VelocityChart from '@/components/analytics/VelocityChart';
import TaskStatsChart from '@/components/analytics/TaskStatsChart';

const AnalyticsPage = () => {
  const { selectedDate } = useUIStore();
  const { data: dailyData, isLoading: dailyLoading } = useDailySummary(selectedDate);
  const { data: velocityData, isLoading: velocityLoading } = useVelocity();
  const { data: taskStats, isLoading: statsLoading } = useTaskStats();
  const { data: streak, isLoading: streakLoading } = useStreak();
  const { data: heatmap = [], isLoading: heatmapLoading } = useHeatmap();

  const currentMonth = parseISO(selectedDate).getMonth() + 1;
  const currentYear = parseISO(selectedDate).getFullYear();
  const { data: goals = [], isLoading: goalsLoading } = useGoals(currentMonth, currentYear);

  const isLoading = dailyLoading || velocityLoading || statsLoading || goalsLoading || streakLoading || heatmapLoading;

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 shrink-0">
        <div className="flex items-center gap-6">
           <div className="p-4 bg-slate-900 rounded-3xl shadow-2xl shadow-slate-950/20">
              <TrendingUp className="w-8 h-8 text-white" />
           </div>
           <div>
              <h2 className="text-5xl font-black text-slate-950 tracking-tightest leading-none font-serif italic">Performance Analytics</h2>
              <p className="text-[10px] font-black text-slate-400 mt-2 uppercase tracking-[0.2em]">Strategic Execution Statistics</p>
           </div>
        </div>

        <div className="flex items-center gap-4">
          <button className="flex items-center gap-3 bg-white border border-slate-100 text-slate-900 px-8 py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 transition-all shadow-sm active:scale-95 group">
            <Download className="w-4 h-4 text-blue-600 group-hover:translate-y-0.5 transition-transform" />
            <span>Export Registry</span>
          </button>
        </div>
      </header>

      {isLoading ? (
        <div className="py-40 flex flex-col items-center justify-center space-y-6 opacity-50">
           <div className="w-16 h-16 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin" />
           <p className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Querying Global Metrics...</p>
        </div>
      ) : (
        <div className="space-y-16">
          {/* Executive Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
               { label: 'DELIVERY SCORE', value: `${dailyData?.completion_rate || 0}%`, suffix: 'Daily Health', color: 'text-blue-600', icon: Zap },
               { label: 'EXECUTION STREAK', value: streak?.current_streak || 0, suffix: 'Days Non-Stop', color: 'text-amber-500', icon: Flame },
               { label: 'COMPLETED UNITS', value: taskStats?.by_status?.done || 0, suffix: 'Active Cycle', color: 'text-emerald-600', icon: CheckCircle2 },
               { label: 'PRIORITY FLUX', value: (velocityData?.data || []).length > 0 ? ((velocityData?.data || []).reduce((s: any, d: any) => s + (d.rate || 0), 0) / ((velocityData?.data || []).length * 7)).toFixed(1) : 0, suffix: 'Items / Day', color: 'text-slate-950', icon: TrendingUp },
            ].map((stat, i) => (
              <div key={i} className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-sm space-y-4 hover:shadow-2xl transition-all duration-500 group">
                 <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{stat.label}</p>
                    <stat.icon className={`w-5 h-5 ${stat.color} opacity-40 group-hover:opacity-100 transition-opacity`} />
                 </div>
                 <div className="flex items-baseline gap-3">
                    <span className={`text-6xl font-black tracking-tightest ${stat.color}`}>{stat.value}</span>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.suffix}</span>
                 </div>
              </div>
            ))}
          </div>

          {/* Completion Heatmap - New Section */}
          <section className="bg-slate-950 rounded-[48px] p-12 text-white relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px] -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10 flex flex-col md:flex-row items-center gap-16">
                 <div className="space-y-6 max-w-sm">
                    <h3 className="text-4xl font-black tracking-tightest leading-tight italic">Velocity <span className="text-blue-500">Matrix</span></h3>
                    <p className="text-sm font-bold text-slate-500 leading-relaxed uppercase tracking-widest">
                       Heat-mapped distribution of operational focus over the last 60 documentation cycles.
                    </p>
                    <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest">
                       <span>Low</span>
                       {(velocityData?.data || []).map((d: any, idx: number) => (
                      <div key={idx} className="flex flex-col items-center gap-2 group/heat">
                         <div className={`w-4 h-4 rounded ${
                           idx === 0 ? 'bg-slate-900 border border-slate-800' :
                           idx === 1 ? 'bg-blue-900' :
                           idx === 2 ? 'bg-blue-700' :
                           idx === 3 ? 'bg-blue-500' : 'bg-blue-400'
                         }`} />
                      </div>
                       ))}
                       <span>High</span>
                    </div>
                 </div>
                 
                 <div className="flex-1 grid grid-cols-10 gap-3">
                    {(heatmap || []).slice(-60).map((day: any, i: number) => (
                      <div 
                        key={i}
                        className={`aspect-square rounded-lg border transition-all duration-500 hover:scale-125 ${
                          day.done === 0 ? 'bg-slate-900 border-slate-800' :
                          day.done < 3 ? 'bg-blue-900 border-blue-900 shadow-lg shadow-blue-500/5' :
                          day.done < 6 ? 'bg-blue-700 border-blue-700 shadow-lg shadow-blue-500/10' :
                          day.done < 10 ? 'bg-blue-500 border-blue-500 shadow-lg shadow-blue-500/20' :
                          'bg-blue-400 border-blue-400 shadow-xl shadow-blue-500/40'
                        }`}
                        title={`${day.date}: ${day.done} units`}
                      />
                    ))}
                 </div>
              </div>
          </section>

          {/* Strategic Alignment Waterfall */}
          <div className="space-y-10">
             <div className="flex items-center justify-between px-2">
                <div className="space-y-2">
                   <h3 className="text-3xl font-black text-slate-950 tracking-tightest leading-none">Waterfall Integrity</h3>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Goal to Unit Progression</p>
                </div>
                <div className="p-3 bg-white border border-slate-100 rounded-2xl shadow-sm text-center min-w-32">
                   <p className="text-3xl font-black text-blue-600 leading-none">
                      {goals.length > 0 ? Math.round(goals.reduce((acc: number, g: any) => acc + g.progress, 0) / goals.length) : 0}%
                   </p>
                   <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">Global Health</p>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {goals.map((goal: any) => (
                  <div key={goal.id} className="bg-white rounded-[40px] p-8 border border-slate-50 shadow-sm hover:shadow-2xl transition-all duration-500 space-y-8 group relative overflow-hidden">
                     <div 
                       className="absolute top-0 right-0 w-32 h-32 blur-[60px] opacity-10 transition-opacity group-hover:opacity-30"
                       style={{ backgroundColor: goal.color === 'blue' ? '#3b82f6' : goal.color }}
                     />
                     
                     <div className="flex justify-between items-start relative z-10">
                        <div className="space-y-2 max-w-[200px]">
                           <h4 className="text-xl font-black text-slate-900 leading-tight italic font-serif truncate">{goal.title}</h4>
                           <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: goal.color === 'blue' ? '#3b82f6' : goal.color }} />
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{goal.milestones?.length || 0} Strategic Milestones</span>
                           </div>
                        </div>
                        <span className="text-4xl font-black text-slate-900 tracking-tighter">{Math.round(goal.progress)}%</span>
                     </div>

                     <div className="space-y-6 pt-4 relative z-10">
                        {goal.milestones?.slice(0, 3).map((m: any) => (
                          <div key={m.id} className="space-y-2">
                             <div className="flex justify-between text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
                                <span>{m.title}</span>
                                <span className="text-slate-900">{Math.round(m.progress)}%</span>
                             </div>
                             <div className="w-full bg-slate-50 rounded-full h-1.5 overflow-hidden border border-slate-100 shadow-inner">
                                <div 
                                  className="h-full rounded-full transition-all duration-1000" 
                                  style={{ 
                                    width: `${m.progress}%`,
                                    backgroundColor: goal.color === 'blue' ? '#3b82f6' : goal.color 
                                  }} 
                                />
                             </div>
                          </div>
                        ))}
                     </div>
                  </div>
                ))}
             </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="bg-white rounded-[48px] p-12 border border-slate-50 shadow-sm space-y-10">
                 <div className="flex items-center justify-between">
                    <div>
                       <h3 className="text-2xl font-black text-slate-900 tracking-tightest leading-none">Execution Velocity</h3>
                       <p className="text-[9px] font-black text-slate-400 mt-2 uppercase tracking-widest">7-Period Moving Average</p>
                    </div>
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                       <TrendingUp className="w-6 h-6" />
                    </div>
                 </div>
                 <VelocityChart data={(velocityData?.data || []).map((v: any) => ({ 
                    date: v.week_start, 
                    rate: v.rate || 0 
                 }))} />
              </div>

              <div className="bg-white rounded-[48px] p-12 border border-slate-50 shadow-sm space-y-10">
                 <div className="flex items-center justify-between">
                    <div>
                       <h3 className="text-2xl font-black text-slate-900 tracking-tightest leading-none">Status Matrix</h3>
                       <p className="text-[9px] font-black text-slate-400 mt-2 uppercase tracking-widest">Distribution Balance</p>
                    </div>
                    <div className="p-3 bg-slate-100 text-slate-400 rounded-2xl">
                       <LayoutGrid className="w-6 h-6" />
                    </div>
                 </div>
                 <TaskStatsChart data={taskStats?.by_priority || { critical: 0, high: 0, medium: 0, low: 0 }} />
              </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
