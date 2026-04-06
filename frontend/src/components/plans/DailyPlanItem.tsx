import React from 'react';
import { 
  Clock, 
  Trash2, 
  ExternalLink, 
  AlertCircle,
  Edit2,
  Bookmark,
  History,
  Target
} from 'lucide-react';
import { DailyPlanItem } from '@/types';
import { Checkbox } from '@/components/ui/Checkbox';
import { Badge } from '@/components/ui/Badge';

interface DailyPlanItemProps {
  item: DailyPlanItem;
  onToggle: (id: number) => void;
  onConvert: (id: number) => void;
  onEdit: (item: DailyPlanItem) => void;
  onDelete: (id: number) => void;
}

const DailyPlanItemRow: React.FC<DailyPlanItemProps> = ({ 
  item, 
  onToggle, 
  onConvert, 
  onEdit,
  onDelete 
}) => {
  const goal = item.milestone_detail?.goal;

  return (
    <div className="group flex items-center justify-between p-4 hover:bg-slate-50/80 rounded-2xl transition-all duration-200 border border-transparent hover:border-slate-100">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <Checkbox 
          checked={item.is_done} 
          onChange={() => onToggle(item.id)} 
          size="md"
        />
        
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`font-bold tracking-tight truncate ${item.is_done ? 'text-slate-400 line-through' : 'text-slate-900 font-black'}`}>
              {item.title}
            </span>
            
            {goal && (
              <div 
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-black uppercase tracking-wider`}
                style={{ 
                  backgroundColor: `${goal.color === 'blue' ? '#eff6ff' : goal.color}10`,
                  borderColor: `${goal.color === 'blue' ? '#3b82f6' : goal.color}30`,
                  color: goal.color === 'blue' ? '#3b82f6' : goal.color
                }}
              >
                <Target className="w-3 h-3" />
                <span>{goal.title}</span>
              </div>
            )}

            {item.is_rolled_over && (
              <Badge color="amber" className="text-[9px] font-black uppercase">
                <History className="w-2.5 h-2.5 mr-1" />
                Rolled
              </Badge>
            )}

            {item.is_converted && (
              <Badge color="purple" className="shrink-0 text-[9px] font-black uppercase">Ref ↗</Badge>
            )}
          </div>

          <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            {item.scheduled_time && (
               <div className="flex items-center gap-1">
                 <Clock className="w-3 h-3" />
                 <span>{item.scheduled_time.slice(0, 5)}</span>
               </div>
            )}
            
            <div className="flex items-center gap-1.5">
               <div className={`w-2 h-2 rounded-full ${
                 item.priority === 'critical' ? 'bg-rose-500' :
                 item.priority === 'high' ? 'bg-amber-500' :
                 item.priority === 'medium' ? 'bg-blue-500' : 'bg-slate-300'
               }`} />
               <span>{item.priority}</span>
            </div>

            {item.focus_sessions > 0 && (
              <div className="flex items-center gap-1 text-blue-500">
                 <Bookmark className="w-3 h-3 fill-current" />
                 <span>{item.focus_sessions} Sessions</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {!item.is_converted && !item.is_done && (
          <button
            onClick={() => onConvert(item.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black hover:bg-blue-600 hover:text-white transition-all uppercase tracking-widest"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Task</span>
          </button>
        )}
        
        <button 
          onClick={() => onEdit(item)}
          className="p-2 text-slate-300 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
        >
          <Edit2 className="w-4 h-4" />
        </button>

        <button 
          onClick={() => onDelete(item.id)}
          className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default DailyPlanItemRow;
