import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  BrainCircuit,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Cpu,
  Edit3,
  FileText,
  Flame,
  Loader2,
  MessageSquare,
  RotateCcw,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  CHALLENGES,
  SKILL_CATEGORIES,
  getCategoryMeta,
  getChallengeById,
} from '../data/challenges';
import { askTutorApi } from '../services/api';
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
import { createId } from '../utils/storage';
import { ChallengeWorkspace } from './ChallengeWorkspace';
import { EduNexusTutor } from './EduNexusTutor';
import { EvaluationReport } from './EvaluationReport';
import { GlassCard } from './GlassCard';
import { StudentProfileFormModal } from './StudentProfileFormModal';
import { StudentSkillProfile } from './StudentSkillProfile';

export type StudentWorkspaceSection = 'campus-overview' | StudentTab;

interface StudentDashboardProps {
  section: StudentWorkspaceSection;
  onSectionChange: (sec: StudentWorkspaceSection) => void;
  students: StudentProfile[];
  activeStudent: StudentProfile | null;
  skillProfile: AggregatedSkillProfile | null;
  submissions: Submission[];
  evaluations: EvaluationResult[];
  tutorMessages: TutorMessage[];
  settings: AppSettings;
  apiHealth: ApiHealthStatus;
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
}

const CATEGORY_ICONS: Record<SkillCategoryId, React.ComponentType<{ className?: string }>> = {
  technical: Cpu,
  'creative-analytical': BrainCircuit,
  'business-leadership': Briefcase,
};

const TIMETABLE_ITEMS = [
  {
    id: 'tt-1',
    time: '09:30 – 10:30 AM',
    subject: 'Data Structures & Graph Algorithms',
    room: 'Block A • Lab 204',
    status: 'Completed' as const,
  },
  {
    id: 'tt-2',
    time: '11:30 – 12:45 PM',
    subject: 'Applied AI & Prompt Engineering',
    room: 'Innovation Hall 01',
    status: 'Live Now' as const,
  },
  {
    id: 'tt-3',
    time: '02:00 – 03:15 PM',
    subject: 'Product Strategy & Unit Economics',
    room: 'Seminar Room 3B',
    status: 'Upcoming' as const,
  },
];

