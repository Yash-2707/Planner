import React from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Target, 
  TrendingUp,
  Zap,
  Clock
} from 'lucide-react';
import { CircularProgress } from '@/components/ui/CircularProgress';

interface DailySummaryCardProps {
  data: {
    score: number;
    total_items: number;
    done_items: number;
    efficiency_gap: number;
  };
}

const DailySummaryCard: React.FC<DailySummaryCardProps> = ({ data }) => {
  return (
    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-blue-100 transition-colors duration-700" />
      
      <div className="flex flex-col md:flex-row items-center gap-10 relative">
        <div className="relative">
          <CircularProgress progress={data.score} size={120} strokeWidth={12} color="text-blue-600" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
             <span className="text-2xl font-[900] text-slate-900 leading-none">{Math.round(data.score)}%</span>
             <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">Score</p>
          </div>
        </div>

        <div className="flex-1 space-y-6 text-center md:text-left">
           <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight mb-1">Daily Performance</h3>
              <p className="text-sm font-bold text-slate-400">
                You've completed {data.done_items} out of {data.total_items} items today.
              </p>
           </div>

           <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
                 <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    <Zap className="w-3 h-3 text-amber-500" />
                    <span>Focus Level</span>
                 </div>
                 <p className="text-lg font-black text-slate-900">{data.score > 80 ? 'High' : 'Moderate'}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
                 <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    <Clock className="w-3 h-3 text-blue-500" />
                    <span>Incomplete</span>
                 </div>
                 <p className="text-lg font-black text-slate-900">{data.total_items - data.done_items}</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DailySummaryCard;
