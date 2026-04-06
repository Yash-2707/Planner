import { useState, useMemo } from 'react';
import { 
  Target, 
  X,
  Plus,
  Zap,
  TrendingUp,
  LayoutGrid
} from 'lucide-react';
import { format, addMonths, subMonths, parseISO, isSameMonth } from 'date-fns';
import { useUIStore } from '@/store/uiStore';
import { 
  useGoals, 
  useCreateGoal, 
  useUpdateGoal, 
  useDeleteGoal,
  useCreateMilestone,
  useUpdateMilestone,
  useDeleteMilestone,
} from '@/hooks/useGoals';
import GoalCard from '@/components/goals/GoalCard';
import GoalForm from '@/components/goals/GoalForm';
import MilestoneForm from '@/components/goals/MilestoneForm';
import { CircularProgress } from '@/components/ui/CircularProgress';
import { MonthlyGoal } from '@/types';

const MonthlyPage = () => {
  const { selectedDate, setSelectedDate } = useUIStore();
  const [isGoalFormOpen, setIsGoalFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<MonthlyGoal | null>(null);
  const [isMilestoneFormOpen, setIsMilestoneFormOpen] = useState(false);
  const [activeGoalId, setActiveGoalId] = useState<number | null>(null);
  const [isArchitectVisible, setIsArchitectVisible] = useState(false);

  const currentMonth = useMemo(() => parseISO(selectedDate).getMonth() + 1, [selectedDate]);
  const currentYear = useMemo(() => parseISO(selectedDate).getFullYear(), [selectedDate]);

  const { data: goals = [], isLoading } = useGoals(currentMonth, currentYear);
  const createGoalMutation = useCreateGoal(currentMonth, currentYear);
  const updateGoalMutation = useUpdateGoal(currentMonth, currentYear);
  const deleteGoalMutation = useDeleteGoal(currentMonth, currentYear);
  
  const addMilestoneMutation = useCreateMilestone(currentMonth, currentYear);
  const updateMilestoneMutation = useUpdateMilestone(currentMonth, currentYear);
  const deleteMilestoneMutation = useDeleteMilestone(currentMonth, currentYear);

  const overallProgress = useMemo(() => {
    if (goals.length === 0) return 0;
    const sum = goals.reduce((acc: number, goal: MonthlyGoal) => acc + goal.progress, 0);
    return sum / goals.length;
  }, [goals]);

  const handlePrevMonth = () => {
    const prev = subMonths(parseISO(selectedDate), 1);
    setSelectedDate(format(prev, 'yyyy-MM-dd'));
  };

  const handleNextMonth = () => {
    const next = addMonths(parseISO(selectedDate), 1);
    setSelectedDate(format(next, 'yyyy-MM-dd'));
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="flex items-center gap-6">
           <div className="p-4 bg-blue-600 rounded-3xl shadow-2xl shadow-blue-900/20">
              <TrendingUp className="w-8 h-8 text-white" />
           </div>
           <div>
              <h2 className="text-5xl font-black text-slate-950 tracking-tightest leading-none">
                {format(parseISO(selectedDate), 'MMMM')} <span className="text-slate-400 font-serif italic font-medium">Vision</span>
              </h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3">Strategic Alignment Dashboard</p>
           </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm">
             <button 
               onClick={handlePrevMonth}
               className="p-3 hover:bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-all"
             >
               <X className="w-5 h-5 rotate-45" />
             </button>
             <button 
               onClick={() => setSelectedDate(format(new Date(), 'yyyy-MM-dd'))}
               className={`px-6 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${isSameMonth(parseISO(selectedDate), new Date()) ? 'bg-slate-950 text-white shadow-xl shadow-slate-900/20' : 'text-slate-400 hover:text-slate-900'}`}
             >
               Present
             </button>
             <button 
               onClick={handleNextMonth}
               className="p-3 hover:bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-all"
             >
               <X className="w-5 h-5 -rotate-45" />
             </button>
          </div>

          <button 
            onClick={() => setIsArchitectVisible(true)}
            className="flex items-center gap-3 bg-blue-600 text-white px-8 py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-700 transition-all shadow-2xl shadow-blue-900/20 active:scale-95 group"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" />
            <span>Architect Objective</span>
          </button>
        </div>
      </header>

      {/* Aggregate Health */}
      <section className="premium-blur rounded-[48px] p-12 border border-slate-100 shadow-sm flex flex-col lg:flex-row items-center gap-16 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
        
        <div className="relative">
           <div className="bg-white p-6 rounded-[72px] shadow-2xl relative z-10 border border-slate-50">
              <CircularProgress progress={overallProgress} size={220} strokeWidth={18} color="text-blue-600" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                 <span className="block text-4xl font-black text-slate-900 leading-none">{Math.round(overallProgress)}%</span>
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Aggregate</span>
              </div>
           </div>
        </div>

        <div className="flex-1 space-y-10">
           <div className="space-y-4">
              <h3 className="text-3xl font-black text-slate-950 tracking-tight">Portfolio Integrity</h3>
              <p className="text-slate-400 font-bold max-w-lg leading-relaxed uppercase text-[10px] tracking-widest">
                Real-time tracking of children objective dependencies across the waterfall cascade.
              </p>
           </div>
           
           <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { label: 'Deployed', value: goals.length, color: 'text-slate-950' },
                { label: 'Milestones', value: goals.reduce((acc, g) => acc + (g.milestones?.length || 0), 0), color: 'text-blue-600' },
                { label: 'Health', value: Math.round(overallProgress) + '%', color: 'text-emerald-600' },
                { label: 'Risk', value: goals.filter(g => g.progress < 20).length, color: 'text-rose-600' },
              ].map((stat, i) => (
                <div key={i} className="space-y-1">
                   <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                   <p className={`text-3xl font-black ${stat.color}`}>{stat.value}</p>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* Goals Content */}
      <section className="space-y-12">
        {isLoading ? (
           <div className="flex flex-col items-center justify-center py-32 space-y-6 opacity-50">
             <div className="w-16 h-16 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin" />
             <p className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Synchronizing Objectives...</p>
           </div>
        ) : goals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-40 space-y-8 text-center bg-slate-50/30 rounded-[64px] border-2 border-dashed border-slate-100">
             <div className="w-24 h-24 bg-white rounded-[40px] flex items-center justify-center shadow-xl shadow-slate-200/50">
                <Target className="w-12 h-12 text-slate-200" />
             </div>
             <div>
                <h4 className="text-2xl font-black text-slate-950 uppercase tracking-tight">Strategic Vacuum</h4>
                <p className="text-sm font-bold text-slate-400 max-w-xs mx-auto mt-2">No monthly objectives formulated. Use the architect to deploy your first goal.</p>
             </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10">
            {goals.map((goal: MonthlyGoal) => (
              <GoalCard 
                key={goal.id} 
                goal={goal}
                onEditGoal={(g) => { setEditingGoal(g); setIsGoalFormOpen(true); }}
                onDeleteGoal={(id) => deleteGoalMutation.mutate(id)}
                onAddMilestone={(id) => { setActiveGoalId(id); setIsMilestoneFormOpen(true); }}
                onUpdateMilestone={(id, progress) => updateMilestoneMutation.mutate({ id, progress })}
                onDeleteMilestone={(id) => deleteMilestoneMutation.mutate(id)}
                onUpdateProgress={(id, progress) => updateGoalMutation.mutate({ id, progress })}
              />
            ))}
          </div>
        )}
      </section>

      {/* Overlay Architect Form */}
      {isArchitectVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 md:p-12 animate-in fade-in zoom-in-95 duration-500">
           <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-2xl" onClick={() => setIsArchitectVisible(false)} />
           <div className="relative w-full max-w-6xl max-h-full overflow-y-auto">
              <ArchitectForm 
                onClose={() => setIsArchitectVisible(false)}
                onSubmit={(values) => {
                  createGoalMutation.mutate({ ...values, month: currentMonth, year: currentYear });
                  setIsArchitectVisible(false);
                }}
                isLoading={createGoalMutation.isPending}
              />
           </div>
        </div>
      )}

      <GoalForm 
        isOpen={isGoalFormOpen}
        onClose={() => { setIsGoalFormOpen(false); setEditingGoal(null); }}
        onSubmit={(values: any) => {
          if (editingGoal) {
            updateGoalMutation.mutate({ id: editingGoal.id, ...values }, { onSuccess: () => setIsGoalFormOpen(false) });
          } else {
            createGoalMutation.mutate({ ...values, month: currentMonth, year: currentYear }, { onSuccess: () => setIsGoalFormOpen(false) });
          }
        }}
        initialData={editingGoal || undefined}
        isLoading={createGoalMutation.isPending || updateGoalMutation.isPending}
      />

      <MilestoneForm
        isOpen={isMilestoneFormOpen}
        onClose={() => setIsMilestoneFormOpen(false)}
        onSubmit={(values: any) => activeGoalId && addMilestoneMutation.mutate({ ...values, goal: activeGoalId }, { onSuccess: () => setIsMilestoneFormOpen(false) })}
        isLoading={addMilestoneMutation.isPending}
      />
    </div>
  );
};

