import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal } from '@/components/ui/Modal';
import { WeeklyMilestone } from '@/types';

const milestoneSchema = z.object({
  title: z.string().min(3, 'Title is too short'),
  week_start: z.string(),
  priority: z.enum(['critical', 'high', 'medium', 'low']),
});

type MilestoneFormValues = z.infer<typeof milestoneSchema>;

interface MilestoneFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: MilestoneFormValues) => void;
  isLoading?: boolean;
}

const MilestoneForm: React.FC<MilestoneFormProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isLoading 
}) => {
  const { register, handleSubmit, reset } = useForm<MilestoneFormValues>({
    resolver: zodResolver(milestoneSchema),
    defaultValues: {
      priority: 'medium',
      week_start: new Date().toISOString().slice(0, 10),
    },
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Weekly Milestone"
      maxWidth="max-w-md"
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
            {isLoading ? 'Adding...' : 'Create Milestone'}
          </button>
        </div>
      }
    >
      <form className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 ml-1">Milestone Target</label>
          <input
            {...register('title')}
            className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 rounded-2xl py-3.5 px-4 outline-none transition-all font-bold text-slate-900"
            placeholder="e.g. Complete v1 API"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 ml-1">Week Starts On</label>
            <input
              {...register('week_start')}
              type="date"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 font-bold text-slate-700"
            />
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
      </form>
    </Modal>
  );
};

export default MilestoneForm;
