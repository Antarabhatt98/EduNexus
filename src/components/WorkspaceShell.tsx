import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  ChevronRight,
  Compass,
  FileText,
  Home,
  LayoutDashboard,
  MessageSquare,
  Search,
  Settings,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { CHALLENGES } from '../data/challenges';
import { CeoWorkspaceSection } from './CeoDashboard';
import { GlassCard } from './GlassCard';
import { ModeSwitcher, WorkspaceRole } from './ModeSwitcher';
import { StudentWorkspaceSection } from './StudentDashboard';

interface WorkspaceShellProps {
  role: WorkspaceRole;
  onRoleChange: (nextRole: WorkspaceRole) => void;
  ceoSection: CeoWorkspaceSection;
  onCeoSectionChange: (sec: CeoWorkspaceSection) => void;
  studentSection: StudentWorkspaceSection;
  onStudentSectionChange: (sec: StudentWorkspaceSection) => void;
  onBackToHome: () => void;
  children: React.ReactNode;
}

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  role,
  onRoleChange,
  ceoSection,
  onCeoSectionChange,
  studentSection,
  onStudentSectionChange,
  onBackToHome,
  children,
}) => {
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const ceoRail: Array<{
    id: CeoWorkspaceSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'command', label: 'Executive Command', icon: LayoutDashboard },
    { id: 'discover', label: 'Discover Talent', icon: Search },
    { id: 'analytics', label: 'Skill Analytics', icon: BarChart3 },
    { id: 'profiles', label: 'Student Profiles', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const studentRail: Array<{
    id: StudentWorkspaceSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'campus-overview', label: 'Campus Overview', icon: LayoutDashboard },
    { id: 'challenges', label: 'Skill Challenges', icon: Compass },
    { id: 'skill-profile', label: 'Skill Identity', icon: Award },
    { id: 'tutor', label: 'AI Tutor', icon: MessageSquare },
    { id: 'submissions', label: 'Submissions', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const activeSectionLabel =
    role === 'ceo'
      ? ceoRail.find((r) => r.id === ceoSection)?.label || 'Executive Command'
      : studentRail.find((r) => r.id === studentSection)?.label || 'Campus Overview';

  const quickSearchItems = useMemo(() => {
    const base = [
      {
        title: 'Switch to CEO Mode',
        subtitle: 'Executive & Institution Command',
        action: () => {
          onRoleChange('ceo');
          onCeoSectionChange('command');
        },
      },
      {
        title: 'Switch to Student Mode',
        subtitle: 'Campus Timetable, AI Copilot & Skills',
        action: () => {
          onRoleChange('student');
          onStudentSectionChange('campus-overview');
        },
      },
      ...ceoRail.map((item) => ({
        title: `CEO: ${item.label}`,
        subtitle: 'Executive Workspace View',
        action: () => {
          onRoleChange('ceo');
          onCeoSectionChange(item.id);
        },
      })),
      ...studentRail.map((item) => ({
        title: `Student: ${item.label}`,
        subtitle: 'Learner Workspace View',
        action: () => {
          onRoleChange('student');
          onStudentSectionChange(item.id);
        },
      })),
      ...CHALLENGES.map((c) => ({
        title: `Challenge: ${c.title}`,
        subtitle: `${c.subSkill} (${c.difficulty})`,
        action: () => {
          onRoleChange('student');
          onStudentSectionChange('challenges');
        },
      })),
    ];
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return base.slice(0, 8);
    return base.filter(
      (i) =>
        i.title.toLowerCase().includes(q) || i.subtitle.toLowerCase().includes(q)
    );
  }, [cmdQuery]);

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      {/* Top Persistent Glass Header */}
      <header className="sticky top-0 z-40 border-b border-white/12 bg-[#12081B]/65 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Left: Brand Mark + Breadcrumb Path */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToHome}
              title="Back to Home"
              className="inline-flex items-center gap-2.5 rounded-full py-1 pr-2 text-left transition hover:opacity-85"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 text-[#12081B] shadow-md">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="font-display text-sm font-extrabold tracking-[0.18em] text-white">
                EDUNEXUS
              </span>
            </button>

            <div className="hidden items-center gap-1.5 text-xs text-[#C4B5FD] md:flex">
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <span className="font-semibold text-white">
                {role === 'ceo' ? 'CEO Mode' : 'Student Mode'}
              </span>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <span className="text-[#E9D5FF]">{activeSectionLabel}</span>
            </div>
          </div>

          {/* Center: Global Search Bar (Cmd+K style) */}
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="dark-capsule-btn hidden w-64 items-center justify-between rounded-full px-3.5 py-1.5 text-xs text-[#C4B5FD] transition lg:inline-flex xl:w-80"
          >
            <span className="inline-flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-[#E9D5FF]" />
              Search campuses, skills, or modes...
            </span>
            <kbd className="rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              ⌘K
            </kbd>
          </button>

          {/* Right: Live Mode Switcher + Back to Home */}
          <div className="flex flex-wrap items-center gap-2.5">
            <ModeSwitcher role={role} onChange={onRoleChange} size="sm" />

            <button
              type="button"
              onClick={onBackToHome}
              className="dark-capsule-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
            >
              <Home className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back to Home</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Area with Floating Left Glass Icon Rail */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6 px-4 py-6 pb-24 sm:px-6 lg:pb-10">
        {/* Floating Left Glass Icon Rail (Desktop) */}
        <aside className="hidden shrink-0 lg:block">
          <div className="glass-surface sticky top-24 flex flex-col items-center gap-2 p-2.5">
            {(role === 'ceo' ? ceoRail : studentRail).map((item) => {
              const Icon = item.icon;
              const isActive =
                role === 'ceo' ? ceoSection === item.id : studentSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  onClick={() =>
                    role === 'ceo'
                      ? onCeoSectionChange(item.id as CeoWorkspaceSection)
                      : onStudentSectionChange(item.id as StudentWorkspaceSection)
                  }
                  className={`group relative flex h-11 w-11 items-center justify-center rounded-2xl transition-all duration-200 ${
                    isActive
                      ? 'pearl-pill-btn scale-105'
                      : 'text-[#C4B5FD] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="pointer-events-none absolute left-14 z-50 whitespace-nowrap rounded-xl border border-white/15 bg-[#12081B]/95 px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-xl transition group-hover:opacity-100">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Role Dashboard Content */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      {/* Floating Bottom Glass Icon Dock (Mobile / Tablet) */}
      <nav className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-full border border-white/15 bg-[#12081B]/80 p-1.5 backdrop-blur-2xl lg:hidden">
        {(role === 'ceo' ? ceoRail : studentRail).slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive =
            role === 'ceo' ? ceoSection === item.id : studentSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                role === 'ceo'
                  ? onCeoSectionChange(item.id as CeoWorkspaceSection)
                  : onStudentSectionChange(item.id as StudentWorkspaceSection)
              }
              className={`flex flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] font-semibold transition ${
                isActive ? 'pearl-pill-btn' : 'text-[#C4B5FD]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>

      {/* Cmd+K Global Search Modal */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#090310]/75 p-4 pt-20 backdrop-blur-md"
          onClick={() => setCmdOpen(false)}
        >
          <GlassCard
            className="w-full max-w-lg p-4"
            onClick={undefined}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="space-y-3"
            >
              <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
                <Search className="h-4 w-4 text-[#C4B5FD]" />
                <input
                  autoFocus
                  type="text"
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder="Jump to mode, section, or practical challenge..."
                  className="flex-1 bg-transparent text-sm text-white placeholder-[#C4B5FD]/60 outline-none"
                />
                <button type="button" onClick={() => setCmdOpen(false)}>
                  <X className="h-4 w-4 text-[#C4B5FD]" />
                </button>
              </div>
              <div className="max-h-72 space-y-1 overflow-y-auto">
                {quickSearchItems.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      item.action();
                      setCmdOpen(false);
                      setCmdQuery('');
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-white/10"
                  >
                    <div>
                      <p className="text-xs font-semibold text-white">{item.title}</p>
                      <p className="text-[11px] text-[#C4B5FD]">{item.subtitle}</p>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-[#C4B5FD]" />
                  </button>
                ))}
              </div>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};