const ArchitectForm = ({ onSubmit, isLoading, onClose }: { onSubmit: (values: any) => void, isLoading: boolean, onClose: () => void }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('normal');
  const [color, setColor] = useState('blue');

  const handleSubmit = () => {
    if (!title) return;
    onSubmit({ title, description, priority, color });
  };

  return (
    <div className="bg-slate-950 rounded-[64px] p-12 md:p-20 text-white relative overflow-hidden shadow-2xl">
       <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[160px] -translate-y-1/2 translate-x-1/2" />
       
       <button 
         onClick={onClose}
         className="absolute top-12 right-12 p-5 bg-white/5 hover:bg-white/10 rounded-[32px] transition-all group z-20"
       >
         <X className="w-8 h-8 text-white/40 group-hover:text-white transition-colors" />
       </button>
       
       <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-24">
          <div className="space-y-12">
             <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 rounded-full text-[10px] font-black text-blue-400 uppercase tracking-widest border border-blue-500/20">
                   <LayoutGrid className="w-3 h-3" />
                   <span>Phase 1 Initiation</span>
                </div>
                <h3 className="text-6xl font-black tracking-tightest leading-tight">Architect New Objective</h3>
                <p className="text-slate-500 font-bold max-w-md text-sm leading-relaxed uppercase tracking-widest">
                   Define the non-negotiable strategic outcome for this monthly operational cycle.
                </p>
             </div>
             
             <div className="space-y-10">
                <div className="space-y-4">
                   <label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 px-1">Objective Designation</label>
                   <input 
                     value={title}
                     onChange={(e) => setTitle(e.target.value)}
                     placeholder="e.g. Master the Corporate Waterfall Architecture"
                     className="w-full bg-slate-900/50 border-2 border-slate-800 rounded-3xl py-6 px-8 font-black text-2xl text-white placeholder:text-slate-800 outline-none focus:border-blue-500 transition-all shadow-inner"
                   />
                </div>
                <div className="space-y-4">
                   <label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 px-1">Strategic Context</label>
                   <textarea 
                     rows={5}
                     value={description}
                     onChange={(e) => setDescription(e.target.value)}
                     placeholder="Synthesize the success criteria and leverage points..."
                     className="w-full bg-slate-900/50 border-2 border-slate-800 rounded-3xl py-6 px-8 font-bold text-lg text-white placeholder:text-slate-800 outline-none focus:border-blue-500 transition-all resize-none shadow-inner"
                   />
                </div>
             </div>
          </div>

          <div className="flex flex-col justify-between pt-20">
             <div className="space-y-16">
                <div className="space-y-6">
                   <label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 px-1">Priority Hierarchy</label>
                   <div className="flex flex-wrap gap-4">
                      {[
                        { id: 'critical', label: 'Critical' },
                        { id: 'high', label: 'High' },
                        { id: 'normal', label: 'Normal' },
                        { id: 'low', label: 'Low' }
                      ].map((p) => (
                        <button 
                          key={p.id} 
                          onClick={() => setPriority(p.id)}
                          className={`px-8 py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest border transition-all ${priority === p.id ? 'bg-white text-slate-950 border-white shadow-2xl shadow-white/10' : 'bg-transparent text-slate-500 border-slate-800 hover:border-slate-600 hover:text-white'}`}
                        >
                          {p.label}
                        </button>
                      ))}
                   </div>
                </div>

                <div className="space-y-6">
                   <label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 px-1">Visual Signature</label>
                   <div className="flex gap-6">
                      {[
                        { n: 'blue', c: 'bg-blue-600' },
                        { n: 'purple', c: 'bg-purple-600' },
                        { n: 'emerald', c: 'bg-emerald-600' },
                        { n: 'amber', c: 'bg-amber-600' },
                        { n: 'rose', c: 'bg-rose-600' }
                      ].map((c) => (
                        <button 
                          key={c.n} 
                          onClick={() => setColor(c.n)}
                          className={`w-12 h-12 rounded-2xl ${c.c} transition-all ${color === c.n ? 'ring-8 ring-white/20 scale-110 shadow-2xl' : 'opacity-40 hover:opacity-100 hover:scale-105'}`} 
                        />
                      ))}
                   </div>
                </div>
             </div>

             <button 
               onClick={handleSubmit}
               disabled={isLoading || !title}
               className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-6 rounded-3xl font-black uppercase tracking-[0.3em] text-sm transition-all shadow-[0_20px_50px_rgba(37,99,235,0.3)] active:scale-[0.98] mt-16"
             >
                {isLoading ? 'Synchronizing Archive...' : 'Deploy Strategic Objective'}
             </button>
          </div>
       </div>
    </div>
  );
};

export default MonthlyPage;
