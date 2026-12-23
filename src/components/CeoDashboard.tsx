import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Bell,
  BrainCircuit,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  Cpu,
  Download,
  GitCompare,
  IndianRupee,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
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
import { GlassCard } from './GlassCard';
import { SkillRadarChart } from './SkillRadarChart';

export type CeoWorkspaceSection = 'command' | CeoTab;

interface CeoDashboardProps {
  section: CeoWorkspaceSection;
  onSectionChange: (section: CeoWorkspaceSection) => void;
  students: StudentProfile[];
  submissions: Submission[];
  evaluations: EvaluationResult[];
  onLoadDemoCohort: () => void;
  onClearDemoCohort: () => void;
  onResetAllData: () => void;
  onSwitchToStudent: () => void;
}

interface InstitutionRow {
  id: string;
  name: string;
  city: string;
  students: number;
  revenueInr: number;
  status: 'Verified' | 'Pending' | 'Active';
}

const INITIAL_INSTITUTIONS: InstitutionRow[] = [
  {
    id: 'inst-1',
    name: 'Heritage Institute of Technology',
    city: 'Kolkata',
    students: 4120,
    revenueInr: 1640000,
    status: 'Active',
  },
  {
    id: 'inst-2',
    name: 'St. Xavier’s Autonomous Campus',
    city: 'Mumbai',
    students: 3480,
    revenueInr: 1390000,
    status: 'Verified',
  },
  {
    id: 'inst-3',
    name: 'Deccan Engineering Collective',
    city: 'Hyderabad',
    students: 2190,
    revenueInr: 980000,
    status: 'Pending',
  },
  {
    id: 'inst-4',
    name: 'Indraprastha Innovation Academy',
    city: 'New Delhi',
    students: 1840,
    revenueInr: 840000,
    status: 'Pending',
  },
];

const ENROLLMENT_REVENUE_SERIES = [
  { month: 'Jul', revenueLakhs: 32.4, enrollment: 9800 },
  { month: 'Aug', revenueLakhs: 36.1, enrollment: 10650 },
  { month: 'Sep', revenueLakhs: 39.8, enrollment: 11840 },
  { month: 'Oct', revenueLakhs: 42.5, enrollment: 12720 },
  { month: 'Nov', revenueLakhs: 45.9, enrollment: 13510 },
  { month: 'Dec', revenueLakhs: 48.5, enrollment: 14280 },
];

const CATEGORY_ICONS: Record<SkillCategoryId, React.ComponentType<{ className?: string }>> = {
  technical: Cpu,
  'creative-analytical': BrainCircuit,
  'business-leadership': Briefcase,
};

interface EnrichedStudent {
  student: StudentProfile;
  skillProfile: AggregatedSkillProfile | null;
  studentEvals: EvaluationResult[];
  studentSubs: Submission[];
}

