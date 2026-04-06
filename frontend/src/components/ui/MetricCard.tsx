import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendType?: 'positive' | 'negative' | 'neutral';
  color?: string;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({ 
  label, 
  value, 
  icon: Icon, 
  trend, 
  trendType = 'neutral',
  color = 'blue',
  className = '' 
}) => {
  const colorBgs: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
    purple: 'bg-purple-50 text-purple-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  };

  const trendColors = {
    positive: 'text-emerald-500',
    negative: 'text-rose-500',
    neutral: 'text-slate-400',
  };

  return (
    <div className={`flex flex-col p-6 bg-white/40 backdrop-blur-xl border border-white rounded-3xl shadow-sm hover:shadow-md transition-shadow duration-300 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`p-2.5 rounded-xl ${colorBgs[color] || 'bg-slate-50 text-slate-500'}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend && (
           <span className={`text-xs font-bold ${trendColors[trendType]}`}>{trend}</span>
        )}
      </div>
      <div className="space-y-1">
        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider">{label}</h4>
        <div className="text-3xl font-extrabold text-slate-900 tracking-tight leading-none group-hover:scale-105 transition-transform duration-300 transform-gpu">
          {value}
        </div>
      </div>
    </div>
  );
};

export default MetricCard;
