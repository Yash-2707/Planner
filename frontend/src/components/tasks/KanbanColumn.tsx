import React from 'react';
import { Plus, MoreVertical } from 'lucide-react';
import { Droppable } from '@hello-pangea/dnd';
import { Task, TaskStatus } from '@/types';
import TaskCard from './TaskCard';

interface KanbanColumnProps {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  onAddTask: (status: TaskStatus) => void;
  onMoveTask: (id: number, status: TaskStatus) => void;
  onDeleteTask: (id: number) => void;
  onEditTask: (task: Task) => void;
  color?: string;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ 
  status,
  label, 
  tasks, 
  onAddTask,
  onDeleteTask,
  onEditTask,
  color = 'bg-slate-100'
}) => {
  return (
    <div className="flex flex-col h-full min-w-[340px] w-full max-w-[400px] transition-all duration-300">
      {/* Column Header */}
      <div className="flex items-center justify-between px-2 mb-8">
        <div className="flex items-center gap-4">
          <div className={`w-2 h-2 rounded-full ${color}`} />
          <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.3em]">{label}</h3>
          <span className="text-[10px] font-black text-slate-400">
            {tasks.length}
          </span>
        </div>
        
        <button 
          onClick={() => onAddTask(status)}
          className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Droppable Task List */}
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div 
            {...provided.droppableProps}
            ref={provided.innerRef}
            className={`flex-1 overflow-y-auto px-4 py-4 space-y-4 custom-scrollbar rounded-[40px] transition-colors ${snapshot.isDraggingOver ? 'bg-slate-50/50' : ''}`}
          >
            {tasks.map((task, index) => (
              <TaskCard 
                key={task.id} 
                task={task} 
                index={index}
                onDelete={onDeleteTask}
                onClick={onEditTask}
              />
            ))}
            {provided.placeholder}

            {tasks.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 px-6 text-center opacity-30 border-2 border-dashed border-slate-100 rounded-[32px] mx-1">
                 <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                    <Plus className="w-5 h-5 text-slate-300" />
                 </div>
                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 leading-relaxed">
                   No tasks in this stage.
                 </p>
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default KanbanColumn;
