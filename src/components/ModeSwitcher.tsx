import React from 'react';
import { Crown, GraduationCap } from 'lucide-react';

export type WorkspaceRole = 'ceo' | 'student';

interface ModeSwitcherProps {
  role: WorkspaceRole;
  onChange: (nextRole: WorkspaceRole) => void;
  size?: 'sm' | 'md';
}

export const ModeSwitcher: React.FC<ModeSwitcherProps> = ({
  role,
  onChange,
  size = 'md',
}) => {
  const isCeo = role === 'ceo';
  const pad = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-xs sm:text-sm';

  return (
    <div
      role="tablist"
      aria-label="Workspace Role Mode Switcher"
      className="dark-capsule-btn relative inline-flex items-center rounded-full p-1 shadow-inner"
    >
      <button
        type="button"
        role="tab"
        aria-selected={isCeo}
        onClick={() => onChange('ceo')}
        className={`relative z-10 inline-flex items-center gap-1.5 rounded-full font-semibold transition-all duration-300 ${pad} ${
          isCeo
            ? 'pearl-pill-btn'
            : 'text-[#C4B5FD] hover:text-white'
        }`}
      >
        <Crown className={`h-3.5 w-3.5 ${isCeo ? 'text-[#9333EA]' : 'text-amber-400'}`} />
        CEO Mode
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={!isCeo}
        onClick={() => onChange('student')}
        className={`relative z-10 inline-flex items-center gap-1.5 rounded-full font-semibold transition-all duration-300 ${pad} ${
          !isCeo
            ? 'pearl-pill-btn'
            : 'text-[#C4B5FD] hover:text-white'
        }`}
      >
        <GraduationCap className={`h-3.5 w-3.5 ${!isCeo ? 'text-[#4F46E5]' : 'text-indigo-300'}`} />
        Student Mode
      </button>
    </div>
  );
};
