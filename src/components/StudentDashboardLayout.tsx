import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BrainCircuit,
  Briefcase,
  Compass,
  Cpu,
  Edit3,
  FileText,
  Home,
  LayoutDashboard,
  Menu,
  MessageSquare,
  RotateCcw,
  Settings,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  CHALLENGES,
  SKILL_CATEGORIES,
  getCategoryMeta,
  getChallengeById,
  getChallengeCategory,
} from '../data/challenges';
import {
  AggregatedSkillProfile,
  ApiHealthStatus,
  AppSettings,
  EvaluationResult,
  SkillCategoryId,
  StudentProfile,
  StudentTab,
  Submission,
  TutorLanguage,
  TutorMessage,
} from '../types/edunexus';
import { ChallengeWorkspace } from './ChallengeWorkspace';
import { EduNexusTutor } from './EduNexusTutor';
import { EvaluationReport } from './EvaluationReport';
import { SkillRadarChart } from './SkillRadarChart';
import { StudentProfileFormModal } from './StudentProfileFormModal';
import { StudentSkillProfile } from './StudentSkillProfile';

interface StudentDashboardLayoutProps {
  students: StudentProfile[];
  activeStudent: StudentProfile | null;
  skillProfile: AggregatedSkillProfile | null;
  submissions: Submission[];
  evaluations: EvaluationResult[];
  tutorMessages: TutorMessage[];
  settings: AppSettings;
  apiHealth: ApiHealthStatus;
  activeTab: StudentTab;
  onTabChange: (tab: StudentTab) => void;
  onSelectStudent: (id: string) => void;
  onCreateStudent: (data: {
    name: string;
    educationLevel: string;
    institution: string;
    interests: string[];
    bio: string;
  }) => void;
  onUpdateStudent: (
    id: string,
    data: {
      name: string;
      educationLevel: string;
      institution: string;
      interests: string[];
      bio: string;
    }
  ) => void;
  onSaveDraft: (submission: Submission) => void;
  onCompleteEvaluation: (submission: Submission, evaluation: EvaluationResult) => void;
  onAddTutorMessages: (msgs: TutorMessage[]) => void;
  onClearTutorHistory: () => void;
  onUpdateSettings: (next: AppSettings) => void;
  onLoadDemoCohort: () => void;
  onResetAllData: () => void;
  onSwitchToCeo: () => void;
  onGoHome: () => void;
}

const CATEGORY_ICONS: Record<SkillCategoryId, React.ComponentType<{ className?: string }>> = {
  technical: Cpu,
  'creative-analytical': BrainCircuit,
  'business-leadership': Briefcase,
};

