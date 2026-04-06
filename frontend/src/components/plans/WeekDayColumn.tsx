import { useState } from 'react';
import { format, isToday, parseISO } from 'date-fns';
import { Plus, Check, X, Trash2 } from 'lucide-react';
import { DailyPlanItem } from '@/types';

interface WeekDayColumnProps {
  date: string;
  items: DailyPlanItem[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onQuickAdd: (title: string, date: string, milestoneId?: number) => void;
  activeMilestones?: any[];
}

const WeekDayColumn: React.FC<WeekDayColumnProps> = ({ 
  date, 
  items, 
  onToggle, 
  onDelete,
  onQuickAdd,
  activeMilestones = []
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<number | undefined>(
    activeMilestones.length > 0 ? activeMilestones[0].id : undefined
  );
  const dayDate = parseISO(date);
  const today = isToday(dayDate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim()) {
      onQuickAdd(newTitle.trim(), date, selectedMilestoneId);
      setNewTitle('');
      setIsAdding(false);
    }
  };

  return (
    <div className={`flex flex-col h-full rounded-[40px] p-1.5 transition-all duration-500 bg-white border ${today ? 'border-blue-500 shadow-2xl shadow-blue-500/10' : 'border-slate-100 hover:border-slate-200'}`}>
      <header className="px-6 py-6 border-b border-slate-50 relative overflow-hidden">
        {today && <div className="absolute top-0 left-0 w-full h-1 bg-blue-500" />}
        <div className="flex justify-between items-baseline">
          <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${today ? 'text-blue-500' : 'text-slate-400'}`}>
            {format(dayDate, 'EEE')}
          </p>
          <p className="text-3xl font-black text-slate-900 tracking-tightest leading-none font-serif italic">
            {format(dayDate, 'd')}
          </p>
        </div>
      </header>

      <div className="flex-1 space-y-3 min-h-0 overflow-y-auto custom-scrollbar px-3 py-6 max-h-[460px]">
        {items.length === 0 && !isAdding ? (
          <div className="flex flex-col items-center justify-center h-48 opacity-20 group transition-all">
             <div className="w-12 h-12 rounded-2xl border-2 border-dashed border-slate-300 flex items-center justify-center">
                <Plus className="w-5 h-5 text-slate-400" />
             </div>
             <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-4">No tasks set</p>
          </div>
        ) : (
          items.map((item) => (
            <button
              key={item.id}
              onClick={() => onToggle(item.id)}
              className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 group ${
                item.is_done 
                  ? 'bg-emerald-50 border-emerald-100/50' 
                  : 'bg-white border-slate-50 shadow-sm hover:shadow-xl hover:shadow-slate-200/40 hover:-translate-y-1'
              }`}
            >
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-start">
                  <span className={`text-[10px] font-black uppercase tracking-widest ${item.is_done ? 'text-emerald-500' : 'text-blue-600'}`}>
                    {item.scheduled_time?.slice(0, 5) || '--:--'}
                  </span>
                  <div className="flex items-center gap-2">
                    {item.is_done && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(item.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-rose-50 rounded-lg text-slate-300 hover:text-rose-500 transition-all"
                      title="Delete Item"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <span className={`text-xs font-bold leading-relaxed tracking-tight ${item.is_done ? 'text-emerald-700/60 line-through' : 'text-slate-800'}`}>
                  {item.title}
                </span>
                {item.is_converted && !item.is_done && (
                  <div className="mt-1">
                    <span className="text-[9px] font-black uppercase bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded border border-purple-100 tracking-widest">Task ↗</span>
                  </div>
                )}
              </div>
            </button>
          ))
        )}

        {!isAdding ? (
          <button 
            onClick={() => setIsAdding(true)}
            className="w-full py-4 rounded-3xl border-2 border-dashed border-slate-100 text-slate-200 hover:border-blue-300 hover:text-blue-400 transition-all flex items-center justify-center group mt-auto"
          >
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="animate-in zoom-in-95 duration-200 p-1">
            <input
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onBlur={() => !newTitle && setIsAdding(false)}
              className="w-full px-4 py-4 rounded-2xl border-2 border-blue-500 bg-white text-xs font-bold outline-none shadow-2xl shadow-blue-500/10 mb-3"
              placeholder="Quick task title..."
            />
            
            {activeMilestones.length > 0 && (
              <div className="px-1 mb-4">
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest pl-1 mb-2">Link Strategy</p>
                <div className="flex flex-wrap gap-1.5">
                  {activeMilestones.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMilestoneId(m.id)}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-tightest border transition-all ${
                        selectedMilestoneId === m.id 
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-900/20' 
                        : 'bg-white text-slate-400 border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      {m.title}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setSelectedMilestoneId(undefined)}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-tightest border transition-all ${
                      selectedMilestoneId === undefined
                      ? 'bg-slate-900 text-white border-slate-900' 
                      : 'bg-white text-slate-400 border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    No Link
                  </button>
                </div>
              </div>
            )}
            <div className="flex justify-between mt-2 px-1 items-center">
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Press Enter to Add</span>
               <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setIsAdding(false)} className="text-[9px] font-black text-slate-400 hover:text-rose-500 uppercase tracking-widest">Cancel</button>
                  <button 
                    type="button" 
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsAdding(false);
                    }} 
                    className="p-1.5 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-900 transition-all hover:scale-110"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
               </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default WeekDayColumn;
