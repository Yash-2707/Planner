import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Task, TaskStatus, Priority, TaskLabel } from '@/types';
import { useLabels } from '@/hooks/useTasks';
import { Badge } from '@/components/ui/Badge';

const taskSchema = z.object({
  title: z.string().min(3, 'Title is too short'),
  description: z.string().optional(),
  status: z.enum(['backlog', 'todo', 'inprogress', 'review', 'done']),
  priority: z.enum(['critical', 'high', 'medium', 'low']),
  labels: z.array(z.number()).optional(),
  due_date: z.string().optional(),
  estimated_minutes: z.number().min(0).default(0),
  actual_minutes: z.number().min(0).default(0),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => void;
  isLoading?: boolean;
  initialData?: Task | null;
  defaultStatus?: TaskStatus;
}

const TaskForm: React.FC<TaskFormProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isLoading, 
  initialData, 
  defaultStatus = 'backlog' 
}) => {
  const { data: labels = [] } = useLabels();
  
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      status: defaultStatus,
      priority: 'medium',
      labels: [],
      estimated_minutes: 0,
      actual_minutes: 0,
    },
  });

  const selectedLabels = watch('labels') || [];

  useEffect(() => {
    if (initialData) {
      reset({
        title: initialData.title,
        description: initialData.description,
        status: initialData.status,
        priority: initialData.priority,
        labels: initialData.labels.map(l => l.id),
        due_date: initialData.due_date || '',
        estimated_minutes: initialData.estimated_minutes,
        actual_minutes: initialData.actual_minutes,
      });
    } else {
      reset({
        status: defaultStatus,
        priority: 'medium',
        labels: [],
        estimated_minutes: 0,
        actual_minutes: 0,
      });
    }
  }, [initialData, defaultStatus, reset]);

  const toggleLabel = (id: number) => {
    const current = selectedLabels;
    if (current.includes(id)) {
      setValue('labels', current.filter(l => l !== id));
    } else {
      setValue('labels', [...current, id]);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Task' : 'Create New Task'}
      maxWidth="max-w-xl"
      footer={
        <div className="flex gap-3">
          <button 
            type="button"
            onClick={onClose} 
            className="px-6 py-2.5 text-slate-500 font-bold hover:bg-slate-100 rounded-xl transition-all"
          >
            Cancel
          </button>
          <button 
            disabled={isLoading}
            onClick={handleSubmit(onSubmit)}
            className="bg-blue-600 text-white px-8 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95 disabled:opacity-50"
          >
            {isLoading ? 'Saving...' : initialData ? 'Update Task' : 'Create Task'}
          </button>
        </div>
      }
    >
      <form className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 ml-1">Task Title</label>
          <input
            {...register('title')}
            className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 rounded-2xl py-4 px-5 outline-none transition-all font-black text-slate-900 tracking-tight"
            placeholder="e.g. Implement OAuth2 flow"
          />
          {errors.title && <p className="text-xs font-bold text-red-500 ml-1">{errors.title.message}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 ml-1">Description (Optional)</label>
          <textarea
            {...register('description')}
            rows={3}
            className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 rounded-2xl py-4 px-5 outline-none transition-all font-medium text-slate-900"
            placeholder="Detailed requirements..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Stage</label>
            <select
              {...register('status')}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 font-bold text-slate-700 appearance-none cursor-pointer"
            >
              <option value="backlog">Backlog</option>
              <option value="todo">To-Do</option>
              <option value="inprogress">In Progress</option>
              <option value="review">Review Requested</option>
              <option value="done">Completed</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Priority</label>
            <select
              {...register('priority')}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 font-bold text-slate-700 appearance-none cursor-pointer"
            >
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-700 ml-1">Labels</label>
          <div className="flex flex-wrap gap-2">
            {labels.map(label => (
              <button
                key={label.id}
                type="button"
                onClick={() => toggleLabel(label.id)}
                className={`
                  px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all
                  ${selectedLabels.includes(label.id) 
                    ? 'bg-slate-900 border-slate-900 text-white shadow-md' 
                    : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'}
                `}
              >
                {label.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Estimated Time (min)</label>
            <input
              {...register('estimated_minutes', { valueAsNumber: true })}
              type="number"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 font-bold text-slate-700"
              placeholder="0"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Actual Time (min)</label>
            <input
              {...register('actual_minutes', { valueAsNumber: true })}
              type="number"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 font-bold text-slate-700"
              placeholder="0"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 ml-1">Due Date</label>
          <input
            {...register('due_date')}
            type="date"
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 font-bold text-slate-700"
          />
        </div>
      </form>
    </Modal>
  );
};

export default TaskForm;