export const StudentDashboardLayout: React.FC<StudentDashboardLayoutProps> = ({
  students,
  activeStudent,
  skillProfile,
  submissions,
  evaluations,
  tutorMessages,
  settings,
  apiHealth,
  activeTab,
  onTabChange,
  onSelectStudent,
  onCreateStudent,
  onUpdateStudent,
  onSaveDraft,
  onCompleteEvaluation,
  onAddTutorMessages,
  onClearTutorHistory,
  onUpdateSettings,
  onLoadDemoCohort,
  onResetAllData,
  onSwitchToCeo,
  onGoHome,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<SkillCategoryId | 'all'>('all');
  const [tutorChallengeId, setTutorChallengeId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [inspectedEvalId, setInspectedEvalId] = useState<string | null>(null);

  const navItems: Array<{ id: StudentTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'challenges', label: 'Discover Challenges', icon: Compass },
    { id: 'skill-profile', label: 'My Skill Profile', icon: Award },
    { id: 'tutor', label: 'AI Learning Tutor', icon: MessageSquare },
    { id: 'submissions', label: 'My Submissions', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const openChallenge = (challengeId: string) => {
    setSelectedChallengeId(challengeId);
    onTabChange('challenges');
  };

  const exploreCategory = (catId: SkillCategoryId) => {
    setSelectedCategory(catId);
    setSelectedChallengeId(null);
    onTabChange('challenges');
  };

  const askTutorAboutChallenge = (challengeId: string) => {
    setTutorChallengeId(challengeId);
    onTabChange('tutor');
  };

  // If no active student profile exists yet, invite student to create one immediately
  if (!activeStudent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 px-4 py-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between pb-6">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Home className="h-4 w-4" />
            Back to Home
          </button>
          <button
            onClick={onSwitchToCeo}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Briefcase className="h-4 w-4 text-blue-600" />
            Switch to CEO Mode
          </button>
        </div>

        <div className="mx-auto max-w-xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800">
            <Sparkles className="h-3.5 w-3.5" />
            Student Mode Onboarding
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900">
            Let&apos;s Build Your Skill Portfolio
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Create your student profile in seconds to start solving challenges and receiving AI-powered feedback.
          </p>
        </div>

        <StudentProfileFormModal
          isModal={false}
          onSave={(data) => onCreateStudent(data)}
        />
      </div>
    );
  }

  const studentSubs = submissions.filter((s) => s.studentId === activeStudent.id);
  const studentEvals = evaluations
    .filter((e) => e.studentId === activeStudent.id)
    .sort((a, b) => new Date(b.evaluatedAt).getTime() - new Date(a.evaluatedAt).getTime());

  const completedChallengeIds = new Set(studentEvals.map((e) => e.challengeId));
  const progressPct = Math.round((completedChallengeIds.size / CHALLENGES.length) * 100);
  const recommendedChallenge =
    CHALLENGES.find((c) => !completedChallengeIds.has(c.id)) || CHALLENGES[0];

  const inspectedEval = studentEvals.find((e) => e.id === inspectedEvalId) || null;
  const inspectedSub = inspectedEval
    ? studentSubs.find((s) => s.id === inspectedEval.submissionId)
    : null;

  const latestCompletedCategory = studentEvals[0]
    ? getCategoryMeta(
        studentEvals[0].skillCategory || getChallengeCategory(studentEvals[0].challengeId)
      )
    : null;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar (Desktop) */}
      <aside className="hidden w-68 shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white lg:flex">
        <div>
          <button
            type="button"
            onClick={onGoHome}
            title="Back to Home"
            className="flex w-full items-center gap-3 border-b border-slate-100 px-6 py-5 text-left transition hover:bg-slate-50/80"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-indigo-700 to-violet-600 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-lg font-extrabold text-slate-900">
                EduNexus
              </span>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-600">
                Student Workspace
              </p>
            </div>
          </button>

          <nav className="space-y-1 p-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    if (item.id !== 'challenges') setSelectedChallengeId(null);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-slate-100 p-4">
          <button
            onClick={onSwitchToCeo}
            className="flex w-full items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-xs font-semibold text-blue-900 transition hover:bg-blue-100"
          >
            <span className="inline-flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-blue-600" />
              Open CEO Mode
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <Home className="h-3.5 w-3.5" />
            Back to Home
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex w-72 flex-col justify-between bg-white p-4 shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-4">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onGoHome();
                  }}
                  className="flex items-center gap-2 text-left font-display text-lg font-bold text-slate-900"
                >
                  <Sparkles className="h-5 w-5 text-violet-600" />
                  EduNexus
                </button>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-1 text-slate-500"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onTabChange(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                        activeTab === item.id
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="space-y-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={onSwitchToCeo}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white"
              >
                <Briefcase className="h-4 w-4" />
                Switch to CEO Mode
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onGoHome();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700"
              >
                <Home className="h-4 w-4" />
                Back to Home
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-x-hidden">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-base font-bold text-slate-900 sm:text-lg">
                {navItems.find((i) => i.id === activeTab)?.label}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold sm:inline-flex ${
                !settings.preferDemoMode && apiHealth.aiConfigured
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  !settings.preferDemoMode && apiHealth.aiConfigured
                    ? 'bg-emerald-500'
                    : 'bg-amber-500'
                }`}
              />
              {!settings.preferDemoMode && apiHealth.aiConfigured
                ? 'Live Gemini AI'
                : 'Demo AI Mode'}
            </span>

            {students.length > 1 && (
              <select
                value={activeStudent.id}
                onChange={(e) => onSelectStudent(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <UserPlus className="h-3.5 w-3.5" />
              New Profile
            </button>

            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Home className="h-3.5 w-3.5" />
              Back to Home
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-8">
          {/* TAB: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* Welcome & Profile Banner */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 p-6 text-white shadow-lg lg:col-span-8 sm:p-8">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-200">
                        Welcome back to EduNexus
                      </span>
                      <button
                        onClick={() => setShowEditModal(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1 text-xs font-semibold text-white hover:bg-white/20"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit Profile
                      </button>
                    </div>
                    <h2 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">
                      Hello, {activeStudent.name}!
                    </h2>
                    <p className="mt-1 text-sm text-indigo-200">
                      {activeStudent.educationLevel} • {activeStudent.institution}
                    </p>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
                      {activeStudent.bio}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {activeStudent.interests.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-white"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      onClick={() => openChallenge(recommendedChallenge.id)}
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-blue-50"
                    >
                      Start Recommended Challenge
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onTabChange('tutor')}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                    >
                      <MessageSquare className="h-4 w-4" />
                      Open AI Tutor
                    </button>
                  </div>
                </div>

                {/* Progress Card */}
                <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Challenge Progress
                    </p>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="font-display text-4xl font-extrabold text-slate-900">
                        {completedChallengeIds.size}
                      </span>
                      <span className="text-sm font-medium text-slate-500">
                        / {CHALLENGES.length} completed
                      </span>
                    </div>
                    <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-500"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Across Technical, Creative &amp; Analytical, and Business &amp; Leadership
                    </p>
                  </div>

                  <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-xs font-semibold text-slate-600">Overall Skill Score</p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-indigo-700">
                      {skillProfile ? `${skillProfile.overallScore} / 100` : 'Pending 1st Solution'}
                    </p>
                    <button
                      onClick={() => onTabChange('skill-profile')}
                      className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Inspect Skill Profile →
                    </button>
                  </div>
                </div>
              </div>

              {/* EXPLORE SKILL CATEGORIES SECTION */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      Three Skill Pillars
                    </span>
                    <h3 className="font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
                      Explore Skill Categories
                    </h3>
                    <p className="text-sm text-slate-600">
                      Choose a category to solve domain-specific challenges evaluated with tailored rubrics.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setSelectedChallengeId(null);
                      onTabChange('challenges');
                    }}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    View all {CHALLENGES.length} challenges →
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {SKILL_CATEGORIES.map((cat) => {
                    const Icon = CATEGORY_ICONS[cat.id];
                    const availableChallenges = CHALLENGES.filter(
                      (c) => c.skillCategory === cat.id
                    );
                    const catSummary = skillProfile?.categorySummaries[cat.id];

                    return (
                      <div
                        key={cat.id}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div
                              className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${cat.gradientClass} text-white shadow-xs`}
                            >
                              <Icon className="h-6 w-6" />
                            </div>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                              {availableChallenges.length} Challenges
                            </span>
                          </div>

                          <h4 className="mt-4 font-display text-lg font-bold text-slate-900">
                            {cat.name}
                          </h4>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                            {cat.description}
                          </p>

                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {cat.subSkills.map((sub) => (
                              <span
                                key={sub}
                                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                              >
                                {sub}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-6 border-t border-slate-100 pt-4">
                          <div className="mb-3 flex items-center justify-between text-xs">
                            <span className="text-slate-500">Your Category Progress</span>
                            <span className="font-semibold text-slate-800">
                              {catSummary
                                ? `${catSummary.completedChallengesCount}/${availableChallenges.length} • Avg ${catSummary.overallScore}/100`
                                : `0/${availableChallenges.length} completed`}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => exploreCategory(cat.id)}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-950"
                          >
                            Explore Challenges
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Skill Overview + AI Assistant + Recommended Challenge */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        Skill Overview
                      </h3>
                      <p className="text-xs text-slate-500">
                        {latestCompletedCategory
                          ? `Latest evaluated rubric: ${latestCompletedCategory.name}`
                          : 'Indicative profile across evaluated challenges'}
                      </p>
                    </div>
                    <button
                      onClick={() => onTabChange('skill-profile')}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Full Identity
                    </button>
                  </div>
                  {skillProfile && latestCompletedCategory ? (
                    <SkillRadarChart
                      scores={
                        skillProfile.categorySummaries[latestCompletedCategory.id]
                          ?.averageScores || skillProfile.averageScores
                      }
                      dimensions={latestCompletedCategory.dimensions}
                      height={270}
                    />
                  ) : (
                    <div className="flex h-64 flex-col items-center justify-center text-center">
                      <Award className="h-10 w-10 text-slate-300" />
                      <p className="mt-3 text-sm font-medium text-slate-700">
                        No challenge evaluations yet
                      </p>
                      <p className="mt-1 max-w-xs text-xs text-slate-500">
                        Pick any category above and submit a solution to unlock your Skill Radar.
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-6 lg:col-span-6">
                  {/* Recommended Challenge */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                        Recommended Challenge
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {getCategoryMeta(recommendedChallenge.skillCategory).name}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                      {recommendedChallenge.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600">
                      {recommendedChallenge.description}
                    </p>
                    <button
                      onClick={() => openChallenge(recommendedChallenge.id)}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-950"
                    >
                      Open Challenge
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* AI Learning Assistant Card */}
                  <div className="rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-50/80 to-blue-50/70 p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        EduNexus AI Tutor
                      </h3>
                      <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-violet-700 shadow-2xs">
                        English • বাংলা • हिन्दी
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-700">
                      Understand anything in your language using text or voice, and get step-by-step guidance on challenges.
                    </p>
                    <button
                      onClick={() => onTabChange('tutor')}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-800"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Launch AI Tutor
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: CHALLENGES */}
          {activeTab === 'challenges' && (
            <ChallengeWorkspace
              student={activeStudent}
              submissions={submissions}
              evaluations={evaluations}
              selectedChallengeId={selectedChallengeId}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onSelectChallenge={setSelectedChallengeId}
              onSaveDraft={onSaveDraft}
              onCompleteEvaluation={onCompleteEvaluation}
              onAskTutorAboutChallenge={askTutorAboutChallenge}
              onViewSkillProfile={() => onTabChange('skill-profile')}
              preferDemoMode={settings.preferDemoMode}
              apiHealth={apiHealth}
            />
          )}

          {/* TAB: MY SKILL PROFILE */}
          {activeTab === 'skill-profile' && (
            <StudentSkillProfile
              student={activeStudent}
              skillProfile={skillProfile}
              submissions={submissions}
              evaluations={evaluations}
              onGoToChallenges={(catId) => {
                setSelectedCategory(catId || 'all');
                setSelectedChallengeId(null);
                onTabChange('challenges');
              }}
            />
          )}

          {/* TAB: AI TUTOR */}
          {activeTab === 'tutor' && (
            <EduNexusTutor
              student={activeStudent}
              messages={tutorMessages}
              onAddMessages={onAddTutorMessages}
              onClearHistory={onClearTutorHistory}
              initialChallengeId={tutorChallengeId}
              defaultLanguage={settings.tutorDefaultLanguage}
              preferDemoMode={settings.preferDemoMode}
              apiHealth={apiHealth}
            />
          )}

          {/* TAB: MY SUBMISSIONS */}
          {activeTab === 'submissions' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  My Submissions
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Review saved drafts, completed solutions, and category-specific AI evaluation evidence.
                </p>
              </div>

              {inspectedEval && inspectedSub ? (
                <div className="space-y-4">
                  <button
                    onClick={() => setInspectedEvalId(null)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    ← Back to All Submissions
                  </button>
                  <EvaluationReport
                    evaluation={inspectedEval}
                    originalSubmissionText={inspectedSub.answerText}
                    onStartNextChallenge={openChallenge}
                    onViewSkillProfile={() => onTabChange('skill-profile')}
                  />
                </div>
              ) : studentSubs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                  <FileText className="mx-auto h-10 w-10 text-slate-300" />
                  <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                    No Submissions Yet
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Open a practical challenge to save a draft or submit for AI evaluation.
                  </p>
                  <button
                    onClick={() => onTabChange('challenges')}
                    className="mt-4 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    Browse Challenges
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {studentSubs.map((sub) => {
                    const ch = getChallengeById(sub.challengeId);
                    const catMeta = getCategoryMeta(
                      ch?.skillCategory || getChallengeCategory(sub.challengeId)
                    );
                    const ev = studentEvals.find((e) => e.submissionId === sub.id);
                    return (
                      <div
                        key={sub.id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${catMeta.badgeClass}`}>
                              {catMeta.shortName}
                            </span>
                            <h3 className="font-display text-base font-bold text-slate-900">
                              {ch?.title || sub.challengeId}
                            </h3>
                            <span
                              className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                                sub.status === 'evaluated'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {sub.status === 'evaluated' ? 'Evaluated' : 'Draft'}
                            </span>
                            {ev?.isDemoMode && (
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                                DEMO MODE
                              </span>
                            )}
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                            {sub.answerText}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-400">
                            Updated {new Date(sub.updatedAt).toLocaleString()}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5">
                          <button
                            onClick={() => openChallenge(sub.challengeId)}
                            className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            {sub.status === 'draft' ? 'Continue Draft' : 'Edit / Resubmit'}
                          </button>
                          {ev && (
                            <button
                              onClick={() => setInspectedEvalId(ev.id)}
                              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-950"
                            >
                              View Report ({ev.overallScore}/100)
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-3xl space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">Settings</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Manage your student profile, AI tutor language, AI engine mode, and local storage data.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Student Profile
                    </h3>
                    <p className="text-xs text-slate-500">
                      {activeStudent.name} • {activeStudent.educationLevel}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowEditModal(true)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Edit Profile
                  </button>
                </div>
              </div>

              <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <h3 className="font-display text-base font-bold text-slate-900">
                  AI &amp; Tutor Preferences
                </h3>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Server Gemini API Status
                    </p>
                    <p className="text-xs text-slate-500">
                      {apiHealth.aiConfigured
                        ? `Connected securely on server using ${apiHealth.model}`
                        : 'No GEMINI_API_KEY detected in server environment — running in transparent DEMO MODE.'}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      apiHealth.aiConfigured
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {apiHealth.aiConfigured ? 'Configured' : 'Demo Mode'}
                  </span>
                </div>

                <label className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Force Demo Mode
                    </p>
                    <p className="text-xs text-slate-500">
                      Use deterministic sample AI responses even if a live API key is configured.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.preferDemoMode}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        preferDemoMode: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-indigo-600"
                  />
                </label>

                <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Default AI Tutor Language
                    </p>
                    <p className="text-xs text-slate-500">
                      You can still switch languages anytime inside the chat.
                    </p>
                  </div>
                  <select
                    value={settings.tutorDefaultLanguage}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        tutorDefaultLanguage: e.target.value as TutorLanguage,
                      })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800"
                  >
                    <option value="en">English</option>
                    <option value="bn">বাংলা (Bengali)</option>
                    <option value="hi">हिन्दी (Hindi)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Demo Cohort &amp; LocalStorage Reset
                </h3>
                <p className="text-xs text-slate-500">
                  Load clearly labelled DEMO DATA sample student profiles across all three categories for CEO Mode testing, or reset all locally stored data.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    onClick={onLoadDemoCohort}
                    className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                  >
                    <Users className="h-4 w-4" />
                    Load Sample Demo Profiles (DEMO DATA)
                  </button>
                  <button
                    onClick={onResetAllData}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset All Local Data
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {showCreateModal && (
        <StudentProfileFormModal
          onSave={(data) => {
            onCreateStudent(data);
            setShowCreateModal(false);
          }}
          onClose={() => setShowCreateModal(false)}
        />
      )}

      {showEditModal && (
        <StudentProfileFormModal
          initialProfile={activeStudent}
          onSave={(data) => {
            onUpdateStudent(activeStudent.id, data);
            setShowEditModal(false);
          }}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </div>
  );
};
