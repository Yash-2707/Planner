import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal } from '@/components/ui/Modal';
import { MonthlyGoal, GoalColor, Priority } from '@/types';

const goalSchema = z.object({
  title: z.string().min(3, 'Title is too short'),
  description: z.string().optional(),
  color: z.enum(['blue', 'green', 'purple', 'amber', 'coral', 'teal', 'indigo']),
  priority: z.enum(['critical', 'high', 'medium', 'low']),
});

type GoalFormValues = z.infer<typeof goalSchema>;

interface GoalFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: GoalFormValues) => void;
  isLoading?: boolean;
  initialData?: MonthlyGoal | null;
}

const GoalForm: React.FC<GoalFormProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isLoading, 
  initialData 
}) => {
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<GoalFormValues>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      color: 'blue',
      priority: 'medium',
    },
  });

  const selectedColor = watch('color');

  useEffect(() => {
    if (initialData) {
      reset({
        title: initialData.title,
        description: initialData.description,
        color: initialData.color,
        priority: initialData.priority,
      });
    } else {
      reset({
        color: 'blue',
        priority: 'medium',
      });
    }
  }, [initialData, reset]);

  const colors: GoalColor[] = ['blue', 'green', 'purple', 'amber', 'coral', 'teal', 'indigo'];
  const colorBgs = {
    blue: 'bg-blue-600',
    green: 'bg-emerald-600',
    purple: 'bg-purple-600',
    amber: 'bg-amber-600',
    coral: 'bg-rose-600',
    teal: 'bg-teal-600',
    indigo: 'bg-indigo-600',
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Goal' : 'Create Monthly Goal'}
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
            className="bg-slate-900 text-white px-8 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg active:scale-95 disabled:opacity-50"
          >
            {isLoading ? 'Saving...' : initialData ? 'Update Goal' : 'Create Goal'}
          </button>
        </div>
      }
    >
      <form className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 ml-1">Objective Title</label>
          <input
            {...register('title')}
            className="w-full bg-slate-50 border border-slate-200 focus:border-slate-900 focus:ring-4 focus:ring-slate-100 rounded-2xl py-4 px-5 outline-none transition-all font-black text-slate-900 tracking-tight"
            placeholder="e.g. Master Backend Engineering"
          />
          {errors.title && <p className="text-xs font-bold text-red-500 ml-1">{errors.title.message}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 ml-1">Strategy Description</label>
          <textarea
            {...register('description')}
            rows={2}
            className="w-full bg-slate-50 border border-slate-200 focus:border-slate-900 focus:ring-4 focus:ring-slate-100 rounded-2xl py-4 px-5 outline-none transition-all font-medium text-slate-900"
            placeholder="What is your main focus this month?"
          />
        </div>

        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-700 ml-1">Theme Color</label>
          <div className="flex gap-3">
            {colors.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setValue('color', c)}
                className={`w-10 h-10 rounded-full transition-all flex items-center justify-center ${colorBgs[c]} ${selectedColor === c ? 'ring-offset-2 ring-2 ring-slate-900 scale-110 shadow-lg' : 'opacity-60 hover:opacity-100 scale-90'}`}
              />
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 ml-1">Priority</label>
          <select
            {...register('priority')}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-4 outline-none focus:border-slate-900 focus:ring-4 focus:ring-slate-100 font-bold text-slate-700 appearance-none cursor-pointer"
          >
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </form>
    </Modal>
  );
};

export default GoalForm;
