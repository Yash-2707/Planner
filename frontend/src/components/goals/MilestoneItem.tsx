import React from 'react';
import { 
  Calendar,
  Trash2,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { WeeklyMilestone, GoalColor } from '@/types';
import { useUIStore } from '@/store/uiStore';

interface MilestoneItemProps {
  milestone: WeeklyMilestone;
  color: GoalColor;
  onUpdateProgress: (id: number, progress: number) => void;
  onDelete: (id: number) => void;
}

const MilestoneItem: React.FC<MilestoneItemProps> = ({ 
  milestone, 
  color,
  onUpdateProgress,
  onDelete 
}) => {
  const { setView, setSelectedDate } = useUIStore();

  const handleSchedule = () => {
    setSelectedDate(milestone.week_start);
    setView('weekly');
  };
  const colorMap: Record<GoalColor, string> = {
    blue: 'text-blue-600 bg-blue-600',
    green: 'text-emerald-600 bg-emerald-600',
    purple: 'text-purple-600 bg-purple-600',
    amber: 'text-amber-600 bg-amber-600',
    coral: 'text-rose-600 bg-rose-600',
    teal: 'text-teal-600 bg-teal-600',
    indigo: 'text-indigo-600 bg-indigo-600',
  };

  const colorHex = colorMap[color].split(' ')[0];

  return (
    <div className="group flex flex-col p-4 bg-white/50 border border-slate-50 rounded-2xl hover:border-slate-100 hover:shadow-sm transition-all duration-300">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`p-1.5 rounded-lg bg-opacity-10 ${colorMap[color].split(' ')[1]}`}>
             <TrendingUp className={`w-3.5 h-3.5 ${colorHex}`} />
          </div>
          <span className="text-sm font-bold text-slate-900 truncate tracking-tight">{milestone.title}</span>
        </div>
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
           <button 
             onClick={() => onDelete(milestone.id)}
             className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
           >
             <Trash2 className="w-3.5 h-3.5" />
           </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1">
          <div className="flex justify-between items-center mb-1.5">
            <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
               <Calendar className="w-3 h-3" />
               <span>Week of {format(parseISO(milestone.week_start), 'MMM d')}</span>
            </div>
            <span className={`text-[10px] font-black ${colorHex}`}>{milestone.progress}%</span>
          </div>
          <div className="relative h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
             <div 
               className={`absolute top-0 left-0 h-full rounded-full transition-all duration-700 ${colorMap[color].split(' ')[1]}`}
               style={{ width: `${milestone.progress}%` }}
             />
          </div>
        </div>
        
        <div className="flex flex-col items-center gap-1">
          <input 
            type="range" 
            min="0" 
            max="100" 
            step="5"
            value={milestone.progress}
            onChange={(e) => onUpdateProgress(milestone.id, parseInt(e.target.value))}
            className="w-16 h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-900"
          />
          <button 
            onClick={handleSchedule}
            className="flex items-center gap-1 text-[8px] font-black uppercase text-blue-600 hover:text-blue-700 tracking-widest mt-1"
          >
            <span>Plan</span>
            <ChevronRight className="w-2 h-2" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MilestoneItem;
