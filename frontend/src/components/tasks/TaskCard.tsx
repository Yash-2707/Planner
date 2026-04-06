import React from 'react';
import { 
  CheckCircle2, 
  Trash2, 
  Target,
  Calendar,
  Clock,
  Edit2,
  PlayCircle,
  Bookmark
} from 'lucide-react';
import { Draggable } from '@hello-pangea/dnd';
import { Task } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { useTaskFocus } from '@/hooks/useTasks';
import { useTimerStore } from '@/store/useTimerStore';

interface TaskCardProps {
  task: Task;
  index: number;
  onDelete: (id: number) => void;
  onClick: (task: Task) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ 
  task, 
  index,
  onDelete, 
  onClick 
}) => {
  const { start } = useTimerStore();
  const focusMutation = useTaskFocus();

  const onEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick(task);
  };

  const onFocus = (e: React.MouseEvent) => {
    e.stopPropagation();
    start(task.id);
  };

  const progress = task.subtasks_total > 0 
    ? (task.subtasks_done / task.subtasks_total) * 100 
    : 0;

  const goal = task.cascade?.goal;

  return (
    <Draggable draggableId={String(task.id)} index={index}>
      {(provided, snapshot) => (
        <div 
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onClick(task)}
          className={`group bg-white p-6 rounded-[32px] border transition-all duration-300 cursor-grab active:cursor-grabbing relative overflow-hidden ${
            snapshot.isDragging 
              ? 'shadow-2xl shadow-blue-900/20 border-blue-200 rotate-2' 
              : 'border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50'
          }`}
        >
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div className="flex flex-wrap gap-2">
               <Badge priority={task.priority} className="text-[8px] font-black uppercase tracking-widest px-2 py-1">
                 {task.priority}
               </Badge>
               
               {goal && (
                  <div 
                    className="flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[8px] font-black uppercase tracking-widest"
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
            </div>
            
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={onFocus}
                className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                title="Start Focus Session"
              >
                <PlayCircle className="w-4 h-4" />
              </button>
              <button 
                onClick={onEdit}
                className="p-1.5 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                title="Edit Task"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
                className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                title="Delete Task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <h4 className={`text-lg font-black text-slate-900 leading-tight mb-4 group-hover:text-blue-600 transition-colors ${task.status === 'done' ? 'line-through text-slate-400' : ''}`}>
            {task.title}
          </h4>

          {/* Subtask Progress */}
          {task.subtasks_total > 0 && (
            <div className="space-y-3 mb-6">
               <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400">
                  <span>Progress</span>
                  <span>{task.subtasks_done}/{task.subtasks_total} Verified</span>
               </div>
               <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                  <div 
                    className="bg-blue-600 h-full rounded-full transition-all duration-1000" 
                    style={{ width: `${progress}%` }}
                  />
               </div>
            </div>
          )}

          {/* Footer Info */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-50 gap-4">
            <div className="flex items-center gap-3 overflow-hidden">
               {task.due_date && (
                  <div className={`flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest shrink-0 ${task.is_overdue ? 'text-rose-500' : 'text-slate-400'}`}>
                     <Calendar className="w-3.5 h-3.5" />
                     <span className="truncate">{task.is_overdue ? `Overdue` : task.due_date}</span>
                  </div>
               )}
               {task.focus_sessions > 0 && (
                  <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-blue-500 shrink-0">
                     <Bookmark className="w-3 h-3 fill-current" />
                     <span>{task.focus_sessions}</span>
                  </div>
               )}
            </div>
          </div>
          
          {/* Snap Dragging Accent */}
          {snapshot.isDragging && (
            <div className="absolute inset-0 bg-blue-600/5 pointer-events-none" />
          )}
        </div>
      )}
    </Draggable>
  );
};

export default TaskCard;
