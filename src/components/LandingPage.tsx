import React from 'react';
import {
  ArrowRight,
  Award,
  BrainCircuit,
  Briefcase,
  CheckCircle2,
  Compass,
  Globe2,
  Layers,
  MessageSquare,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { ApiHealthStatus } from '../types/edunexus';

interface LandingPageProps {
  onStartStudent: () => void;
  onExploreCeo: () => void;
  apiHealth: ApiHealthStatus;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartStudent,
  onExploreCeo,
  apiHealth,
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-indigo-50/30 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-indigo-700 to-violet-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                EduNexus
              </span>
              <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
                Learn Beyond Marks. Prove Beyond Degrees.
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#why-edunexus" className="transition hover:text-slate-900">
              Why EduNexus
            </a>
            <a href="#how-it-works" className="transition hover:text-slate-900">
              How It Works
            </a>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                apiHealth.aiConfigured
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  apiHealth.aiConfigured ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {apiHealth.aiConfigured ? 'Live Gemini AI Ready' : 'Demo AI Mode Active'}
            </span>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onExploreCeo}
              className="hidden rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 sm:inline-flex sm:text-sm"
            >
              Explore as CEO
            </button>
            <button
              onClick={onStartStudent}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-950 sm:text-sm"
            >
              Start as Student
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-16 lg:pt-20 lg:pb-28">
        {/* Subtle decorative mesh */}
        <div className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-blue-100/70 via-violet-100/60 to-indigo-50/40 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Copy */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-violet-600" />
              Learn Beyond Marks. Prove Beyond Degrees.
            </div>

            <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
              Your Marks Don&apos;t Define Your{' '}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
                Potential.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Discover your real-world abilities, prove your skills through practical challenges, and unlock opportunities beyond traditional education.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                onClick={onStartStudent}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-700 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-900/15 transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                Start as Student
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                onClick={onExploreCeo}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/40"
              >
                <Briefcase className="h-4 w-4 text-blue-600" />
                Explore as CEO
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-slate-200/80 pt-6 text-xs font-medium text-slate-500 sm:text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Evidence-Based Skill Profiles
              </div>
              <div className="flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-violet-600" />
                English • বাংলা • हिन्दी AI Tutor
              </div>
            </div>
          </div>

          {/* Right Animated Illustration / Interactive Preview */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto max-w-lg">
              {/* Main Glass Card */}
              <div className="animate-float-slow rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-2xl shadow-indigo-900/10 backdrop-blur-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-white">
                      <BrainCircuit className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
                        Skill Identity Engine
                      </p>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        Practical Challenge Evaluation
                      </h3>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    Evidence Verified
                  </span>
                </div>

                {/* Simulated Visual Skill Bars + Radar SVG */}
                <div className="mt-5 grid grid-cols-12 items-center gap-4">
                  <div className="col-span-5 flex items-center justify-center">
                    <svg viewBox="0 0 160 160" className="h-36 w-36">
                      <polygon
                        points="80,15 142,60 118,132 42,132 18,60"
                        fill="none"
                        stroke="#E2E8F0"
                        strokeWidth="1.5"
                      />
                      <polygon
                        points="80,35 124,67 107,118 53,118 36,67"
                        fill="none"
                        stroke="#E2E8F0"
                        strokeWidth="1"
                      />
                      <polygon
                        points="80,22 136,63 114,125 46,118 29,63"
                        fill="url(#heroPoly)"
                        fillOpacity="0.35"
                        stroke="#4F46E5"
                        strokeWidth="2.5"
                      />
                      <circle cx="80" cy="22" r="3.5" fill="#7C3AED" />
                      <circle cx="136" cy="63" r="3.5" fill="#2563EB" />
                      <circle cx="114" cy="125" r="3.5" fill="#0EA5E9" />
                      <circle cx="46" cy="118" r="3.5" fill="#0F766E" />
                      <circle cx="29" cy="63" r="3.5" fill="#4F46E5" />
                      <defs>
                        <linearGradient id="heroPoly" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#7C3AED" />
                          <stop offset="100%" stopColor="#2563EB" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>

                  <div className="col-span-7 space-y-2.5">
                    {[
                      { name: 'Problem-Solving', pct: '88%', color: 'bg-blue-600' },
                      { name: 'Practical Feasibility', pct: '91%', color: 'bg-violet-600' },
                      { name: 'Critical Thinking', pct: '84%', color: 'bg-indigo-600' },
                      { name: 'Creativity', pct: '86%', color: 'bg-sky-500' },
                    ].map((bar) => (
                      <div key={bar.name}>
                        <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                          <span>{bar.name}</span>
                          <span className="text-slate-900">{bar.pct}</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${bar.color}`}
                            style={{ width: bar.pct }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Multilingual Tutor Strip */}
                <div className="mt-5 flex items-center justify-between rounded-2xl bg-slate-900 px-4 py-3 text-white">
                  <div className="flex items-center gap-2.5">
                    <MessageSquare className="h-4 w-4 text-sky-400" />
                    <span className="text-xs font-medium text-slate-200">
                      AI Tutor: <span className="font-semibold text-white">English • বাংলা • हिन्दी</span>
                    </span>
                  </div>
                  <span className="rounded-lg bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-violet-200">
                    Voice + Text
                  </span>
                </div>
              </div>

              {/* Floating Opportunity Pill */}
              <div className="mt-4 flex items-center justify-between rounded-2xl border border-blue-200/80 bg-white/95 px-4 py-3 shadow-lg sm:absolute sm:-bottom-5 sm:-left-6 sm:mt-0 sm:w-72">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                    <Briefcase className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">CEO Talent Discovery</p>
                    <p className="text-[11px] text-slate-500">
                      Filter by demonstrated evidence
                    </p>
                  </div>
                </div>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why EduNexus Section */}
      <section id="why-edunexus" className="border-t border-slate-200/70 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-violet-600">
              Why EduNexus?
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Beyond Rote Memorization
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Connecting practical thinking, multilingual AI mentorship, and verifiable evidence for educators and recruiters.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Compass,
                title: 'Discover Your Potential',
                desc: 'Solve real-world challenges and uncover abilities that traditional exams may overlook.',
                accent: 'from-blue-600 to-cyan-500',
              },
              {
                icon: MessageSquare,
                title: 'Learn With AI',
                desc: 'Get personalised educational support in Bengali, Hindi, and English.',
                accent: 'from-violet-600 to-indigo-600',
              },
              {
                icon: Award,
                title: 'Prove Your Skills',
                desc: 'Build an evidence-based skill profile that showcases what you can actually do.',
                accent: 'from-slate-800 to-blue-700',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="group rounded-2xl border border-slate-200/80 bg-slate-50/40 p-7 transition hover:-translate-y-1 hover:border-indigo-200 hover:bg-white hover:shadow-xl hover:shadow-indigo-900/5"
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.accent} text-white shadow-sm`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-slate-900">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="border-t border-slate-200/70 bg-gradient-to-b from-slate-50 to-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
              How It Works
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Five Steps From Thinking to Opportunity
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              {
                step: 'Step 1',
                title: 'Choose a practical challenge.',
                icon: Target,
              },
              {
                step: 'Step 2',
                title: 'Solve it using your own thinking.',
                icon: BrainCircuit,
              },
              {
                step: 'Step 3',
                title: 'Receive AI-powered feedback.',
                icon: Sparkles,
              },
              {
                step: 'Step 4',
                title: 'Build your skill profile.',
                icon: Layers,
              },
              {
                step: 'Step 5',
                title: 'Showcase your abilities to potential opportunities.',
                icon: Briefcase,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                        {item.step}
                      </span>
                      <Icon className="h-5 w-5 text-slate-400" />
                    </div>
                    <p className="mt-4 font-display text-sm font-bold leading-snug text-slate-900">
                      {item.title}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* CTA Banner */}
          <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-violet-900 p-8 text-white shadow-xl sm:flex-row sm:p-10">
            <div>
              <h3 className="font-display text-2xl font-bold">
                Ready to experience EduNexus?
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Try solving a real-world challenge as a student or inspect talent evidence as a CEO.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onStartStudent}
                className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-blue-50"
              >
                Start as Student
              </button>
              <button
                onClick={onExploreCeo}
                className="rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Explore as CEO
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div>
            <p className="font-display text-base font-bold text-slate-900">
              EduNexus
            </p>
            <p className="text-xs text-slate-500">
              Learn Beyond Marks. Prove Beyond Degrees. • AI-Powered Skill Discovery Platform
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
            <button onClick={onStartStudent} className="hover:text-slate-900">
              Student Mode
            </button>
            <span>•</span>
            <button onClick={onExploreCeo} className="hover:text-slate-900">
              CEO / Recruiter Mode
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
