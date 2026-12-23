import React, { useState } from 'react';
import { Menu, Sparkles, X } from 'lucide-react';
import { ApiHealthStatus } from '../types/edunexus';

interface NavbarProps {
  onEnterWorkspace: (role: 'ceo' | 'student') => void;
  onOpenAuthModal: (mode: 'signup' | 'signin') => void;
  apiHealth: ApiHealthStatus;
}

export const Navbar: React.FC<NavbarProps> = ({
  onEnterWorkspace,
  onOpenAuthModal,
  apiHealth,
}) => {
  const [authState, setAuthState] = useState<'signup' | 'signin'>('signup');
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'HOME', href: '#home' },
    { label: 'FEATURES', href: '#features' },
    { label: 'MODES', href: '#modes' },
    { label: 'CONTACT', href: '#contact' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#12081B]/55 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8">
        {/* Left: Minimal Uppercase Navigation Links */}
        <div className="flex items-center gap-8">
          <a
            href="#home"
            className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.22em] text-white"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 text-[#12081B]">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <span className="hidden sm:inline">EDUNEXUS</span>
          </a>

          <nav className="hidden items-center gap-6 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-[11px] font-semibold tracking-[0.2em] text-[#C4B5FD] transition hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Right: AI status dot + Joined Dual-State Pill Toggle (Sign Up | Sign In) */}
        <div className="flex items-center gap-3">
          <span
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium lg:inline-flex ${
              apiHealth.aiConfigured
                ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                : 'border-amber-400/30 bg-amber-500/10 text-amber-200'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                apiHealth.aiConfigured ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            {apiHealth.aiConfigured ? 'Gemini Live' : 'Demo Mode'}
          </span>

          {/* Dual-State Joined Pill Toggle */}
          <div className="dark-capsule-btn inline-flex items-center rounded-full p-1">
            <button
              type="button"
              onClick={() => {
                setAuthState('signup');
                onOpenAuthModal('signup');
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-300 ${
                authState === 'signup'
                  ? 'pearl-pill-btn'
                  : 'text-[#C4B5FD] hover:text-white'
              }`}
            >
              Sign Up
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthState('signin');
                onOpenAuthModal('signin');
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-300 ${
                authState === 'signin'
                  ? 'pearl-pill-btn'
                  : 'text-[#C4B5FD] hover:text-white'
              }`}
            >
              Sign In
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="dark-capsule-btn rounded-xl p-2 md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#12081B]/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-xs font-semibold tracking-[0.2em] text-[#C4B5FD] hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex gap-2 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onEnterWorkspace('ceo');
                }}
                className="dark-capsule-btn flex-1 rounded-full py-2 text-xs font-semibold"
              >
                CEO Mode
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onEnterWorkspace('student');
                }}
                className="pearl-pill-btn flex-1 rounded-full py-2 text-xs font-semibold"
              >
                Student Mode
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
