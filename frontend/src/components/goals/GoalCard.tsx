import React from 'react';
import { 
  Trash2, 
  Edit3, 
  ChevronDown,
  ChevronUp,
  PlusCircle
} from 'lucide-react';
import { MonthlyGoal, GoalColor, WeeklyMilestone } from '@/types';
import { Badge } from '@/components/ui/Badge';
import MilestoneItem from './MilestoneItem';

interface GoalCardProps {
  goal: MonthlyGoal;
  onAddMilestone: (goalId: number) => void;
  onUpdateMilestone: (id: number, progress: number) => void;
  onDeleteMilestone: (id: number) => void;
  onEditGoal: (goal: MonthlyGoal) => void;
  onDeleteGoal: (id: number) => void;
  onUpdateProgress?: (id: number, progress: number) => void;
}

const GoalCard: React.FC<GoalCardProps> = ({ 
  goal, 
  onAddMilestone,
  onUpdateMilestone,
  onDeleteMilestone,
  onEditGoal, 
  onDeleteGoal,
  onUpdateProgress 
}) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const progressColors: Record<GoalColor, string> = {
    blue: 'bg-emerald-500',
    green: 'bg-emerald-500',
    purple: 'bg-purple-500',
    amber: 'bg-orange-500',
    coral: 'bg-rose-500',
    teal: 'bg-teal-500',
    indigo: 'bg-indigo-600',
  };

  const ringColors: Record<GoalColor, string> = {
    blue: 'border-emerald-500/20',
    green: 'border-emerald-500/20',
    purple: 'border-purple-500/20',
    amber: 'border-orange-500/20',
    coral: 'border-rose-500/20',
    teal: 'border-teal-500/20',
    indigo: 'border-indigo-500/20',
  };

  const colorKey = goal.color;

  return (
    <div className={`group bg-white rounded-[40px] p-10 border-2 transition-all duration-500 hover:shadow-2xl hover:shadow-slate-200/50 relative overflow-hidden ${ringColors[colorKey]}`}>
      <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
        
        {/* Info Section */}
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-4">
            <h3 className="text-4xl font-black text-slate-900 tracking-tightest leading-tight italic">
              {goal.title}
            </h3>
            <Badge variant="priority" priority={goal.priority} className="uppercase tracking-widest text-[9px] px-3 py-1 ring-1 ring-slate-100 bg-slate-50 text-slate-500">
              {goal.priority}
            </Badge>
          </div>
          <p className="text-lg font-bold text-slate-400 leading-relaxed max-w-2xl">
            {goal.description}
          </p>
        </div>

        {/* Progress Display */}
        <div className="flex flex-col items-end gap-2 text-right">
           <span className="text-6xl font-black text-slate-950 tracking-tightest leading-none">
              {Math.round(goal.progress)}%
           </span>
           <button 
             onClick={() => setIsExpanded(!isExpanded)}
             className={`p-2 rounded-full transition-all ${isExpanded ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
           >
              {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
           </button>
        </div>
      </div>

      {/* Breakdown Section: Weekly Milestones */}
      {isExpanded && (
        <div className="mt-12 pt-12 border-t border-slate-50 space-y-8 animate-in slide-in-from-top-4 duration-500">
           <div className="flex items-center justify-between">
              <div className="space-y-1">
                 <h4 className="text-xl font-black text-slate-900 tracking-tight">Weekly Breakdown</h4>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Incremental Strategy</p>
              </div>
              <button 
                onClick={() => onAddMilestone(goal.id)}
                className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-slate-900/10"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Add Milestone</span>
              </button>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {goal.milestones && goal.milestones.length > 0 ? (
                goal.milestones.map((milestone) => (
                  <MilestoneItem 
                    key={milestone.id}
                    milestone={milestone}
                    color={goal.color}
                    onUpdateProgress={onUpdateMilestone}
                    onDelete={onDeleteMilestone}
                  />
                ))
              ) : (
                <div className="col-span-full py-12 bg-slate-50/50 rounded-3xl border border-dashed border-slate-200 text-center">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No milestones defined for this objective</p>
                   <button 
                     onClick={() => onAddMilestone(goal.id)}
                     className="mt-4 text-[10px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-700"
                   >
                     + Create First Breakdown
                   </button>
                </div>
              )}
           </div>
        </div>
      )}

      {/* Progress Architecture */}
      <div className="mt-12 space-y-8">
         {/* Thick Progress Bar */}
         <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden shadow-inner">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ease-out shadow-lg ${progressColors[colorKey]}`} 
              style={{ width: `${goal.progress}%` }}
            />
         </div>

         {/* Update Controls */}
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex-1 space-y-3">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Update Progress</span>
               <div className="relative h-6 flex items-center">
                  <div className="absolute w-full h-1 bg-slate-100 rounded-full" />
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={goal.progress}
                    onChange={(e) => onUpdateProgress?.(goal.id, parseInt(e.target.value))}
                    className="absolute w-full h-1 bg-transparent appearance-none cursor-pointer accent-blue-600 [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-xl [&::-webkit-slider-thumb]:shadow-blue-500/20"
                  />
               </div>
            </div>

            <div className="flex items-center gap-3">
               <button 
                 onClick={() => onEditGoal(goal)}
                 className="p-3 bg-slate-50 text-slate-400 hover:text-slate-900 border border-slate-100 rounded-2xl transition-all hover:bg-white hover:shadow-lg"
               >
                 <Edit3 className="w-4 h-4" />
               </button>
               <button 
                 onClick={() => onDeleteGoal(goal.id)}
                 className="p-3 bg-slate-50 text-slate-400 hover:text-rose-500 border border-slate-100 rounded-2xl transition-all hover:bg-white hover:shadow-lg"
               >
                 <Trash2 className="w-4 h-4" />
               </button>
            </div>
         </div>
      </div>
    </div>
  );
};

export default GoalCard;
