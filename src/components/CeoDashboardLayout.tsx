import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BrainCircuit,
  Briefcase,
  CheckCircle2,
  Compass,
  Cpu,
  GitCompare,
  GraduationCap,
  Home,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CHALLENGES,
  EDUCATION_LEVELS,
  SKILL_CATEGORIES,
  getCategoryMeta,
  getChallengeById,
  getChallengeCategory,
} from '../data/challenges';
import {
  AggregatedSkillProfile,
  CeoTab,
  EvaluationResult,
  SkillCategoryId,
  StudentProfile,
  Submission,
} from '../types/edunexus';
import { computeSkillProfile } from '../utils/storage';
import { EvaluationReport } from './EvaluationReport';
import { SkillRadarChart } from './SkillRadarChart';

interface CeoDashboardLayoutProps {
  students: StudentProfile[];
  submissions: Submission[];
  evaluations: EvaluationResult[];
  activeTab: CeoTab;
  onTabChange: (tab: CeoTab) => void;
  onLoadDemoCohort: () => void;
  onClearDemoCohort: () => void;
  onResetAllData: () => void;
  onSwitchToStudent: () => void;
  onGoHome: () => void;
}

interface EnrichedStudent {
  student: StudentProfile;
  skillProfile: AggregatedSkillProfile | null;
  studentEvals: EvaluationResult[];
  studentSubs: Submission[];
}

const CATEGORY_ICONS: Record<SkillCategoryId, React.ComponentType<{ className?: string }>> = {
  technical: Cpu,
  'creative-analytical': BrainCircuit,
  'business-leadership': Briefcase,
};

