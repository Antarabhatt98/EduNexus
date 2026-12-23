import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  hover = false,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`glass-surface relative overflow-hidden transition-all duration-300 ${
        hover
          ? 'hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.085]'
          : ''
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

export const AmbientMeshBackground: React.FC<{ accent?: 'hero' | 'ceo' | 'student' }> = ({
  accent = 'hero',
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-gradient-to-br from-[#12081B] via-[#1B0A2B] to-[#240E36]">
      {/* Deep Violet Orb */}
      <div
        className="animate-orb absolute -top-32 -left-24 h-[520px] w-[520px] rounded-full opacity-45 blur-[130px]"
        style={{
          background:
            accent === 'student'
              ? 'radial-gradient(circle, #6D28D9 0%, #4F46E5 55%, transparent 75%)'
              : 'radial-gradient(circle, #6D28D9 0%, #7C3AED 50%, transparent 75%)',
        }}
      />

      {/* Magenta / Rose Orb */}
      <div
        className="animate-orb-delayed absolute top-1/4 -right-28 h-[480px] w-[480px] rounded-full opacity-35 blur-[130px]"
        style={{
          background:
            accent === 'student'
              ? 'radial-gradient(circle, #F472B6 0%, #818CF8 55%, transparent 75%)'
              : 'radial-gradient(circle, #EC4899 0%, #9333EA 55%, transparent 75%)',
        }}
      />

      {/* Warm Gold / Cyan Rim Glow */}
      <div
        className="animate-orb absolute -bottom-36 left-1/3 h-[420px] w-[520px] rounded-full opacity-25 blur-[130px]"
        style={{
          background:
            accent === 'student'
              ? 'radial-gradient(circle, #38BDF8 0%, #818CF8 50%, transparent 75%)'
              : 'radial-gradient(circle, #F59E0B 0%, #EC4899 55%, transparent 75%)',
        }}
      />

      {/* Subtle atmospheric noise/grid sheen */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
    </div>
  );
};
