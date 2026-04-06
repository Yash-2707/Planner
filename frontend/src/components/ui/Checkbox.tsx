import React from 'react';
import { Check } from 'lucide-react';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Checkbox: React.FC<CheckboxProps> = ({ 
  checked, 
  onChange, 
  disabled = false, 
  label, 
  className = '',
  size = 'md' 
}) => {
  const sizes = {
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-7 h-7',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <label className={`flex items-center gap-3 cursor-pointer group ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <div className="relative">
        <input
          type="checkbox"
          className="sr-only"
          checked={checked}
          onChange={(e) => !disabled && onChange(e.target.checked)}
          disabled={disabled}
        />
        <div className={`
          ${sizes[size]}
          rounded-lg
          border-2
          transition-all
          duration-200
          flex items-center justify-center
          ${checked 
            ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-100' 
            : 'bg-white border-slate-200 group-hover:border-blue-400 group-hover:bg-blue-50/10'}
        `}>
          {checked && (
            <Check className={`${iconSizes[size]} text-white stroke-[3.5] animate-in zoom-in-50 duration-200`} />
          )}
        </div>
      </div>
      {label && (
        <span className={`text-sm font-bold transition-colors ${checked ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
          {label}
        </span>
      )}
    </label>
  );
};

export default Checkbox;
