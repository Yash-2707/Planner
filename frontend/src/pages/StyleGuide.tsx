import React, { useState, useMemo } from 'react';
import { 
  Target, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Plus
} from 'lucide-react';
import { useTaskStats, useVelocity } from '@/hooks/useAnalytics';
import { useGoals } from '@/hooks/useGoals';
import { useTasks } from '@/hooks/useTasks';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { CircularProgress } from '@/components/ui/CircularProgress';
import { MetricCard } from '@/components/ui/MetricCard';
import { Modal } from '@/components/ui/Modal';
import { Checkbox } from '@/components/ui/Checkbox';

const StyleGuide = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [checked, setChecked] = useState(false);

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const { data: taskStats, isLoading: tasksLoading } = useTaskStats();
  const { data: velocityData, isLoading: velocityLoading } = useVelocity();
  const { data: goals = [], isLoading: goalsLoading } = useGoals(currentMonth, currentYear);
  const { data: kanbanTasks = [] } = useTasks();

  const goalHealth = useMemo(() => {
    if (!goals || goals.length === 0) return 0;
    const itemsWithProgress = goals.filter(g => g.progress !== undefined);
    if (itemsWithProgress.length === 0) return 0;
    return Math.round(itemsWithProgress.reduce((acc, goal) => acc + (goal.progress || 0), 0) / itemsWithProgress.length);
  }, [goals]);

  const totalTasksCount = (taskStats?.total || 0) + kanbanTasks.length;
  const overdueCount = (taskStats?.total || 0) - (taskStats?.done || 0); 
  const avgVelocity = velocityData?.average_velocity || 0;

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-5 duration-700">
      <div>
        <h2 className="executive-header">UI Primitives</h2>
        <p className="text-lg text-slate-500 font-medium mt-2">Core components for the ProPlanner Executive Design System.</p>
      </div>

      <section className="space-y-6">
        <h3 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-2">Badges & Priorities</h3>
        <div className="flex flex-wrap gap-4">
          <Badge variant="priority" priority="critical">Critical Priority</Badge>
          <Badge variant="priority" priority="high">High Priority</Badge>
          <Badge variant="priority" priority="medium">Medium Priority</Badge>
          <Badge variant="priority" priority="low">Low Priority</Badge>
          <Badge color="purple">Backend</Badge>
          <Badge color="emerald">Frontend</Badge>
          <Badge color="amber">UI/UX</Badge>
          <Badge color="rose">Urgent</Badge>
        </div>
      </section>

      <section className="space-y-6">
        <h3 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-2">Progress Indicators</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-4">
            <ProgressBar progress={Math.round(goalHealth * 0.6)} showLabel size="sm" />
            <ProgressBar progress={goalHealth} showLabel size="md" />
            <ProgressBar progress={Math.min(100, Math.round(goalHealth * 1.5))} showLabel size="lg" color="bg-emerald-500" />
          </div>
          <div className="flex items-center gap-8">
            <CircularProgress progress={Math.round(goalHealth * 0.8)} size={80} strokeWidth={8} />
            <CircularProgress progress={goalHealth} size={100} strokeWidth={10} color="text-emerald-500" />
            <CircularProgress progress={goalHealth > 0 ? 100 : 0} size={120} strokeWidth={12} color="text-purple-600" />
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h3 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-2">Metric Cards</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard 
            label="Total Tasks" 
            value={totalTasksCount.toString()} 
            icon={CheckCircle2} 
            color="blue" 
            trend={tasksLoading ? "..." : "+0"} 
            trendType="positive" 
          />
          <MetricCard 
            label="Goal Health" 
            value={`${goalHealth}%`} 
            icon={Target} 
            color="emerald" 
          />
          <MetricCard 
            label="Overdue items" 
            value={overdueCount.toString()} 
            icon={AlertTriangle} 
            color="rose" 
            trendType="negative" 
          />
          <MetricCard 
            label="Avg. Velocity" 
            value={velocityLoading ? "..." : avgVelocity.toFixed(1)} 
            icon={TrendingUp} 
            color="purple" 
          />
        </div>
      </section>

      <section className="space-y-6">
        <h3 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-2">Interactions</h3>
        <div className="flex items-center gap-12 bg-white/50 p-8 rounded-3xl border border-white">
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-400 uppercase">Checkboxes</h4>
            <div className="space-y-2">
              <Checkbox checked={checked} onChange={setChecked} label="Basic Task" />
              <Checkbox checked={true} onChange={() => {}} label="Completed Task" />
              <Checkbox checked={false} onChange={() => {}} label="Hover me" />
            </div>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-400 uppercase">Modals</h4>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsModalOpen(true);
              }}
              className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all active:scale-95 shadow-xl shadow-slate-200"
            >
              <Plus className="w-5 h-5" /> Open Modal Example
            </button>
          </div>
        </div>
      </section>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Add New Milestone"
        footer={
          <div className="flex justify-end gap-3 w-full">
            <button 
              onClick={(e) => { e.stopPropagation(); setIsModalOpen(false); }}
              className="px-6 py-3 rounded-2xl font-bold text-slate-500 hover:bg-slate-100 transition-all"
            >
              Cancel
            </button>
            <button className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
              Create Milestone
            </button>
          </div>
        }
      >
        <div className="space-y-6">
          <p className="text-slate-500 font-medium">Configure your next weekly milestone. This will be linked to your monthly goal.</p>
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Title</label>
            <input 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium text-slate-900" 
              placeholder="e.g. Complete Dashboard UI"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default StyleGuide;
