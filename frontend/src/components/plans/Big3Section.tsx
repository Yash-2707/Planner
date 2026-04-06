import React from 'react';
import { Target, CheckCircle2, Circle } from 'lucide-react';
import { DailyPlanItem, Big3Selection } from '@/types';

interface Big3SectionProps {
  selection: Big3Selection | null;
  availableItems: DailyPlanItem[];
  onUpdate: (slot: 'slot_1' | 'slot_2' | 'slot_3', itemId: number | null) => void;
}

const Big3Section: React.FC<Big3SectionProps> = ({ selection, availableItems, onUpdate }) => {
  const slots: ('slot_1' | 'slot_2' | 'slot_3')[] = ['slot_1', 'slot_2', 'slot_3'];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {slots.map((slot, index) => {
        const item = selection?.[slot] as DailyPlanItem | undefined;
        return (
          <div key={slot} className={`relative group p-6 rounded-executive-lg border-2 transition-all duration-500 overflow-hidden ${
            item 
              ? 'bg-white border-blue-100 shadow-xl shadow-blue-900/5' 
              : 'bg-slate-50/50 border-dashed border-slate-100 hover:border-slate-200'
          }`}>
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
               <span className="text-4xl font-black italic text-slate-900">{index + 1}</span>
            </div>

            <div className="relative z-10 flex flex-col h-full space-y-4">
              <div className="flex items-center gap-2">
                <Target className={`w-4 h-4 ${item ? 'text-blue-600' : 'text-slate-300'}`} />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Non-Negotiable</span>
              </div>

              {item ? (
                <div className="flex-1">
                  <h4 className="text-lg font-black text-slate-900 tracking-tight leading-tight mb-2">
                    {item.title}
                  </h4>
                  <div className="flex items-center gap-2">
                     {item.is_done ? (
                       <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                     ) : (
                       <Circle className="w-4 h-4 text-slate-200" />
                     )}
                     <span className={`text-[10px] font-bold uppercase tracking-widest ${item.is_done ? 'text-emerald-500' : 'text-slate-400'}`}>
                        {item.is_done ? 'Mission Accomplished' : 'Pending Execution'}
                     </span>
                  </div>
                  <button 
                    onClick={() => onUpdate(slot, null)}
                    className="mt-4 text-[9px] font-black uppercase text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity tracking-widest"
                  >
                    Clear Slot
                  </button>
                </div>
              ) : (
                <div className="flex-1 flex flex-col justify-center">
                   <select 
                     onChange={(e) => onUpdate(slot, parseInt(e.target.value))}
                     className="bg-transparent text-sm font-bold text-slate-400 outline-none cursor-pointer focus:text-blue-600 transition-colors"
                     defaultValue=""
                   >
                     <option value="" disabled>Select Core Objective...</option>
                     {availableItems.map(i => (
                       <option key={i.id} value={i.id}>{i.title}</option>
                     ))}
                   </select>
                </div>
              )}
            </div>
            
            {/* Background Accent */}
            {item?.is_done && (
              <div className="absolute inset-0 bg-emerald-500/5 pointer-events-none" />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Big3Section;
