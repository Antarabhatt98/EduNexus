import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BrainCircuit,
  Crown,
  Globe2,
  GraduationCap,
  Layers,
  Mail,
  Play,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { ApiHealthStatus } from '../types/edunexus';
import { GlassCard } from './GlassCard';
import { Navbar } from './Navbar';

interface HeroSectionProps {
  onExploreModes: (initialRole?: 'ceo' | 'student') => void;
  apiHealth: ApiHealthStatus;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreModes,
  apiHealth,
}) => {
  const [authModal, setAuthModal] = useState<'signup' | 'signin' | null>(null);
  const [selectedQuickRole, setSelectedQuickRole] = useState<'student' | 'ceo'>('student');

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      <Navbar
        apiHealth={apiHealth}
        onEnterWorkspace={(role) => onExploreModes(role)}
        onOpenAuthModal={(mode) => setAuthModal(mode)}
      />

      {/* HERO SECTION */}
      <section
        id="home"
        className="relative mx-auto flex min-h-[calc(100vh-73px)] w-full max-w-7xl flex-col justify-between px-4 pt-10 pb-8 sm:px-8 sm:pt-14 sm:pb-10"
      >
        {/* Top subtle status eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="dark-capsule-btn inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-[#E9D5FF]">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>Learn Beyond Marks. Prove Beyond Degrees.</span>
          </div>
          <span className="hidden text-[11px] font-semibold tracking-[0.2em] text-[#C4B5FD]/70 uppercase sm:inline">
            IRIDESCENT GLASS EDITION • V2.0
          </span>
        </div>

        {/* Centerpiece Focal Point: Large EDUNEXUS Display Typography layered with 3D Liquid-Glass Abstract Centerpiece */}
        <div className="relative my-auto flex flex-col items-center justify-center py-12 text-center sm:py-16">
          {/* Background wordmark layer */}
          <h1
            className="font-display relative z-10 select-none text-[3.3rem] font-extrabold tracking-[0.12em] text-transparent sm:text-[6.2rem] md:text-[7.8rem] lg:text-[9.5rem]"
            style={{
              backgroundImage:
                'linear-gradient(180deg, #FFFFFF 15%, #E9D5FF 58%, rgba(196,181,253,0.45) 100%)',
              WebkitBackgroundClip: 'text',
              textShadow: '0 24px 80px rgba(109, 40, 217, 0.35)',
            }}
          >
            EDUNEXUS
          </h1>

          {/* Animated Glossy 3D-Style Iridescent Liquid-Glass Centerpiece Layered Over Typography */}
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            <div className="animate-liquid-glass relative flex h-56 w-56 items-center justify-center sm:h-72 sm:w-72 md:h-88 md:w-88">
              {/* Outer iridescent halo */}
              <div
                className="animate-rotate-slow absolute inset-4 rounded-full opacity-75 blur-xl"
                style={{
                  background:
                    'conic-gradient(from 45deg, rgba(168,85,247,0.65), rgba(236,72,153,0.55), rgba(245,158,11,0.55), rgba(129,140,248,0.65), rgba(168,85,247,0.65))',
                }}
              />

              {/* Liquid-glass SVG sculpture */}
              <svg
                viewBox="0 0 320 320"
                className="relative h-full w-full drop-shadow-[0_25px_55px_rgba(236,72,153,0.35)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="glassRibbon1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
                    <stop offset="32%" stopColor="#E9D5FF" stopOpacity="0.28" />
                    <stop offset="68%" stopColor="#EC4899" stopOpacity="0.42" />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.55" />
                  </linearGradient>
                  <linearGradient id="glassRibbon2" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#818CF8" stopOpacity="0.65" />
                    <stop offset="50%" stopColor="#F472B6" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.65" />
                  </linearGradient>
                  <radialGradient id="glassCore" cx="35%" cy="30%" r="65%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.82" />
                    <stop offset="28%" stopColor="#E9D5FF" stopOpacity="0.32" />
                    <stop offset="65%" stopColor="#6D28D9" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#12081B" stopOpacity="0.15" />
                  </radialGradient>
                </defs>

                {/* Translucent Torus / Mobius Liquid Loop */}
                <path
                  d="M160 34 C232 34 286 90 286 160 C286 230 232 286 160 286 C88 286 34 230 34 160 C34 90 88 34 160 34 Z M160 88 C118 88 88 118 88 160 C88 202 118 232 160 232 C202 232 232 202 232 160 C232 118 202 88 160 88 Z"
                  fill="url(#glassRibbon1)"
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth="1.5"
                />

                {/* Crossed Iridescent Liquid Wave */}
                <ellipse
                  cx="160"
                  cy="160"
                  rx="130"
                  ry="54"
                  transform="rotate(-28 160 160)"
                  fill="url(#glassRibbon2)"
                  stroke="rgba(255,255,255,0.5)"
                  strokeWidth="1.5"
                />

                {/* Central Specular Glass Sphere */}
                <circle
                  cx="160"
                  cy="160"
                  r="54"
                  fill="url(#glassCore)"
                  stroke="rgba(255,255,255,0.6)"
                  strokeWidth="1.5"
                />
                {/* Crisp Specular Highlight */}
                <ellipse
                  cx="142"
                  cy="138"
                  rx="18"
                  ry="10"
                  transform="rotate(-25 142 138)"
                  fill="rgba(255,255,255,0.68)"
                />
              </svg>
            </div>
          </div>

          <p className="relative z-30 mt-5 max-w-xl text-sm leading-relaxed text-[#C4B5FD] sm:text-base">
            Unified academic intelligence, multi-campus command, and evidence-based AI skill discovery — crafted inside one iridescent glass workspace.
          </p>
        </div>

        {/* Bottom Bar: Tagline Bottom-Left + Explore Modes ▶ CTA Bottom-Right */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs font-medium tracking-wide text-[#C4B5FD] sm:text-sm">
            Next-generation academic intelligence &amp; campus command
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onExploreModes('ceo')}
              className="dark-capsule-btn rounded-full px-4 py-2.5 text-xs font-semibold text-[#E9D5FF] transition"
            >
              CEO Command
            </button>
            <button
              type="button"
              onClick={() => onExploreModes('student')}
              className="pearl-pill-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold tracking-wide transition hover:-translate-y-0.5 sm:text-sm"
            >
              Explore Modes
              <Play className="h-3.5 w-3.5 fill-current" />
            </button>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold tracking-[0.2em] text-amber-400 uppercase">
              Platform Intelligence
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
              Designed for Institutions &amp; Learners
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#C4B5FD]">
            Seamlessly switch between executive campus command and personalized student skill mastery without leaving your flow.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: Crown,
              title: 'Executive Campus Command',
              desc: 'Track active institutions, INR fee ledgers, daily student velocity, and onboarding approvals in real time.',
              glow: 'from-violet-500/30 to-amber-500/20',
            },
            {
              icon: BrainCircuit,
              title: 'Category-Based AI Evaluation',
              desc: 'Submit technical code, creative designs, or business strategies to receive Gemini-evaluated rubric scores & evidence.',
              glow: 'from-indigo-500/30 to-pink-500/20',
            },
            {
              icon: Globe2,
              title: 'Multilingual AI Study Copilot',
              desc: 'Learn in English, বাংলা (Bengali), and हिन्दी (Hindi) via text or voice with interactive lecture summaries & quizzes.',
              glow: 'from-fuchsia-500/30 to-cyan-500/20',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <GlassCard key={feat.title} hover className="p-7">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${feat.glow} border border-white/15 text-white`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-white">
                  {feat.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#C4B5FD]">
                  {feat.desc}
                </p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* MODES SHOWCASE SECTION */}
      <section id="modes" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <GlassCard hover className="p-8">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
                <Crown className="h-3.5 w-3.5" />
                CEO Mode
              </span>
              <span className="text-xs font-semibold text-[#C4B5FD]">
                Violet &amp; Amber Gold
              </span>
            </div>
            <h3 className="mt-4 font-display text-2xl font-bold text-white">
              Executive &amp; Institution Command
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#C4B5FD]">
              Monitor multi-campus enrollment &amp; ₹ INR fee collections, approve institution onboarding, export ledgers, and discover verified student talent by skill category.
            </p>
            <button
              type="button"
              onClick={() => onExploreModes('ceo')}
              className="pearl-pill-btn mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
            >
              Launch CEO Mode
              <ArrowRight className="h-4 w-4" />
            </button>
          </GlassCard>

          <GlassCard hover className="p-8">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200">
                <GraduationCap className="h-3.5 w-3.5" />
                Student Mode
              </span>
              <span className="text-xs font-semibold text-[#C4B5FD]">
                Indigo-Cyan &amp; Rose
              </span>
            </div>
            <h3 className="mt-4 font-display text-2xl font-bold text-white">
              Learner &amp; Campus Experience
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#C4B5FD]">
              Manage your live class timetable, syllabus progress, AI Study Copilot, practical challenges across 3 skill pillars, and evidence-backed Skill Identity.
            </p>
            <button
              type="button"
              onClick={() => onExploreModes('student')}
              className="pearl-pill-btn mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
            >
              Launch Student Mode
              <ArrowRight className="h-4 w-4" />
            </button>
          </GlassCard>
        </div>
      </section>

      {/* CONTACT / FOOTER SECTION */}
      <footer id="contact" className="mt-auto border-t border-white/10 bg-[#12081B]/60 py-10 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-8 sm:text-left">
          <div>
            <p className="font-display text-base font-extrabold tracking-[0.15em] text-white">
              EDUNEXUS
            </p>
            <p className="mt-1 text-xs text-[#C4B5FD]">
              Next-generation academic intelligence &amp; campus command • Learn Beyond Marks.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#C4B5FD]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              LocalStorage Persistent
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-4 w-4 text-pink-400" />
              hello@edunexus.ai
            </span>
          </div>
        </div>
      </footer>

      {/* Frosted Sign Up / Sign In Quick Entry Modal */}
      {authModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090310]/75 p-4 backdrop-blur-md">
          <GlassCard className="w-full max-w-md p-7">
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-amber-300 uppercase">
                  <Layers className="h-3.5 w-3.5" />
                  {authModal === 'signup' ? 'Instant Workspace Access' : 'Welcome Back'}
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold text-white">
                  {authModal === 'signup' ? 'Join EduNexus' : 'Enter EduNexus'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAuthModal(null)}
                className="dark-capsule-btn rounded-xl p-1.5 text-[#C4B5FD] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-sm text-[#C4B5FD]">
              Choose which workspace role you want to enter right now. You can toggle live between CEO Mode and Student Mode anytime inside.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedQuickRole('student')}
                className={`rounded-2xl border p-4 text-left transition ${
                  selectedQuickRole === 'student'
                    ? 'border-indigo-300 bg-white/15'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
              >
                <GraduationCap className="h-5 w-5 text-indigo-300" />
                <p className="mt-2 font-display text-sm font-bold text-white">Student Mode</p>
                <p className="mt-0.5 text-[11px] text-[#C4B5FD]">Timetable, AI Copilot &amp; Skills</p>
              </button>

              <button
                type="button"
                onClick={() => setSelectedQuickRole('ceo')}
                className={`rounded-2xl border p-4 text-left transition ${
                  selectedQuickRole === 'ceo'
                    ? 'border-amber-300 bg-white/15'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
              >
                <Crown className="h-5 w-5 text-amber-400" />
                <p className="mt-2 font-display text-sm font-bold text-white">CEO Mode</p>
                <p className="mt-0.5 text-[11px] text-[#C4B5FD]">Campus Command &amp; Talent</p>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setAuthModal(null);
                onExploreModes(selectedQuickRole);
              }}
              className="pearl-pill-btn mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold"
            >
              <Award className="h-4 w-4" />
              Continue to {selectedQuickRole === 'ceo' ? 'CEO Mode' : 'Student Mode'}
            </button>
          </GlassCard>
        </div>
      )}
    </div>
  );
};
