import React from 'react';
import { DailyPlanItem } from '@/types';
import DailyPlanItemRow from './DailyPlanItem';

interface TimeBlockProps {
  label: 'Morning' | 'Afternoon' | 'Evening';
  items: DailyPlanItem[];
  onToggle: (id: number) => void;
  onConvert: (id: number) => void;
  onEdit: (item: DailyPlanItem) => void;
  onDelete: (id: number) => void;
}

const TimeBlock: React.FC<TimeBlockProps> = ({ 
  label, 
  items, 
  onToggle, 
  onConvert, 
  onEdit,
  onDelete 
}) => {
  if (items.length === 0) return null;

  const bgColors = {
    Morning: 'bg-amber-50 text-amber-600 border-amber-100',
    Afternoon: 'bg-blue-50 text-blue-600 border-blue-100',
    Evening: 'bg-purple-50 text-purple-600 border-purple-100',
  };

  return (
    <section className="space-y-4 animate-in fade-in slide-in-from-top-1 duration-300">
      <div className="flex items-center gap-3 px-2">
        <h3 className={`text-xs font-black uppercase tracking-[0.2em] px-2.5 py-1 rounded-lg border ${bgColors[label]}`}>
          {label}
        </h3>
        <div className="h-px flex-1 bg-slate-100"></div>
        <span className="text-xs font-bold text-slate-400 leading-none">{items.length} items</span>
      </div>

      <div className="bg-white/50 backdrop-blur-sm rounded-[32px] border border-slate-50 p-2 shadow-sm space-y-1">
        {items.map((item) => (
          <DailyPlanItemRow
            key={item.id}
            item={item}
            onToggle={onToggle}
            onConvert={onConvert}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </section>
  );
};

export default TimeBlock;