export const CeoDashboard: React.FC<CeoDashboardProps> = ({
  section,
  onSectionChange,
  students,
  submissions,
  evaluations,
  onLoadDemoCohort,
  onClearDemoCohort,
  onResetAllData,
  onSwitchToStudent,
}) => {
  const [institutions, setInstitutions] = useState<InstitutionRow[]>(INITIAL_INSTITUTIONS);
  const [chartMetric, setChartMetric] = useState<'revenueLakhs' | 'enrollment'>('revenueLakhs');
  const [noticeText, setNoticeText] = useState('');
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);

  // Talent Discovery & Evidence Inspector state
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [educationFilter, setEducationFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState<SkillCategoryId | 'all'>('all');
  const [minOverallFilter, setMinOverallFilter] = useState<number>(0);
  const [minDimFilters, setMinDimFilters] = useState<Record<string, number>>({});
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showComparePanel, setShowComparePanel] = useState(false);

  const showToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3200);
  };

  const activeInstCount =
    14 + institutions.filter((i) => i.status === 'Active' || i.status === 'Verified').length;

  const totalRevenueInr = institutions.reduce((acc, row) => acc + row.revenueInr, 0);
  const formattedInr = `₹${totalRevenueInr.toLocaleString('en-IN')}`;

  const handleVerifyInstitution = (id: string) => {
    setInstitutions((prev) =>
      prev.map((row) =>
        row.id === id
          ? { ...row, status: row.status === 'Pending' ? 'Verified' : 'Active' }
          : row
      )
    );
    const target = institutions.find((i) => i.id === id);
    showToast(`Updated status for ${target?.name || 'campus'}.`);
  };

  const handleApproveNextCampus = () => {
    const nextPending = institutions.find((i) => i.status === 'Pending');
    if (!nextPending) {
      showToast('All pending institutions have already been verified.');
      return;
    }
    handleVerifyInstitution(nextPending.id);
  };

  const handleExportLedger = () => {
    const header = 'Institution,City,Students,Fee Collection (INR),Status\n';
    const rows = institutions
      .map((i) => `"${i.name}","${i.city}",${i.students},${i.revenueInr},${i.status}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'edunexus-inr-ledger.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported INR Fee Ledger (edunexus-inr-ledger.csv).');
  };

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
    return CHALLENGES.filter((c) => evaluations.some((e) => e.challengeId === c.id)).map(
      (c) => ({
        name: c.title.split(' ').slice(0, 3).join(' '),
        submissions: evaluations.filter((e) => e.challengeId === c.id).length,
      })
    );
  }, [evaluations]);

  const activeCategoryMeta =
    categoryFilter === 'all' ? null : getCategoryMeta(categoryFilter);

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
        const challengeText = studentEvals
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
          challengeText,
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
      if (prev.includes(studentId)) return prev.filter((id) => id !== studentId);
      if (prev.length >= 3) return [...prev.slice(1), studentId];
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
    onSectionChange('profiles');
  };

  const renderEmptyTalent = () => (
    <GlassCard className="p-10 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-amber-300">
        <Users className="h-7 w-7" />
      </div>
      <h3 className="mt-4 font-display text-xl font-bold text-white">
        No Student Skill Profiles Yet
      </h3>
      <p className="mx-auto mt-2 max-w-lg text-sm text-[#C4B5FD]">
        EduNexus never fabricates real students. Once a student creates a profile and completes a challenge in Student Mode, their evidence appears here automatically.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onSwitchToStudent}
          className="pearl-pill-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
        >
          <Compass className="h-4 w-4" />
          Switch to Student Mode
        </button>
        <button
          type="button"
          onClick={onLoadDemoCohort}
          className="dark-capsule-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-amber-200"
        >
          <Sparkles className="h-4 w-4 text-amber-400" />
          Load Sample Cohort (DEMO DATA)
        </button>
      </div>
    </GlassCard>
  );

  return (
    <div className="space-y-6">
      {actionToast && (
        <div className="glass-surface-sm flex items-center justify-between gap-3 rounded-2xl border-amber-400/30 bg-amber-500/15 px-4 py-3 text-xs font-semibold text-amber-100">
          <span className="inline-flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-400" />
            {actionToast}
          </span>
          <button type="button" onClick={() => setActionToast(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ==================== SECTION: EXECUTIVE COMMAND ==================== */}
      {section === 'command' && (
        <div className="space-y-6">
          {/* Top 4 KPI Glass Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Total Active Institutions',
                value: String(activeInstCount),
                delta: '+3 this quarter',
                icon: Building2,
                glow: 'from-[#A855F7]/30 to-[#F59E0B]/20',
                iconColor: 'text-[#A855F7]',
              },
              {
                label: 'Fee Collection & Revenue',
                value: formattedInr,
                delta: '+14.2% MoM (INR)',
                icon: IndianRupee,
                glow: 'from-[#F59E0B]/30 to-[#EC4899]/20',
                iconColor: 'text-[#F59E0B]',
              },
              {
                label: 'Daily Active Students',
                value: '14,280',
                delta: `${students.length} local portfolios`,
                icon: Users,
                glow: 'from-[#A855F7]/25 to-[#818CF8]/25',
                iconColor: 'text-violet-300',
              },
              {
                label: 'System Uptime',
                value: '99.98%',
                delta: 'All nodes healthy',
                icon: Activity,
                glow: 'from-emerald-500/25 to-amber-500/15',
                iconColor: 'text-emerald-300',
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <GlassCard key={kpi.label} hover className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-[#C4B5FD] uppercase">
                        {kpi.label}
                      </p>
                      <p className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
                        {kpi.value}
                      </p>
                    </div>
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br ${kpi.glow}`}
                    >
                      <Icon className={`h-5 w-5 ${kpi.iconColor}`} />
                    </div>
                  </div>
                  <p className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-amber-300">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {kpi.delta}
                  </p>
                </GlassCard>
              );
            })}
          </div>

          {/* Bento Grid: Enrollment & Revenue Spline + Quick Executive Actions */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <GlassCard className="p-6 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold tracking-widest text-[#A855F7] uppercase">
                    Multi-Campus Telemetry
                  </span>
                  <h3 className="mt-0.5 font-display text-lg font-bold text-white">
                    Enrollment &amp; Revenue Velocity
                  </h3>
                </div>
                <div className="dark-capsule-btn inline-flex rounded-full p-1">
                  <button
                    type="button"
                    onClick={() => setChartMetric('revenueLakhs')}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      chartMetric === 'revenueLakhs'
                        ? 'pearl-pill-btn'
                        : 'text-[#C4B5FD]'
                    }`}
                  >
                    Revenue (₹ Lakhs)
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMetric('enrollment')}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      chartMetric === 'enrollment'
                        ? 'pearl-pill-btn'
                        : 'text-[#C4B5FD]'
                    }`}
                  >
                    Enrollment
                  </button>
                </div>
              </div>

              <div className="mt-5 h-68">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ENROLLMENT_REVENUE_SERIES}>
                    <defs>
                      <linearGradient id="ceoGlowGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#A855F7" stopOpacity={0.65} />
                        <stop offset="65%" stopColor="#F59E0B" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#12081B" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="month" tick={{ fill: '#C4B5FD', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#C4B5FD', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(18, 8, 27, 0.92)',
                        border: '1px solid rgba(255,255,255,0.16)',
                        borderRadius: '14px',
                        color: '#F8FAFC',
                        fontSize: '12px',
                      }}
                      formatter={(val: number) =>
                        chartMetric === 'revenueLakhs'
                          ? [`₹${val}L`, 'Fee Revenue']
                          : [val.toLocaleString('en-IN'), 'Active Students']
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey={chartMetric}
                      stroke="#F59E0B"
                      strokeWidth={2.5}
                      fill="url(#ceoGlowGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            {/* Quick Executive Actions */}
            <GlassCard className="flex flex-col justify-between p-6 lg:col-span-4">
              <div>
                <span className="text-[11px] font-bold tracking-widest text-amber-400 uppercase">
                  Executive Controls
                </span>
                <h3 className="mt-0.5 font-display text-lg font-bold text-white">
                  Quick Executive Actions
                </h3>
                <p className="mt-1 text-xs text-[#C4B5FD]">
                  Execute campus-wide operations or inspect student skill talent in one click.
                </p>

                <div className="mt-5 space-y-3">
                  <button
                    type="button"
                    onClick={() => setShowNoticeModal(true)}
                    className="dark-capsule-btn flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-xs font-semibold transition"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Bell className="h-4 w-4 text-[#A855F7]" />
                      Broadcast Notice
                    </span>
                    <span className="text-[11px] text-[#C4B5FD]">All Campuses</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleApproveNextCampus}
                    className="dark-capsule-btn flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-xs font-semibold transition"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-amber-400" />
                      Approve Campus
                    </span>
                    <span className="text-[11px] text-amber-300">
                      {institutions.filter((i) => i.status === 'Pending').length} Pending
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportLedger}
                    className="pearl-pill-btn flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-xs font-bold transition"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Download className="h-4 w-4" />
                      Export INR Ledger
                    </span>
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#C4B5FD]">Evaluated Skill Profiles</span>
                  <span className="font-bold text-white">{evaluations.length}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSectionChange('discover')}
                  className="mt-2 text-xs font-semibold text-amber-300 hover:underline"
                >
                  Open Skill Talent Discovery →
                </button>
              </div>
            </GlassCard>
          </div>

          {/* Institution Onboarding & Approval Status Table */}
          <GlassCard className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Institution Onboarding &amp; Approval Status
                </h3>
                <p className="text-xs text-[#C4B5FD]">
                  Review campus verification, active students, and INR fee collection.
                </p>
              </div>
              <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-200">
                {institutions.filter((i) => i.status === 'Pending').length} Awaiting Approval
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] tracking-wider text-[#C4B5FD] uppercase">
                    <th className="py-3 pr-4 font-semibold">Institution</th>
                    <th className="px-4 py-3 font-semibold">City</th>
                    <th className="px-4 py-3 font-semibold">Students</th>
                    <th className="px-4 py-3 font-semibold">Collection (INR)</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="py-3 pl-4 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {institutions.map((inst) => (
                    <tr key={inst.id} className="transition hover:bg-white/[0.03]">
                      <td className="py-3.5 pr-4 font-semibold text-white">{inst.name}</td>
                      <td className="px-4 py-3.5 text-[#C4B5FD]">{inst.city}</td>
                      <td className="px-4 py-3.5 text-white">
                        {inst.students.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-amber-300">
                        ₹{inst.revenueInr.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            inst.status === 'Active'
                              ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                              : inst.status === 'Verified'
                              ? 'border-violet-400/30 bg-violet-500/15 text-violet-200'
                              : 'border-amber-400/30 bg-amber-500/15 text-amber-200'
                          }`}
                        >
                          {inst.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleVerifyInstitution(inst.id)}
                          className="dark-capsule-btn rounded-full px-3 py-1 text-xs font-semibold"
                        >
                          {inst.status === 'Pending'
                            ? 'Verify Campus'
                            : inst.status === 'Verified'
                            ? 'Activate'
                            : 'Active ✓'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
      )}

      {/* ==================== SECTION: OVERVIEW (LEGACY ANALYTICS SUMMARY) ==================== */}
      {section === 'overview' && (
        <div className="space-y-6">
          {students.length === 0 ? (
            renderEmptyTalent()
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <GlassCard className="p-6 lg:col-span-6">
                <h3 className="font-display text-lg font-bold text-white">
                  Average Score by Skill Category
                </h3>
                <div className="mt-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryDistributionData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#C4B5FD' }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#C4B5FD' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#12081B',
                          border: '1px solid rgba(255,255,255,0.16)',
                          borderRadius: '10px',
                          color: '#fff',
                        }}
                      />
                      <Bar dataKey="average" fill="#A855F7" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>

              <GlassCard className="p-6 lg:col-span-6">
                <h3 className="font-display text-lg font-bold text-white">
                  Recently Evaluated Submissions
                </h3>
                <div className="mt-4 space-y-3">
                  {[...evaluations]
                    .sort(
                      (a, b) =>
                        new Date(b.evaluatedAt).getTime() - new Date(a.evaluatedAt).getTime()
                    )
                    .slice(0, 5)
                    .map((ev) => {
                      const st = students.find((s) => s.id === ev.studentId);
                      const ch = getChallengeById(ev.challengeId);
                      return (
                        <button
                          key={ev.id}
                          onClick={() => st && openFullProfile(st.id)}
                          className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-left transition hover:border-white/25 hover:bg-white/[0.08]"
                        >
                          <div>
                            <p className="text-sm font-bold text-white">
                              {st?.name || 'Student'}
                            </p>
                            <p className="text-xs text-[#C4B5FD]">{ch?.title}</p>
                          </div>
                          <span className="pearl-pill-btn rounded-full px-3 py-1 text-xs font-bold">
                            {ev.overallScore}/100
                          </span>
                        </button>
                      );
                    })}
                </div>
              </GlassCard>
            </div>
          )}
        </div>
      )}

      {/* ==================== SECTION: DISCOVER TALENT ==================== */}
      {section === 'discover' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Discover Talent Beyond Marks
              </h2>
              <p className="mt-1 text-sm text-[#C4B5FD]">
                Filter by skill category, search specific technical or non-technical skills, and compare candidates.
              </p>
            </div>

            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={() => setShowComparePanel((prev) => !prev)}
                className="pearl-pill-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold"
              >
                <GitCompare className="h-4 w-4" />
                {showComparePanel
                  ? 'Hide Comparison'
                  : `Compare Selected (${compareIds.length})`}
              </button>
            )}
          </div>

          {students.length === 0 ? (
            renderEmptyTalent()
          ) : (
            <>
              {showComparePanel && comparedStudents.length > 0 && (
                <GlassCard className="p-6">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <h3 className="font-display text-lg font-bold text-white">
                      Side-by-Side Student Comparison
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowComparePanel(false)}
                      className="text-xs font-semibold text-[#C4B5FD] hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[580px] text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-white/10 text-[#C4B5FD]">
                          <th className="py-2 pr-4">Metric</th>
                          {comparedStudents.map(({ student }) => (
                            <th key={student.id} className="px-4 py-2 text-white">
                              {student.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        <tr>
                          <td className="py-3 pr-4 font-semibold text-[#C4B5FD]">Overall Index</td>
                          {comparedStudents.map(({ student, skillProfile }) => (
                            <td key={student.id} className="px-4 py-3 font-bold text-amber-300">
                              {skillProfile ? `${skillProfile.overallScore}/100` : 'No Score'}
                            </td>
                          ))}
                        </tr>
                        {SKILL_CATEGORIES.map((cat) => (
                          <tr key={cat.id}>
                            <td className="py-3 pr-4 font-semibold text-[#C4B5FD]">
                              {cat.name}
                            </td>
                            {comparedStudents.map(({ student, skillProfile }) => {
                              const s = skillProfile?.categorySummaries[cat.id];
                              return (
                                <td key={student.id} className="px-4 py-3 text-white">
                                  {s ? `${s.overallScore}/100` : 'Not assessed'}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </GlassCard>
              )}

              <GlassCard className="space-y-4 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryFilter('all');
                      setMinDimFilters({});
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      categoryFilter === 'all' ? 'pearl-pill-btn' : 'dark-capsule-btn'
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
                        onClick={() => {
                          setCategoryFilter(cat.id);
                          setMinDimFilters({});
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                          categoryFilter === cat.id ? 'pearl-pill-btn' : 'dark-capsule-btn'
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
                    <Search className="absolute top-3 left-3.5 h-4 w-4 text-[#C4B5FD]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search skills (Programming, AI, Marketing, Leadership) or student name..."
                      className="w-full rounded-2xl border border-white/15 bg-white/[0.06] py-2.5 pr-4 pl-10 text-sm text-white placeholder-[#C4B5FD]/60 outline-none focus:border-violet-400"
                    />
                  </div>
                  <select
                    value={educationFilter}
                    onChange={(e) => setEducationFilter(e.target.value)}
                    className="rounded-2xl border border-white/15 bg-[#1C0C2C] px-3.5 py-2.5 text-sm text-white outline-none"
                  >
                    <option value="All">All Education Levels</option>
                    {EDUCATION_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                {activeCategoryMeta ? (
                  <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-4 sm:grid-cols-2 lg:grid-cols-5">
                    {activeCategoryMeta.dimensions.map((dim) => {
                      const val = minDimFilters[dim.key] || 0;
                      return (
                        <div key={dim.key} className="rounded-2xl bg-white/[0.04] p-3">
                          <div className="flex justify-between text-xs font-semibold text-[#C4B5FD]">
                            <span>Min {dim.short}</span>
                            <span className="text-amber-300">{val}+</span>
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
                            className="mt-2 w-full accent-violet-400"
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-4 border-t border-white/10 pt-4">
                    <span className="text-xs font-semibold text-[#C4B5FD]">
                      Min Overall Score: <span className="text-amber-300">{minOverallFilter}+</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={90}
                      step={5}
                      value={minOverallFilter}
                      onChange={(e) => setMinOverallFilter(Number(e.target.value))}
                      className="w-48 accent-violet-400"
                    />
                  </div>
                )}
              </GlassCard>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {filteredTalent.map(({ student, skillProfile }) => {
                  const isCompared = compareIds.includes(student.id);
                  return (
                    <GlassCard key={student.id} hover className="flex flex-col justify-between p-6">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-display text-lg font-bold text-white">
                                {student.name}
                              </h3>
                              {student.isDemo && (
                                <span className="rounded-md border border-amber-400/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                                  DEMO DATA
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-[#C4B5FD]">
                              {student.educationLevel} • {student.institution}
                            </p>
                          </div>
                          <span className="pearl-pill-btn rounded-full px-3 py-1 text-xs font-bold">
                            {skillProfile ? `${skillProfile.overallScore}/100` : 'No Score'}
                          </span>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-[#E9D5FF]">
                          {skillProfile?.skillIdentitySummary || student.bio}
                        </p>

                        <div className="mt-4 grid grid-cols-3 gap-2">
                          {SKILL_CATEGORIES.map((cat) => {
                            const s = skillProfile?.categorySummaries[cat.id];
                            return (
                              <div
                                key={cat.id}
                                className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-center"
                              >
                                <p className="truncate text-[10px] text-[#C4B5FD]">
                                  {cat.shortName}
                                </p>
                                <p className="mt-0.5 font-display text-xs font-bold text-white">
                                  {s ? `${s.overallScore}/100` : '—'}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#C4B5FD]">
                          <input
                            type="checkbox"
                            checked={isCompared}
                            onChange={() => toggleCompare(student.id)}
                            className="h-4 w-4 accent-violet-400"
                          />
                          Compare
                        </label>
                        <button
                          type="button"
                          onClick={() => openFullProfile(student.id)}
                          className="pearl-pill-btn rounded-full px-4 py-1.5 text-xs font-bold"
                        >
                          View Full Profile
                        </button>
                      </div>
                    </GlassCard>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* ==================== SECTION: SKILL ANALYTICS ==================== */}
      {section === 'analytics' && (
        <div className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-white">
            Category &amp; Cohort Skill Analytics
          </h2>
          {students.length === 0 ? (
            renderEmptyTalent()
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <GlassCard className="p-6">
                <h3 className="font-display text-lg font-bold text-white">
                  Average Score by Skill Category
                </h3>
                <div className="mt-4 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryDistributionData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#C4B5FD' }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#C4B5FD' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#12081B',
                          border: '1px solid rgba(255,255,255,0.16)',
                          borderRadius: '10px',
                          color: '#fff',
                        }}
                      />
                      <Bar dataKey="average" fill="#A855F7" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <h3 className="font-display text-lg font-bold text-white">
                  Evaluated Submissions by Challenge
                </h3>
                <div className="mt-4 h-72">
                  {challengeBreakdownData.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-[#C4B5FD]">
                      No evaluated submissions yet.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={challengeBreakdownData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#C4B5FD' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#C4B5FD' }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#12081B',
                            border: '1px solid rgba(255,255,255,0.16)',
                            borderRadius: '10px',
                            color: '#fff',
                          }}
                        />
                        <Bar dataKey="submissions" fill="#F59E0B" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </GlassCard>
            </div>
          )}
        </div>
      )}

      {/* ==================== SECTION: STUDENT PROFILES ==================== */}
      {section === 'profiles' && (
        <div className="space-y-6">
          {selectedProfileData ? (
            <div className="space-y-6">
              <button
                type="button"
                onClick={() => setSelectedStudentId(null)}
                className="dark-capsule-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to All Student Profiles
              </button>

              <GlassCard className="p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-200 uppercase">
                        Verified Evidence Portfolio
                      </span>
                      {selectedProfileData.student.isDemo && (
                        <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-200">
                          DEMO DATA
                        </span>
                      )}
                    </div>
                    <h2 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
                      {selectedProfileData.student.name}
                    </h2>
                    <p className="mt-1 text-sm text-[#C4B5FD]">
                      {selectedProfileData.student.educationLevel} •{' '}
                      {selectedProfileData.student.institution}
                    </p>
                  </div>
                  {selectedProfileData.skillProfile && (
                    <div className="rounded-2xl border border-white/15 bg-white/[0.06] px-6 py-4 text-center">
                      <p className="text-xs text-[#C4B5FD] uppercase">Skill Index</p>
                      <p className="font-display text-4xl font-extrabold text-amber-300">
                        {selectedProfileData.skillProfile.overallScore}
                      </p>
                    </div>
                  )}
                </div>
              </GlassCard>

              {selectedProfileData.skillProfile && (
                <>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {SKILL_CATEGORIES.map((cat) => {
                      const catSum =
                        selectedProfileData.skillProfile!.categorySummaries[cat.id];
                      return (
                        <GlassCard key={cat.id} className="p-5">
                          <div className="flex items-center justify-between">
                            <h3 className="font-display text-sm font-bold text-white">
                              {cat.name}
                            </h3>
                            <span className="pearl-pill-btn rounded-full px-2.5 py-0.5 text-xs font-bold">
                              {catSum ? `${catSum.overallScore}/100` : 'N/A'}
                            </span>
                          </div>
                          {catSum ? (
                            <SkillRadarChart
                              scores={catSum.averageScores}
                              dimensions={catSum.dimensions}
                              height={210}
                              label={cat.shortName}
                            />
                          ) : (
                            <p className="mt-8 text-center text-xs text-[#C4B5FD]">
                              Not evaluated yet.
                            </p>
                          )}
                        </GlassCard>
                      );
                    })}
                  </div>

                  <div className="space-y-6">
                    {selectedProfileData.studentEvals.map((ev) => {
                      const sub = selectedProfileData.studentSubs.find(
                        (s) => s.id === ev.submissionId
                      );
                      return (
                        <EvaluationReport
                          key={ev.id}
                          evaluation={ev}
                          originalSubmissionText={
                            sub?.answerText || 'Submission text unavailable.'
                          }
                          viewerMode="ceo"
                        />
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          ) : students.length === 0 ? (
            renderEmptyTalent()
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {enrichedStudents.map(({ student, skillProfile }) => (
                <GlassCard key={student.id} hover className="flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-white">
                        {student.name}
                      </h3>
                      {student.isDemo && (
                        <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                          DEMO DATA
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#C4B5FD]">
                      {student.educationLevel} • {student.institution}
                    </p>
                    <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#E9D5FF]">
                      {skillProfile?.skillIdentitySummary || student.bio}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="text-xs font-semibold text-amber-300">
                      {skillProfile ? `${skillProfile.overallScore}/100` : 'No score'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedStudentId(student.id)}
                      className="pearl-pill-btn rounded-full px-3.5 py-1.5 text-xs font-bold"
                    >
                      Inspect Evidence
                    </button>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== SECTION: SETTINGS ==================== */}
      {section === 'settings' && (
        <GlassCard className="max-w-3xl space-y-4 p-6">
          <h3 className="font-display text-lg font-bold text-white">
            Demo Cohort &amp; Storage Management
          </h3>
          <p className="text-xs text-[#C4B5FD]">
            Sample profiles are clearly marked as DEMO DATA and never presented as real users.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onLoadDemoCohort}
              className="pearl-pill-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold"
            >
              <Users className="h-4 w-4" />
              Load Sample Demo Cohort
            </button>
            {hasDemoStudents && (
              <button
                type="button"
                onClick={onClearDemoCohort}
                className="dark-capsule-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"
              >
                <Trash2 className="h-4 w-4" />
                Remove Demo Profiles
              </button>
            )}
            <button
              type="button"
              onClick={onResetAllData}
              className="inline-flex items-center gap-2 rounded-full border border-rose-400/30 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
            >
              <RotateCcw className="h-4 w-4" />
              Reset All Data
            </button>
          </div>
        </GlassCard>
      )}

      {/* Broadcast Notice Modal */}
      {showNoticeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090310]/75 p-4 backdrop-blur-md">
          <GlassCard className="w-full max-w-md p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                Broadcast Notice to Campuses
              </h3>
              <button type="button" onClick={() => setShowNoticeModal(false)}>
                <X className="h-4 w-4 text-[#C4B5FD]" />
              </button>
            </div>
            <textarea
              rows={4}
              value={noticeText}
              onChange={(e) => setNoticeText(e.target.value)}
              placeholder="Write announcement for all active institutions..."
              className="mt-4 w-full rounded-2xl border border-white/15 bg-white/[0.06] p-3 text-sm text-white placeholder-[#C4B5FD]/50 outline-none focus:border-violet-400"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNoticeModal(false)}
                className="dark-capsule-btn rounded-full px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const msg = noticeText.trim() || 'Semester skill audit schedule published.';
                  setShowNoticeModal(false);
                  setNoticeText('');
                  showToast(`Notice broadcast to ${activeInstCount} institutions: "${msg}"`);
                }}
                className="pearl-pill-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
              >
                <Send className="h-3.5 w-3.5" />
                Send Broadcast
              </button>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};
