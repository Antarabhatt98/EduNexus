import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BrainCircuit,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Cpu,
  FileText,
  GraduationCap,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { SKILL_CATEGORIES, getChallengeById } from '../data/challenges';
import {
  AggregatedSkillProfile,
  EvaluationResult,
  SkillCategoryId,
  StudentProfile,
  Submission,
} from '../types/edunexus';
import { GlassCard } from './GlassCard';
import { SkillRadarChart } from './SkillRadarChart';

interface StudentSkillProfileProps {
  student: StudentProfile;
  skillProfile: AggregatedSkillProfile | null;
  submissions: Submission[];
  evaluations: EvaluationResult[];
  onGoToChallenges: (categoryId?: SkillCategoryId) => void;
}

const CATEGORY_ICONS: Record<SkillCategoryId, React.ComponentType<{ className?: string }>> = {
  technical: Cpu,
  'creative-analytical': BrainCircuit,
  'business-leadership': Briefcase,
};

export const StudentSkillProfile: React.FC<StudentSkillProfileProps> = ({
  student,
  skillProfile,
  submissions,
  evaluations,
  onGoToChallenges,
}) => {
  const [expandedEvalId, setExpandedEvalId] = useState<string | null>(null);

  const studentEvals = evaluations
    .filter((e) => e.studentId === student.id)
    .sort((a, b) => new Date(b.evaluatedAt).getTime() - new Date(a.evaluatedAt).getTime());

  if (!skillProfile || studentEvals.length === 0) {
    return (
      <GlassCard className="p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-indigo-300">
          <Award className="h-7 w-7" />
        </div>
        <h3 className="mt-4 font-display text-xl font-bold text-white">
          Your Skill Identity Awaits Your First Challenge
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#C4B5FD]">
          Solve challenges across Technical, Creative &amp; Analytical, or Business &amp; Leadership categories to generate your evidence-based Skill Profile. No scores are invented before you submit work.
        </p>
        <button
          onClick={() => onGoToChallenges()}
          className="pearl-pill-btn mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
        >
          <Compass className="h-4 w-4" />
          Explore Skill Categories
        </button>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      <GlassCard className="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-xs font-bold uppercase tracking-widest text-violet-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              MY SKILL IDENTITY
            </div>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
              {student.name}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#C4B5FD] sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="h-4 w-4 text-indigo-300" />
                {student.educationLevel} • {student.institution}
              </span>
              <span>•</span>
              <span>
                {skillProfile.completedChallengesCount} Challenge
                {skillProfile.completedChallengesCount > 1 ? 's' : ''} Completed
              </span>
            </div>

            <blockquote className="mt-5 rounded-2xl border border-white/15 bg-white/[0.05] p-4 text-sm leading-relaxed text-[#E9D5FF]">
              &ldquo;{skillProfile.skillIdentitySummary}&rdquo;
            </blockquote>

            {skillProfile.demonstratedSubSkills.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {skillProfile.demonstratedSubSkills.map((sub) => (
                  <span
                    key={sub}
                    className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-200"
                  >
                    ✓ {sub}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex shrink-0 flex-col items-center justify-center rounded-3xl border border-white/15 bg-white/[0.06] px-8 py-6 text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
              Overall Skill Index
            </span>
            <span className="mt-1 font-display text-5xl font-extrabold text-amber-300">
              {skillProfile.overallScore}
            </span>
            <span className="mt-1 text-xs text-[#C4B5FD]">out of 100 (indicative)</span>
          </div>
        </div>
      </GlassCard>

      <div className="space-y-4">
        <div>
          <h3 className="font-display text-xl font-bold text-white">
            Skill Profile by Category
          </h3>
          <p className="text-xs text-[#C4B5FD]">
            Categories display only real evaluation evidence from challenges you have completed.
          </p>
        </div>

        <div className="space-y-5">
          {SKILL_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const summary = skillProfile.categorySummaries[cat.id];

            if (!summary) {
              return (
                <GlassCard
                  key={cat.id}
                  className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-[#C4B5FD]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-display text-base font-bold text-white">
                        {cat.name}
                      </h4>
                      <p className="mt-0.5 text-xs text-[#C4B5FD]">
                        No challenges evaluated in this category yet. Scores are never fabricated without evidence.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onGoToChallenges(cat.id)}
                    className="dark-capsule-btn inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                  >
                    Explore {cat.shortName} Challenges
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </GlassCard>
              );
            }

            return (
              <GlassCard key={cat.id} className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${cat.gradientClass} text-white`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-display text-lg font-bold text-white">
                        {cat.name}
                      </h4>
                      <p className="text-xs text-[#C4B5FD]">
                        {summary.completedChallengesCount} challenge
                        {summary.completedChallengesCount > 1 ? 's' : ''} evaluated
                      </p>
                    </div>
                  </div>
                  <span className="pearl-pill-btn rounded-full px-3.5 py-1.5 font-display text-xs font-bold">
                    Category Score: {summary.overallScore}/100
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <SkillRadarChart
                      scores={summary.averageScores}
                      dimensions={summary.dimensions}
                      height={270}
                      label={cat.shortName}
                    />
                  </div>
                  <div className="space-y-3 lg:col-span-7">
                    {summary.dimensions.map((dim) => {
                      const val = summary.averageScores[dim.key] ?? 0;
                      return (
                        <div key={dim.key}>
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className="font-semibold text-[#E9D5FF]">{dim.label}</span>
                            <span className="font-display font-bold text-white">
                              {val} / 100
                            </span>
                          </div>
                          <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${val}%`, backgroundColor: dim.color }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 space-y-2.5 border-t border-white/10 pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#C4B5FD]">
                    Completed Challenges in {cat.name}
                  </p>
                  {summary.evaluations.map((ev) => {
                    const ch = getChallengeById(ev.challengeId);
                    const sub = submissions.find((s) => s.id === ev.submissionId);
                    const isOpen = expandedEvalId === ev.id;
                    return (
                      <div
                        key={ev.id}
                        className="rounded-2xl border border-white/10 bg-white/[0.04]"
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedEvalId(isOpen ? null : ev.id)}
                          className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-left"
                        >
                          <div>
                            <span className="font-display text-sm font-bold text-white">
                              {ch?.title || ev.challengeId}
                            </span>
                            <p className="mt-0.5 text-xs text-[#C4B5FD]">
                              Score: {ev.overallScore}/100
                            </p>
                          </div>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 text-[#C4B5FD]" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-[#C4B5FD]" />
                          )}
                        </button>

                        {isOpen && (
                          <div className="space-y-3 border-t border-white/10 px-4 py-4">
                            <p className="text-sm text-[#E9D5FF]">{ev.personalizedFeedback}</p>
                            <div>
                              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C4B5FD]">
                                <FileText className="h-3.5 w-3.5" />
                                Original Submission
                              </p>
                              <pre className="mt-1.5 whitespace-pre-wrap rounded-xl bg-[#12081B]/70 p-3 font-sans text-xs text-[#E9D5FF]">
                                {sub?.answerText || 'Original submission text unavailable.'}
                              </pre>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <GlassCard className="p-6">
          <div className="flex items-center gap-2 text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
            <h3 className="font-display text-base font-bold text-white">
              Demonstrated Strengths
            </h3>
          </div>
          <ul className="mt-4 space-y-2.5">
            {skillProfile.demonstratedStrengths.map((s, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-100"
              >
                {s}
              </li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center gap-2 text-amber-300">
            <TrendingUp className="h-5 w-5" />
            <h3 className="font-display text-base font-bold text-white">
              Growth &amp; Improvement Areas
            </h3>
          </div>
          <ul className="mt-4 space-y-2.5">
            {skillProfile.improvementAreas.map((imp, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-amber-400/20 bg-amber-500/10 px-3.5 py-2.5 text-sm text-amber-100"
              >
                {imp}
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>
    </div>
  );
};
