import { useState } from 'react';

export default function CheckItem({ checked, onChange, emoji, label, sublabel, children }) {
  const [justChecked, setJustChecked] = useState(false);

  const handleToggle = () => {
    if (!checked) {
      setJustChecked(true);
      setTimeout(() => setJustChecked(false), 300);
    }
    onChange(!checked);
  };

  return (
    <div
      onClick={handleToggle}
      className={`flex items-center gap-3 p-3.5 rounded-xl cursor-pointer transition-all duration-200 select-none
        ${checked ? 'bg-surface-3/50' : 'bg-surface-2 active:bg-surface-3'}`}
    >
      <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-200 shrink-0
        ${checked
          ? 'bg-accent border-accent'
          : 'border-border'
        } ${justChecked ? 'animate-check' : ''}`}
      >
        {checked && (
          <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className={`flex items-center gap-2 ${checked ? 'opacity-60' : ''}`}>
          {emoji && <span className="text-lg">{emoji}</span>}
          <span className={`text-sm font-medium ${checked ? 'line-through text-text-dim' : ''}`}>
            {label}
          </span>
        </div>
        {sublabel && (
          <p className="text-xs text-text-dim mt-0.5 ml-8">{sublabel}</p>
        )}
      </div>
      {children}
    </div>
  );
}
