import React from 'react';

interface QuickSelectProps {
  label: string;
  options: string[];
  selected: string | string[];
  onChange: (value: string) => void;
  multiple?: boolean;
}

export const QuickSelect: React.FC<QuickSelectProps> = ({
  label,
  options,
  selected,
  onChange,
  multiple = false,
}) => {
  const isSelected = (opt: string) => {
    if (multiple && Array.isArray(selected)) {
      return selected.includes(opt);
    }
    return selected === opt;
  };

  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold text-slate-300 block">
        {label}
      </label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = isSelected(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                active
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20 ring-1 ring-indigo-400'
                  : 'bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
};
