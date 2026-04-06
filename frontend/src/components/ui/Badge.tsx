import React from 'react';
import { Priority, GoalColor } from '@/types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'priority' | 'status' | 'label';
  priority?: Priority;
  color?: GoalColor | string;
  className?: string;
}

const priorityStyles: Record<Priority, string> = {
  critical: 'bg-red-50 text-red-600 border-red-100',
  high: 'bg-orange-50 text-orange-600 border-orange-100',
  medium: 'bg-blue-50 text-blue-600 border-blue-100',
  low: 'bg-slate-50 text-slate-500 border-slate-100',
};

const colorStyles: Record<string, string> = {
  blue: 'bg-blue-50 text-blue-600 border-blue-100',
  green: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  purple: 'bg-purple-50 text-purple-600 border-purple-100',
  amber: 'bg-amber-50 text-amber-600 border-amber-100',
  coral: 'bg-rose-50 text-rose-600 border-rose-100',
  teal: 'bg-teal-50 text-teal-600 border-teal-100',
  indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
};

export const Badge: React.FC<BadgeProps> = ({ 
  children, 
  variant = 'label', 
  priority, 
  color = 'blue',
  className = '' 
}) => {
  let styles = '';

  if (variant === 'priority' && priority) {
    styles = priorityStyles[priority];
  } else {
    styles = colorStyles[color] || 'bg-slate-50 text-slate-500 border-slate-100';
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${styles} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