export const CeoDashboardLayout: React.FC<CeoDashboardLayoutProps> = ({
  students,
  submissions,
  evaluations,
  activeTab,
  onTabChange,
  onLoadDemoCohort,
  onClearDemoCohort,
  onResetAllData,
  onSwitchToStudent,
  onGoHome,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [educationFilter, setEducationFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState<SkillCategoryId | 'all'>('all');
  const [minOverallFilter, setMinOverallFilter] = useState<number>(0);
  const [minDimFilters, setMinDimFilters] = useState<Record<string, number>>({});
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showComparePanel, setShowComparePanel] = useState(false);

  const navItems: Array<{
    id: CeoTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'discover', label: 'Discover Talent', icon: Search },
    { id: 'analytics', label: 'Skill Analytics', icon: BarChart3 },
    { id: 'profiles', label: 'Student Profiles', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const enrichedStudents: EnrichedStudent[] = useMemo(() => {
    return students.map((student) => ({
      student,
      skillProfile: computeSkillProfile(student.id, evaluations),
      studentEvals: evaluations
        .filter((e) => e.studentId === student.id)
        .sort((a, b) => new Date(b.evaluatedAt).getTime() - new Date(a.evaluatedAt).getTime()),
      studentSubs: submissions.filter((s) => s.studentId === student.id),
    }));
  }, [students, evaluations, submissions]);

  const evaluatedCount = evaluations.length;
  const hasDemoStudents = students.some((s) => s.isDemo);

  const categoryDistributionData = useMemo(() => {
    return SKILL_CATEGORIES.map((cat) => {
      const catEvals = evaluations.filter(
        (e) => (e.skillCategory || getChallengeCategory(e.challengeId)) === cat.id
      );
      const avg =
        catEvals.length > 0
          ? Math.round(catEvals.reduce((acc, ev) => acc + ev.overallScore, 0) / catEvals.length)
          : 0;
      return {
        category: cat.shortName,
        average: avg,
        evaluations: catEvals.length,
      };
    });
  }, [evaluations]);

  const challengeBreakdownData = useMemo(() => {
    return CHALLENGES.filter((c) =>
      evaluations.some((e) => e.challengeId === c.id)
    ).map((c) => ({
      name: c.title.split(' ').slice(0, 3).join(' '),
      submissions: evaluations.filter((e) => e.challengeId === c.id).length,
    }));
  }, [evaluations]);

  const activeCategoryMeta =
    categoryFilter === 'all' ? null : getCategoryMeta(categoryFilter);

  const handleCategoryFilterChange = (cat: SkillCategoryId | 'all') => {
    setCategoryFilter(cat);
    setMinDimFilters({});
  };

  const filteredTalent = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedStudents.filter(({ student, skillProfile, studentEvals }) => {
      if (educationFilter !== 'All' && student.educationLevel !== educationFilter) {
        return false;
      }

      if (categoryFilter !== 'all') {
        const catSummary = skillProfile?.categorySummaries[categoryFilter];
        if (!catSummary) return false;

        for (const [dimKey, minVal] of Object.entries(minDimFilters)) {
          if (minVal > 0 && (catSummary.averageScores[dimKey] ?? 0) < minVal) {
            return false;
          }
        }
      }

      if (minOverallFilter > 0) {
        const scoreToCheck =
          categoryFilter === 'all'
            ? skillProfile?.overallScore ?? 0
            : skillProfile?.categorySummaries[categoryFilter]?.overallScore ?? 0;
        if (scoreToCheck < minOverallFilter) return false;
      }

      if (q) {
        const challengeTitlesAndSubskills = studentEvals
          .map((e) => {
            const ch = getChallengeById(e.challengeId);
            return `${ch?.title || ''} ${ch?.subSkill || ''} ${ch?.category || ''}`;
          })
          .join(' ');
        const haystack = [
          student.name,
          student.institution,
          student.educationLevel,
          student.interests.join(' '),
          student.bio,
          skillProfile?.skillIdentitySummary || '',
          skillProfile?.demonstratedStrengths.join(' ') || '',
          skillProfile?.demonstratedSubSkills.join(' ') || '',
          challengeTitlesAndSubskills,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [
    enrichedStudents,
    searchQuery,
    educationFilter,
    categoryFilter,
    minDimFilters,
    minOverallFilter,
  ]);

  const toggleCompare = (studentId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(studentId)) {
        return prev.filter((id) => id !== studentId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), studentId];
      }
      return [...prev, studentId];
    });
  };

  const comparedStudents = enrichedStudents.filter((item) =>
    compareIds.includes(item.student.id)
  );

  const selectedProfileData =
    enrichedStudents.find((item) => item.student.id === selectedStudentId) || null;

  const openFullProfile = (studentId: string) => {
    setSelectedStudentId(studentId);
    onTabChange('profiles');
  };

  const renderEmptyState = () => (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-xs">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        <Users className="h-7 w-7" />
      </div>
      <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
        No Student Skill Profiles Yet
      </h3>
      <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
        EduNexus never fabricates real students. Once a student creates a profile and solves a practical challenge in Student Mode, their evidence-based skill profile appears here automatically.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          onClick={onSwitchToStudent}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-950"
        >
          <Compass className="h-4 w-4" />
          Go to Student Mode &amp; Create Profile
        </button>
        <button
          onClick={onLoadDemoCohort}
          className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-5 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-100"
        >
          <Sparkles className="h-4 w-4 text-amber-600" />
          Load Sample Cohort (DEMO DATA)
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="hidden w-68 shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white lg:flex">
        <div>
          <button
            type="button"
            onClick={onGoHome}
            title="Back to Home"
            className="flex w-full items-center gap-3 border-b border-slate-100 px-6 py-5 text-left transition hover:bg-slate-50/80"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-blue-700 text-white">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-lg font-extrabold text-slate-900">
                EduNexus
              </span>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                CEO &amp; Talent Portal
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
                    if (item.id !== 'profiles') setSelectedStudentId(null);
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
            onClick={onSwitchToStudent}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-xs font-semibold text-indigo-900 hover:bg-indigo-100"
          >
            <GraduationCap className="h-4 w-4 text-indigo-600" />
            Switch to Student Mode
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
                  <Briefcase className="h-5 w-5 text-blue-600" />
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
                onClick={onSwitchToStudent}
                className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white"
              >
                Switch to Student Mode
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
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-base font-bold text-slate-900 sm:text-lg">
              {navItems.find((i) => i.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasDemoStudents && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                Includes Labelled DEMO DATA
              </span>
            )}
            <button
              type="button"
              onClick={onSwitchToStudent}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Student Mode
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
          {/* TAB: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Total Student Profiles
                  </p>
                  <p className="mt-2 font-display text-3xl font-extrabold text-slate-900">
                    {students.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {students.filter((s) => !s.isDemo).length} created locally •{' '}
                    {students.filter((s) => s.isDemo).length} demo sample
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Total Completed Challenges
                  </p>
                  <p className="mt-2 font-display text-3xl font-extrabold text-blue-700">
                    {evaluatedCount}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Across Technical, Creative &amp; Business categories
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Top Evaluated Category
                  </p>
                  <p className="mt-2 font-display text-xl font-extrabold text-violet-700">
                    {evaluatedCount > 0
                      ? [...categoryDistributionData].sort(
                          (a, b) => b.evaluations - a.evaluations || b.average - a.average
                        )[0].category
                      : 'Pending Data'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Based on verified challenge submissions
                  </p>
                </div>
              </div>

              {students.length === 0 ? (
                renderEmptyState()
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Category Average Chart */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-6">
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Average Score by Skill Category
                    </h3>
                    <p className="text-xs text-slate-500">
                      Performance across Technical, Creative &amp; Analytical, and Business &amp; Leadership
                    </p>
                    <div className="mt-4 h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={categoryDistributionData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                          <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#475569' }} />
                          <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#475569' }} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#0F172A',
                              border: 'none',
                              borderRadius: '10px',
                              color: '#fff',
                              fontSize: '12px',
                            }}
                          />
                          <Bar dataKey="average" fill="#4F46E5" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Recently Evaluated Submissions */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-display text-lg font-bold text-slate-900">
                          Recently Evaluated Submissions
                        </h3>
                        <p className="text-xs text-slate-500">
                          Click any student to inspect original reasoning &amp; evidence
                        </p>
                      </div>
                      <button
                        onClick={() => onTabChange('discover')}
                        className="text-xs font-semibold text-blue-600 hover:underline"
                      >
                        Discover Talent →
                      </button>
                    </div>

                    {evaluations.length === 0 ? (
                      <p className="mt-10 text-center text-sm text-slate-500">
                        Students have registered, waiting for first challenge submission.
                      </p>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {[...evaluations]
                          .sort(
                            (a, b) =>
                              new Date(b.evaluatedAt).getTime() -
                              new Date(a.evaluatedAt).getTime()
                          )
                          .slice(0, 5)
                          .map((ev) => {
                            const st = students.find((s) => s.id === ev.studentId);
                            const ch = getChallengeById(ev.challengeId);
                            const catMeta = getCategoryMeta(
                              ev.skillCategory || getChallengeCategory(ev.challengeId)
                            );
                            return (
                              <button
                                key={ev.id}
                                onClick={() => st && openFullProfile(st.id)}
                                className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-left transition hover:border-blue-300 hover:bg-blue-50/40"
                              >
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-bold text-slate-900">
                                      {st?.name || 'Student'}
                                    </span>
                                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${catMeta.badgeClass}`}>
                                      {catMeta.shortName}
                                    </span>
                                    {st?.isDemo && (
                                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                                        DEMO DATA
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-slate-500">
                                    {ch?.title} • {new Date(ev.evaluatedAt).toLocaleDateString()}
                                  </p>
                                </div>
                                <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                                  {ev.overallScore}/100
                                </span>
                              </button>
                            );
                          })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: DISCOVER TALENT */}
          {activeTab === 'discover' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    Discover Talent Beyond Marks
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Filter by skill category, search specific technical or non-technical skills, and compare candidates side-by-side.
                  </p>
                </div>

                {compareIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowComparePanel((prev) => !prev)}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-800"
                  >
                    <GitCompare className="h-4 w-4" />
                    {showComparePanel
                      ? 'Hide Comparison'
                      : `Compare Selected (${compareIds.length})`}
                  </button>
                )}
              </div>

              {students.length === 0 ? (
                renderEmptyState()
              ) : (
                <>
                  {/* Comparison Drawer / Panel */}
                  {showComparePanel && comparedStudents.length > 0 && (
                    <div className="rounded-3xl border border-indigo-200 bg-white p-6 shadow-md">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <div className="flex items-center gap-2">
                          <GitCompare className="h-5 w-5 text-indigo-700" />
                          <h3 className="font-display text-lg font-bold text-slate-900">
                            Side-by-Side Student Skill Comparison
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setCompareIds([]);
                              setShowComparePanel(false);
                            }}
                            className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                          >
                            Clear Selection
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowComparePanel(false)}
                            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-500">
                              <th className="py-2.5 pr-4 font-semibold">Metric</th>
                              {comparedStudents.map(({ student }) => (
                                <th key={student.id} className="px-4 py-2.5 font-bold text-slate-900">
                                  {student.name}
                                  <p className="text-[11px] font-normal text-slate-500">
                                    {student.educationLevel}
                                  </p>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            <tr>
                              <td className="py-3 pr-4 font-semibold text-slate-700">
                                Overall Skill Index
                              </td>
                              {comparedStudents.map(({ student, skillProfile }) => (
                                <td key={student.id} className="px-4 py-3 font-display font-bold text-indigo-700">
                                  {skillProfile ? `${skillProfile.overallScore}/100` : 'No evaluations'}
                                </td>
                              ))}
                            </tr>
                            {SKILL_CATEGORIES.map((cat) => (
                              <tr key={cat.id}>
                                <td className="py-3 pr-4 font-semibold text-slate-700">
                                  {cat.name}
                                </td>
                                {comparedStudents.map(({ student, skillProfile }) => {
                                  const catSum = skillProfile?.categorySummaries[cat.id];
                                  return (
                                    <td key={student.id} className="px-4 py-3">
                                      {catSum ? (
                                        <div>
                                          <span className="font-bold text-slate-900">
                                            {catSum.overallScore}/100
                                          </span>
                                          <span className="ml-1.5 text-xs text-slate-500">
                                            ({catSum.completedChallengesCount} challenge
                                            {catSum.completedChallengesCount > 1 ? 's' : ''})
                                          </span>
                                        </div>
                                      ) : (
                                        <span className="text-xs italic text-slate-400">
                                          Not assessed yet
                                        </span>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                            <tr>
                              <td className="py-3 pr-4 font-semibold text-slate-700">
                                Demonstrated Sub-Skills
                              </td>
                              {comparedStudents.map(({ student, skillProfile }) => (
                                <td key={student.id} className="px-4 py-3 text-xs text-slate-600">
                                  {skillProfile?.demonstratedSubSkills.length
                                    ? skillProfile.demonstratedSubSkills.join(', ')
                                    : 'None yet'}
                                </td>
                              ))}
                            </tr>
                            <tr>
                              <td className="py-3 pr-4 font-semibold text-slate-700">
                                Top Strength
                              </td>
                              {comparedStudents.map(({ student, skillProfile }) => (
                                <td key={student.id} className="px-4 py-3 text-xs text-slate-700">
                                  {skillProfile?.demonstratedStrengths[0] || '—'}
                                </td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Search & Filter Panel */}
                  <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    {/* Skill Category Filter Pills */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mr-1 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Skill Category:
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCategoryFilterChange('all')}
                        className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                          categoryFilter === 'all'
                            ? 'bg-slate-900 text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        All Categories
                      </button>
                      {SKILL_CATEGORIES.map((cat) => {
                        const Icon = CATEGORY_ICONS[cat.id];
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => handleCategoryFilterChange(cat.id)}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                              categoryFilter === cat.id
                                ? 'bg-slate-900 text-white'
                                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                            {cat.name}
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <div className="relative md:col-span-2">
                        <Search className="absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search skills (e.g. Programming, AI, Database, Marketing, Leadership) or student name..."
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pr-4 pl-10 text-sm outline-none focus:border-blue-500 focus:bg-white"
                        />
                      </div>

                      <select
                        value={educationFilter}
                        onChange={(e) => setEducationFilter(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-blue-500"
                      >
                        <option value="All">All Education Levels</option>
                        {EDUCATION_LEVELS.map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {lvl}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Dynamic Dimension Sliders (Category-specific when category selected) */}
                    {activeCategoryMeta ? (
                      <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-5">
                        {activeCategoryMeta.dimensions.map((dim) => {
                          const val = minDimFilters[dim.key] || 0;
                          return (
                            <div key={dim.key} className="rounded-xl bg-slate-50 p-3">
                              <div className="flex justify-between text-xs font-semibold text-slate-700">
                                <span>Min {dim.short}</span>
                                <span className="text-indigo-700">{val}+</span>
                              </div>
                              <input
                                type="range"
                                min={0}
                                max={90}
                                step={5}
                                value={val}
                                onChange={(e) =>
                                  setMinDimFilters((prev) => ({
                                    ...prev,
                                    [dim.key]: Number(e.target.value),
                                  }))
                                }
                                className="mt-2 w-full accent-indigo-600"
                              />
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                        <div className="flex flex-1 items-center gap-4">
                          <span className="text-xs font-semibold text-slate-700">
                            Minimum Overall Skill Score: <span className="text-indigo-700">{minOverallFilter}+</span>
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={90}
                            step={5}
                            value={minOverallFilter}
                            onChange={(e) => setMinOverallFilter(Number(e.target.value))}
                            className="w-48 accent-indigo-600"
                          />
                        </div>
                        <span className="text-xs text-slate-500">
                          Select a specific skill category above to filter by its dedicated rubric dimensions.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Results */}
                  {filteredTalent.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                      No student profiles match the selected skill category, threshold, or search query.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      {filteredTalent.map(({ student, skillProfile }) => {
                        const isCompared = compareIds.includes(student.id);
                        const focusedCatSummary =
                          categoryFilter !== 'all'
                            ? skillProfile?.categorySummaries[categoryFilter]
                            : null;

                        return (
                          <div
                            key={student.id}
                            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="font-display text-lg font-bold text-slate-900">
                                      {student.name}
                                    </h3>
                                    {student.isDemo && (
                                      <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                                        DEMO DATA
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                                    {student.educationLevel} • {student.institution}
                                  </p>
                                </div>

                                <span className="rounded-xl bg-slate-900 px-3 py-1 text-xs font-bold text-white">
                                  {focusedCatSummary
                                    ? `${focusedCatSummary.overallScore}/100`
                                    : skillProfile
                                    ? `${skillProfile.overallScore}/100`
                                    : 'No Score'}
                                </span>
                              </div>

                              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                                {focusedCatSummary?.latestSummary ||
                                  skillProfile?.skillIdentitySummary ||
                                  'Profile created — awaiting first challenge submission.'}
                              </p>

                              {/* Category-Specific Assessment Badges */}
                              <div className="mt-4 grid grid-cols-3 gap-2">
                                {SKILL_CATEGORIES.map((cat) => {
                                  const catSum = skillProfile?.categorySummaries[cat.id];
                                  return (
                                    <div
                                      key={cat.id}
                                      className={`rounded-xl border p-2 text-center ${
                                        catSum
                                          ? 'border-slate-200 bg-slate-50'
                                          : 'border-dashed border-slate-200 bg-white'
                                      }`}
                                    >
                                      <p className="truncate text-[10px] font-semibold text-slate-500">
                                        {cat.shortName}
                                      </p>
                                      <p className="mt-0.5 font-display text-xs font-bold text-slate-900">
                                        {catSum ? `${catSum.overallScore}/100` : '—'}
                                      </p>
                                    </div>
                                  );
                                })}
                              </div>

                              {skillProfile && (
                                <div className="mt-3 flex flex-wrap gap-1.5">
                                  {skillProfile.demonstratedStrengths.slice(0, 2).map((s, idx) => (
                                    <span
                                      key={idx}
                                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800"
                                    >
                                      <CheckCircle2 className="h-3 w-3 shrink-0" />
                                      <span className="line-clamp-1">{s}</span>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900">
                                <input
                                  type="checkbox"
                                  checked={isCompared}
                                  onChange={() => toggleCompare(student.id)}
                                  className="h-4 w-4 rounded accent-indigo-600"
                                />
                                Compare
                              </label>

                              <div className="flex items-center gap-3">
                                <span className="text-xs font-semibold text-slate-500">
                                  {skillProfile?.completedChallengesCount || 0} Challenge
                                  {(skillProfile?.completedChallengesCount || 0) === 1 ? '' : 's'}
                                </span>
                                <button
                                  onClick={() => openFullProfile(student.id)}
                                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                                >
                                  View Full Profile
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* TAB: SKILL ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Category &amp; Cohort Skill Analytics
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Evaluated submission distribution across Skill Categories and individual challenges.
                </p>
              </div>

              {students.length === 0 ? (
                renderEmptyState()
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Average Score by Skill Category
                    </h3>
                    <p className="text-xs text-slate-500">
                      Categories with 0 evaluated submissions show 0
                    </p>
                    <div className="mt-4 h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={categoryDistributionData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                          <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#475569' }} />
                          <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#475569' }} />
                          <Tooltip />
                          <Bar dataKey="average" fill="#2563EB" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Evaluated Submissions by Challenge
                    </h3>
                    <p className="text-xs text-slate-500">
                      Challenges with completed evaluations
                    </p>
                    {challengeBreakdownData.length === 0 ? (
                      <div className="flex h-72 items-center justify-center text-sm text-slate-400">
                        No evaluated submissions yet.
                      </div>
                    ) : (
                      <div className="mt-4 h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={challengeBreakdownData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                            <Tooltip />
                            <Bar dataKey="submissions" fill="#7C3AED" radius={[8, 8, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: STUDENT PROFILES (List or Detailed Evidence Inspector) */}
          {activeTab === 'profiles' && (
            <div className="space-y-6">
              {selectedProfileData ? (
                <div className="space-y-6">
                  <button
                    onClick={() => setSelectedStudentId(null)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to All Student Profiles
                  </button>

                  {/* Student Header */}
                  <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg sm:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sky-300">
                            Verified Evidence Portfolio
                          </span>
                          {selectedProfileData.student.isDemo && (
                            <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200 ring-1 ring-amber-400/40">
                              DEMO DATA
                            </span>
                          )}
                        </div>
                        <h2 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
                          {selectedProfileData.student.name}
                        </h2>
                        <p className="mt-1 text-sm text-indigo-200">
                          {selectedProfileData.student.educationLevel} •{' '}
                          {selectedProfileData.student.institution}
                        </p>
                        <p className="mt-3 max-w-2xl text-sm text-slate-300">
                          {selectedProfileData.student.bio}
                        </p>
                      </div>

                      {selectedProfileData.skillProfile && (
                        <div className="rounded-2xl bg-white/10 px-6 py-4 text-center backdrop-blur-xs">
                          <p className="text-xs uppercase tracking-wider text-indigo-200">
                            Skill Index
                          </p>
                          <p className="font-display text-4xl font-extrabold">
                            {selectedProfileData.skillProfile.overallScore}
                          </p>
                          <p className="text-[11px] text-slate-300">out of 100</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {selectedProfileData.skillProfile ? (
                    <>
                      {/* Category Summary Cards for CEO Inspection */}
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {SKILL_CATEGORIES.map((cat) => {
                          const catSum =
                            selectedProfileData.skillProfile!.categorySummaries[cat.id];
                          const Icon = CATEGORY_ICONS[cat.id];
                          return (
                            <div
                              key={cat.id}
                              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                  <div
                                    className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${cat.gradientClass} text-white`}
                                  >
                                    <Icon className="h-4 w-4" />
                                  </div>
                                  <h3 className="font-display text-sm font-bold text-slate-900">
                                    {cat.name}
                                  </h3>
                                </div>
                                <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                                  {catSum ? `${catSum.overallScore}/100` : 'N/A'}
                                </span>
                              </div>
                              {catSum ? (
                                <div className="mt-3">
                                  <SkillRadarChart
                                    scores={catSum.averageScores}
                                    dimensions={catSum.dimensions}
                                    height={210}
                                    label={cat.shortName}
                                  />
                                </div>
                              ) : (
                                <p className="mt-6 text-center text-xs text-slate-400">
                                  No evaluated submissions in this category yet.
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Every Evaluated Challenge With Original Answer & Evidence */}
                      <div className="space-y-6">
                        <h3 className="font-display text-xl font-bold text-slate-900">
                          Challenge Evidence &amp; Original Submissions (
                          {selectedProfileData.studentEvals.length})
                        </h3>
                        {selectedProfileData.studentEvals.map((ev) => {
                          const sub = selectedProfileData.studentSubs.find(
                            (s) => s.id === ev.submissionId
                          );
                          return (
                            <div
                              key={ev.id}
                              className="rounded-3xl border border-slate-200 bg-slate-100/60 p-4 sm:p-6"
                            >
                              <EvaluationReport
                                evaluation={ev}
                                originalSubmissionText={
                                  sub?.answerText || 'Submission text unavailable.'
                                }
                                viewerMode="ceo"
                              />
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                      This student has created a profile but has not completed a challenge evaluation yet.
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div>
                    <h2 className="font-display text-2xl font-bold text-slate-900">
                      Student Profiles
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Select any student to examine their category scores, skill charts, AI rationale, supporting quotes, and original challenge submissions.
                    </p>
                  </div>

                  {students.length === 0 ? (
                    renderEmptyState()
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {enrichedStudents.map(({ student, skillProfile }) => (
                        <div
                          key={student.id}
                          className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-display text-base font-bold text-slate-900">
                                {student.name}
                              </h3>
                              {student.isDemo && (
                                <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                                  DEMO DATA
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              {student.educationLevel} • {student.institution}
                            </p>
                            <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-600">
                              {skillProfile?.skillIdentitySummary || student.bio}
                            </p>
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                            <span className="text-xs font-semibold text-slate-700">
                              {skillProfile
                                ? `Score: ${skillProfile.overallScore}/100`
                                : 'No evaluations'}
                            </span>
                            <button
                              onClick={() => setSelectedStudentId(student.id)}
                              className="rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                              Inspect Evidence
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* TAB: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-3xl space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  CEO Portal Settings
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Manage labelled sample demo profiles or reset locally stored demonstration data.
                </p>
              </div>

              <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Demo Cohort Management
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  Sample profiles are always clearly badged as <span className="font-bold">DEMO DATA</span> and never represented as real students.
                </p>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={onLoadDemoCohort}
                    className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                  >
                    <Users className="h-4 w-4" />
                    Load / Refresh Sample Demo Cohort
                  </button>
                  {hasDemoStudents && (
                    <button
                      onClick={onClearDemoCohort}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove Sample Demo Profiles
                    </button>
                  )}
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
    </div>
  );
};