const COURSE_TRACKS = [
  {
    code: 'CS-302',
    title: 'Full-Stack Web & Distributed Systems',
    progress: 84,
    barColor: 'from-[#818CF8] to-[#38BDF8]',
  },
  {
    code: 'AI-410',
    title: 'Neural Networks & Grounded RAG',
    progress: 72,
    barColor: 'from-[#F472B6] to-[#A855F7]',
  },
  {
    code: 'MG-204',
    title: 'Venture Finance & Design Thinking',
    progress: 65,
    barColor: 'from-[#818CF8] to-[#F472B6]',
  },
];

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  section,
  onSectionChange,
  students,
  activeStudent,
  skillProfile,
  submissions,
  evaluations,
  tutorMessages,
  settings,
  apiHealth,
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
}) => {
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<SkillCategoryId | 'all'>('all');
  const [tutorChallengeId, setTutorChallengeId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [inspectedEvalId, setInspectedEvalId] = useState<string | null>(null);

  // Interactive Campus KPI & AI Study Copilot widget state
  const [pendingAssignments, setPendingAssignments] = useState(3);
  const [copilotPrompt, setCopilotPrompt] = useState('Summarize Lecture');
  const [copilotReply, setCopilotReply] = useState(
    'Today’s Applied AI lecture covered Retrieval-Augmented Generation (RAG): chunk documents cleanly, attach verifiable citations, and enforce strict fallback when context confidence is low.'
  );
  const [copilotLoading, setCopilotLoading] = useState(false);

  const runCopilotChip = async (chip: string) => {
    setCopilotPrompt(chip);
    setCopilotLoading(true);
    try {
      const res = await askTutorApi({
        messages: [
          {
            id: createId('cp'),
            role: 'user',
            content:
              chip === 'Summarize Lecture'
                ? 'Summarize today’s Applied AI & RAG lecture in 3 concise bullet points.'
                : chip === 'Generate Quiz'
                ? 'Generate 2 quick self-check questions on RAG hallucination prevention.'
                : 'Explain how to approach my pending practical skill challenge step-by-step.',
            language: settings.tutorDefaultLanguage,
            timestamp: new Date().toISOString(),
          },
        ],
        language: settings.tutorDefaultLanguage,
        studentProfile: activeStudent,
        activeChallenge: null,
        preferDemo: settings.preferDemoMode,
      });
      setCopilotReply(res.reply);
    } catch {
      setCopilotReply(
        chip === 'Generate Quiz'
          ? '1) Why should an AI assistant abstain when source chunks lack the answer? 2) How does metadata filtering improve retrieval precision?'
          : 'Break the problem into root cause, low-cost constraints, and measurable 30-day validation.'
      );
    } finally {
      setCopilotLoading(false);
    }
  };

  const openChallenge = (challengeId: string) => {
    setSelectedChallengeId(challengeId);
    onSectionChange('challenges');
  };

  const exploreCategory = (catId: SkillCategoryId) => {
    setSelectedCategory(catId);
    setSelectedChallengeId(null);
    onSectionChange('challenges');
  };

  // If no student profile exists yet, let them create one or load demo right inside the glass workspace
  if (!activeStudent) {
    return (
      <div className="space-y-6">
        <GlassCard className="p-6 text-center sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-200">
            <Sparkles className="h-3.5 w-3.5 text-pink-300" />
            Student Mode Onboarding
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
            Create Your Student Profile
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[#C4B5FD]">
            Unlock your interactive timetable, AI Study Copilot, and evidence-based skill portfolio across Technical, Creative, and Business challenges.
          </p>
          <div className="mt-6">
            <StudentProfileFormModal
              isModal={false}
              onSave={(data) => onCreateStudent(data)}
            />
          </div>
        </GlassCard>
      </div>
    );
  }

  const studentSubs = submissions.filter((s) => s.studentId === activeStudent.id);
  const studentEvals = evaluations
    .filter((e) => e.studentId === activeStudent.id)
    .sort((a, b) => new Date(b.evaluatedAt).getTime() - new Date(a.evaluatedAt).getTime());

  const inspectedEval = studentEvals.find((e) => e.id === inspectedEvalId) || null;
  const inspectedSub = inspectedEval
    ? studentSubs.find((s) => s.id === inspectedEval.submissionId)
    : null;

  return (
    <div className="space-y-6">
      {/* Top Student Context Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-[#C4B5FD]">
            Signed in as <strong className="text-white">{activeStudent.name}</strong> •{' '}
            {activeStudent.educationLevel}
          </span>
          <button
            type="button"
            onClick={() => setShowEditModal(true)}
            className="dark-capsule-btn inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold"
          >
            <Edit3 className="h-3 w-3" />
            Edit
          </button>
        </div>

        <div className="flex items-center gap-2">
          {students.length > 1 && (
            <select
              value={activeStudent.id}
              onChange={(e) => onSelectStudent(e.target.value)}
              className="rounded-full border border-white/15 bg-[#1C0C2C] px-3 py-1.5 text-xs font-semibold text-white outline-none"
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
            className="dark-capsule-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
          >
            <UserPlus className="h-3.5 w-3.5 text-indigo-300" />
            New Profile
          </button>
        </div>
      </div>

      {/* ==================== SECTION: CAMPUS OVERVIEW (NEW BENTO + SKILL CATEGORIES) ==================== */}
      {section === 'campus-overview' && (
        <div className="space-y-6">
          {/* Top 4 KPI Glass Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Overall Attendance',
                value: '92.4%',
                sub: 'Above 75% threshold',
                icon: CalendarClock,
                glow: 'from-[#818CF8]/30 to-[#38BDF8]/20',
                iconColor: 'text-[#818CF8]',
              },
              {
                label: 'Current SGPA',
                value: '8.94',
                sub: skillProfile
                  ? `Skill Index: ${skillProfile.overallScore}/100`
                  : 'Semester 5 • Honors',
                icon: Award,
                glow: 'from-[#F472B6]/30 to-[#818CF8]/20',
                iconColor: 'text-[#F472B6]',
              },
              {
                label: 'Pending Assignments',
                value: String(pendingAssignments),
                sub: 'Click to mark 1 done',
                icon: ClipboardList,
                glow: 'from-rose-500/25 to-violet-500/25',
                iconColor: 'text-rose-300',
                onClick: () => setPendingAssignments((p) => Math.max(0, p - 1)),
              },
              {
                label: 'Study Streak',
                value: '14 Days',
                sub: 'Top 5% consistency',
                icon: Flame,
                glow: 'from-amber-500/25 to-pink-500/25',
                iconColor: 'text-amber-300',
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <GlassCard
                  key={kpi.label}
                  hover
                  onClick={kpi.onClick}
                  className="p-5"
                >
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
                  <p className="mt-3 text-xs font-medium text-indigo-200">{kpi.sub}</p>
                </GlassCard>
              );
            })}
          </div>

          {/* Bento Grid: Timetable + Course Progress + AI Study Copilot */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Today's Interactive Class Timetable */}
            <GlassCard className="p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold tracking-widest text-[#818CF8] uppercase">
                    Schedule
                  </span>
                  <h3 className="font-display text-lg font-bold text-white">
                    Today&apos;s Class Timetable
                  </h3>
                </div>
                <CalendarClock className="h-5 w-5 text-[#F472B6]" />
              </div>

              <div className="mt-4 space-y-3">
                {TIMETABLE_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 transition hover:border-white/25"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#C4B5FD]">
                        {item.time}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                          item.status === 'Live Now'
                            ? 'border-pink-400/40 bg-pink-500/20 text-pink-200'
                            : item.status === 'Completed'
                            ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                            : 'border-indigo-400/30 bg-indigo-500/15 text-indigo-200'
                        }`}
                      >
                        {item.status === 'Live Now' && (
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-pink-400" />
                        )}
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1.5 font-display text-sm font-bold text-white">
                      {item.subject}
                    </p>
                    <p className="text-xs text-[#C4B5FD]/80">{item.room}</p>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Course Progress & Syllabus Tracker */}
            <GlassCard className="p-6 lg:col-span-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold tracking-widest text-[#F472B6] uppercase">
                    Syllabus
                  </span>
                  <h3 className="font-display text-lg font-bold text-white">
                    Course Progress Tracker
                  </h3>
                </div>
                <BookOpen className="h-5 w-5 text-[#818CF8]" />
              </div>

              <div className="mt-5 space-y-5">
                {COURSE_TRACKS.map((course) => (
                  <div key={course.code}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{course.code}</span>
                      <span className="font-semibold text-indigo-200">{course.progress}%</span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#C4B5FD]">{course.title}</p>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${course.barColor} shadow-[0_0_12px_rgba(129,140,248,0.6)]`}
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Frosted AI Study Copilot Widget */}
            <GlassCard className="flex flex-col justify-between p-6 lg:col-span-3">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-indigo-300 uppercase">
                    <Sparkles className="h-3.5 w-3.5 text-[#F472B6]" />
                    AI Study Copilot
                  </span>
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-white">
                  Instant Study Assist
                </h3>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {['Summarize Lecture', 'Generate Quiz', 'Doubt Solver'].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => runCopilotChip(chip)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                        copilotPrompt === chip ? 'pearl-pill-btn' : 'dark-capsule-btn'
                      }`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-xs leading-relaxed text-[#E9D5FF]">
                  {copilotLoading ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Generating preview...
                    </span>
                  ) : (
                    copilotReply
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSectionChange('tutor')}
                className="pearl-pill-btn mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Open Full Multilingual Tutor
              </button>
            </GlassCard>
          </div>

          {/* Explore Skill Categories Section */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold tracking-widest text-pink-300 uppercase">
                  Prove Beyond Degrees
                </span>
                <h3 className="font-display text-xl font-extrabold text-white">
                  Explore Skill Categories
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedChallengeId(null);
                  onSectionChange('challenges');
                }}
                className="text-xs font-semibold text-indigo-300 hover:text-white"
              >
                View all {CHALLENGES.length} challenges →
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {SKILL_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.id];
                const available = CHALLENGES.filter((c) => c.skillCategory === cat.id);
                const catSummary = skillProfile?.categorySummaries[cat.id];
                return (
                  <GlassCard key={cat.id} hover className="flex flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${cat.gradientClass} text-white`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="dark-capsule-btn rounded-full px-3 py-1 text-xs font-semibold">
                          {available.length} Challenges
                        </span>
                      </div>
                      <h4 className="mt-4 font-display text-lg font-bold text-white">
                        {cat.name}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#C4B5FD]">
                        {cat.description}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-white/10 pt-4">
                      <div className="mb-3 flex justify-between text-xs">
                        <span className="text-[#C4B5FD]">Progress</span>
                        <span className="font-bold text-white">
                          {catSummary
                            ? `${catSummary.completedChallengesCount}/${available.length} • ${catSummary.overallScore}/100`
                            : `0/${available.length} completed`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => exploreCategory(cat.id)}
                        className="pearl-pill-btn inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-bold"
                      >
                        Explore Challenges
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== SECTION: PRACTICAL CHALLENGES ==================== */}
      {section === 'challenges' && (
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
          onAskTutorAboutChallenge={(cid) => {
            setTutorChallengeId(cid);
            onSectionChange('tutor');
          }}
          onViewSkillProfile={() => onSectionChange('skill-profile')}
          preferDemoMode={settings.preferDemoMode}
          apiHealth={apiHealth}
        />
      )}

      {/* ==================== SECTION: SKILL IDENTITY PROFILE ==================== */}
      {section === 'skill-profile' && (
        <StudentSkillProfile
          student={activeStudent}
          skillProfile={skillProfile}
          submissions={submissions}
          evaluations={evaluations}
          onGoToChallenges={(catId) => {
            setSelectedCategory(catId || 'all');
            setSelectedChallengeId(null);
            onSectionChange('challenges');
          }}
        />
      )}

      {/* ==================== SECTION: MULTILINGUAL AI TUTOR ==================== */}
      {section === 'tutor' && (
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

      {/* ==================== SECTION: SUBMISSIONS ==================== */}
      {section === 'submissions' && (
        <div className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-white">My Submissions</h2>
          {inspectedEval && inspectedSub ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setInspectedEvalId(null)}
                className="dark-capsule-btn rounded-full px-4 py-2 text-xs font-semibold"
              >
                ← Back to Submissions
              </button>
              <EvaluationReport
                evaluation={inspectedEval}
                originalSubmissionText={inspectedSub.answerText}
                onStartNextChallenge={openChallenge}
                onViewSkillProfile={() => onSectionChange('skill-profile')}
              />
            </div>
          ) : studentSubs.length === 0 ? (
            <GlassCard className="p-10 text-center">
              <FileText className="mx-auto h-10 w-10 text-[#C4B5FD]/50" />
              <h3 className="mt-3 font-display text-lg font-bold text-white">
                No Submissions Yet
              </h3>
              <p className="mt-1 text-sm text-[#C4B5FD]">
                Open any challenge to save a draft or submit for AI evaluation.
              </p>
            </GlassCard>
          ) : (
            <div className="space-y-3">
              {studentSubs.map((sub) => {
                const ch = getChallengeById(sub.challengeId);
                const ev = studentEvals.find((e) => e.submissionId === sub.id);
                return (
                  <GlassCard
                    key={sub.id}
                    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold text-white">
                          {ch?.title || sub.challengeId}
                        </span>
                        <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-200">
                          {sub.status}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-[#C4B5FD]">{sub.answerText}</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => openChallenge(sub.challengeId)}
                        className="dark-capsule-btn rounded-full px-3.5 py-1.5 text-xs font-semibold"
                      >
                        Edit / Resubmit
                      </button>
                      {ev && (
                        <button
                          type="button"
                          onClick={() => setInspectedEvalId(ev.id)}
                          className="pearl-pill-btn rounded-full px-3.5 py-1.5 text-xs font-bold"
                        >
                          Report ({ev.overallScore}/100)
                        </button>
                      )}
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== SECTION: SETTINGS ==================== */}
      {section === 'settings' && (
        <div className="max-w-3xl space-y-5">
          <GlassCard className="space-y-4 p-6">
            <h3 className="font-display text-lg font-bold text-white">
              AI Engine &amp; Tutor Preferences
            </h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-white">Server Gemini API</p>
                <p className="text-xs text-[#C4B5FD]">
                  {apiHealth.aiConfigured
                    ? `Live Gemini (${apiHealth.model}) active`
                    : 'Running in Demo Mode'}
                </p>
              </div>
              <CheckCircle2
                className={`h-5 w-5 ${
                  apiHealth.aiConfigured ? 'text-emerald-400' : 'text-amber-400'
                }`}
              />
            </div>

            <label className="flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-sm text-[#E9D5FF]">Force Demo Mode</span>
              <input
                type="checkbox"
                checked={settings.preferDemoMode}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, preferDemoMode: e.target.checked })
                }
                className="h-4 w-4 accent-violet-400"
              />
            </label>

            <div className="flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-sm text-[#E9D5FF]">Default Tutor Language</span>
              <select
                value={settings.tutorDefaultLanguage}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    tutorDefaultLanguage: e.target.value as TutorLanguage,
                  })
                }
                className="rounded-xl border border-white/15 bg-[#1C0C2C] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <option value="en">English</option>
                <option value="bn">বাংলা</option>
                <option value="hi">हिन्दी</option>
              </select>
            </div>
          </GlassCard>

          <GlassCard className="space-y-3 p-6">
            <h3 className="font-display text-base font-bold text-white">
              Demo Data &amp; Storage
            </h3>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onLoadDemoCohort}
                className="pearl-pill-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold"
              >
                <Users className="h-4 w-4" />
                Load Sample Demo Cohort
              </button>
              <button
                type="button"
                onClick={onResetAllData}
                className="inline-flex items-center gap-2 rounded-full border border-rose-400/30 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-200"
              >
                <RotateCcw className="h-4 w-4" />
                Reset All Data
              </button>
            </div>
          </GlassCard>
        </div>
      )}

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
