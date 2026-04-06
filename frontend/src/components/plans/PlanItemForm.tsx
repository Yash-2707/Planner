import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal } from '@/components/ui/Modal';
import { DailyPlanItem, Priority } from '@/types';

const planItemSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  scheduled_time: z.string().optional().nullable(),
  estimated_minutes: z.number().min(0).default(0),
  priority: z.enum(['critical', 'high', 'medium', 'low']),
});

type PlanItemFormValues = z.infer<typeof planItemSchema>;

interface PlanItemFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: PlanItemFormValues) => void;
  isLoading?: boolean;
  defaultDate?: string;
  initialData?: DailyPlanItem | null;
}

const PlanItemForm: React.FC<PlanItemFormProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isLoading,
  initialData
}) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<PlanItemFormValues>({
    resolver: zodResolver(planItemSchema),
    defaultValues: {
      priority: 'medium',
      estimated_minutes: 0,
      scheduled_time: null,
    },
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) {
        reset({
          title: initialData.title,
          scheduled_time: initialData.scheduled_time || null,
          estimated_minutes: initialData.estimated_minutes || 0,
          priority: initialData.priority,
        });
      } else {
        reset({
          title: '',
          scheduled_time: null,
          estimated_minutes: 0,
          priority: 'medium',
        });
      }
    }
  }, [initialData, reset, isOpen]);

  const handleFormSubmit = (values: PlanItemFormValues) => {
    onSubmit(values);
    reset();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Edit Daily Plan" : "Add Daily Plan"}
      footer={
        <div className="flex gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-all text-sm"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit(handleFormSubmit)}
            disabled={isLoading}
            className="bg-blue-600 text-white px-8 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-95 disabled:opacity-50 text-sm"
          >
            {isLoading ? (initialData ? 'Saving...' : 'Adding...') : (initialData ? 'Save Changes' : 'Add to Schedule')}
          </button>
        </div>
      }
    >
      <form className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 ml-1">What are you planning?</label>
          <input
            {...register('title')}
            className={`w-full bg-slate-50 border ${errors.title ? 'border-red-300' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100'} rounded-xl py-3.5 px-4 outline-none transition-all font-medium text-slate-900`}
            placeholder="e.g. Design System Sync"
          />
          {errors.title && <p className="text-xs font-bold text-red-500 ml-1">{errors.title.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Time (Optional)</label>
            <input
              {...register('scheduled_time')}
              type="time"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-medium text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Est. Min</label>
            <input
              {...register('estimated_minutes', { valueAsNumber: true })}
              type="number"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-medium text-slate-900"
              placeholder="0"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 ml-1">Priority</label>
          <select
            {...register('priority')}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-bold text-slate-700 appearance-none cursor-pointer"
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

export default PlanItemForm;
