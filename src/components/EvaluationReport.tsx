import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  FileText,
  Info,
  Lightbulb,
  Quote,
  Sparkles,
  Terminal,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { getCategoryMeta, getChallengeById, getChallengeCategory } from '../data/challenges';
import { EvaluationResult } from '../types/edunexus';
import { getEvaluationDimensions } from '../utils/storage';
import { GlassCard } from './GlassCard';
import { SkillRadarChart } from './SkillRadarChart';

interface EvaluationReportProps {
  evaluation: EvaluationResult;
  originalSubmissionText: string;
  onStartNextChallenge?: (challengeId: string) => void;
  onViewSkillProfile?: () => void;
  viewerMode?: 'student' | 'ceo';
}

export const EvaluationReport: React.FC<EvaluationReportProps> = ({
  evaluation,
  originalSubmissionText,
  onStartNextChallenge,
  onViewSkillProfile,
  viewerMode = 'student',
}) => {
  const [showOriginal, setShowOriginal] = useState(true);
  const challenge = getChallengeById(evaluation.challengeId);
  const nextChallenge = getChallengeById(evaluation.suggestedNextChallengeId);
  const categoryId = evaluation.skillCategory || getChallengeCategory(evaluation.challengeId);
  const categoryMeta = getCategoryMeta(categoryId);
  const dimensions = getEvaluationDimensions(evaluation);

  return (
    <div className="space-y-6">
      {evaluation.isDemoMode && (
        <div className="glass-surface-sm flex items-start gap-3 rounded-2xl border-amber-400/30 bg-amber-500/15 p-4 text-amber-100">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div className="text-sm">
            <p className="font-semibold text-white">DEMO MODE — Simulated Evaluation</p>
            <p className="mt-0.5 text-amber-200/90">
              Generated in Demo Mode ({evaluation.modelUsed || 'No live Gemini API key'}). Uses the{' '}
              <span className="font-semibold text-white">{categoryMeta.name}</span> rubric deterministically.
            </p>
          </div>
        </div>
      )}

      {(evaluation.codeReviewMode || challenge?.isCodingChallenge) && (
        <div
          className={`glass-surface-sm flex items-start gap-3 rounded-2xl p-4 ${
            evaluation.codeReviewMode === 'verified-execution' &&
            evaluation.codeExecutionSummary
              ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-100'
              : 'border-indigo-400/30 bg-indigo-500/15 text-indigo-100'
          }`}
        >
          {evaluation.codeReviewMode === 'verified-execution' &&
          evaluation.codeExecutionSummary ? (
            <Terminal className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
          ) : (
            <Code2 className="mt-0.5 h-5 w-5 shrink-0 text-indigo-300" />
          )}
          <div className="w-full text-sm">
            <p className="font-semibold text-white">
              {evaluation.codeReviewMode === 'verified-execution' &&
              evaluation.codeExecutionSummary
                ? `Verified JavaScript Execution (${evaluation.codeExecutionSummary.passedCount}/${evaluation.codeExecutionSummary.totalCount} Automated Test Cases Passed)`
                : 'AI-Based Code & Architecture Review (No Live Code Execution)'}
            </p>
            {evaluation.codeExecutionSummary?.results &&
            evaluation.codeExecutionSummary.results.length > 0 ? (
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {evaluation.codeExecutionSummary.results.map((tc, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 rounded-xl border border-white/10 bg-[#12081B]/60 p-2.5 text-xs"
                  >
                    {tc.passed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    )}
                    <div>
                      <p className="font-semibold text-white">{tc.name}</p>
                      <p className="text-[#C4B5FD]">{tc.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-0.5 text-xs text-indigo-200">
                Reviewed statically by AI for technical correctness, logic, and architecture rather than live runtime execution.
              </p>
            )}
          </div>
        </div>
      )}

      <div className="glass-surface-sm flex items-start gap-3 rounded-2xl border-white/15 bg-white/[0.04] p-4 text-[#C4B5FD]">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-indigo-300" />
        <p className="text-xs leading-relaxed sm:text-sm">
          <span className="font-semibold text-white">Indicative AI Assessment Notice:</span>{' '}
          Scores represent indicative AI assessments under the{' '}
          <span className="font-semibold text-white">{categoryMeta.name}</span> rubric based strictly on submitted work.
        </p>
      </div>

      {evaluation.insufficientEvidenceNote && (
        <div className="glass-surface-sm flex items-start gap-3 rounded-2xl border-rose-400/30 bg-rose-500/15 p-4 text-rose-100">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
          <div className="text-sm">
            <p className="font-semibold text-white">Insufficient Evidence Detected</p>
            <p className="mt-0.5 text-rose-200">{evaluation.insufficientEvidenceNote}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <GlassCard className="p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200">
                  {categoryMeta.name}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  {challenge?.title || evaluation.challengeId}
                </span>
              </div>
              <h3 className="mt-2.5 font-display text-xl font-bold text-white">
                Overall Skill Assessment
              </h3>
            </div>
            <div className="pearl-pill-btn rounded-2xl px-4 py-2 text-right">
              <p className="text-[10px] font-bold uppercase opacity-70">Overall</p>
              <p className="font-display text-2xl font-extrabold leading-none">
                {evaluation.overallScore}
                <span className="text-xs font-semibold opacity-70">/100</span>
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#E9D5FF]">
            {evaluation.overallAssessment}
          </p>

          <div className="mt-5 rounded-2xl border border-violet-400/25 bg-violet-500/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              AI-Generated Skill Summary
            </p>
            <p className="mt-1 text-sm font-medium text-white">
              &ldquo;{evaluation.skillSummary}&rdquo;
            </p>
          </div>

          <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
              Personalised Feedback
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#E9D5FF]">
              {evaluation.personalizedFeedback}
            </p>
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <h4 className="font-display text-base font-bold text-white">
              {categoryMeta.shortName} Skill Radar
            </h4>
            <p className="text-xs text-[#C4B5FD]">Evaluated on category-specific criteria</p>
          </div>
          <SkillRadarChart
            scores={evaluation.scores}
            dimensions={dimensions}
            height={280}
            label="Challenge Score"
          />
          {viewerMode === 'student' && onViewSkillProfile && (
            <button
              onClick={onViewSkillProfile}
              className="pearl-pill-btn mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold"
            >
              View Updated Skill Identity Profile
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </GlassCard>
      </div>

      <div>
        <h4 className="mb-3 font-display text-base font-bold text-white">
          {categoryMeta.name} Scores &amp; Scoring Rationale
        </h4>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {dimensions.map((dim) => {
            const val = evaluation.scores[dim.key] ?? 0;
            const explanation = evaluation.scoreExplanations?.[dim.key] || '';
            return (
              <GlassCard key={dim.key} hover className="flex flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#E9D5FF]">{dim.label}</span>
                    <span
                      className="rounded-lg px-2 py-0.5 text-xs font-bold text-white"
                      style={{ backgroundColor: dim.color }}
                    >
                      {val}
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${val}%`, backgroundColor: dim.color }}
                    />
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#C4B5FD]">{explanation}</p>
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
            <h4 className="font-display text-base font-bold text-white">
              Demonstrated Strengths ({evaluation.strengths.length})
            </h4>
          </div>
          <ul className="mt-4 space-y-3">
            {evaluation.strengths.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-3 text-sm text-emerald-100"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-[#12081B]">
                  {idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center gap-2 text-amber-300">
            <TrendingUp className="h-5 w-5" />
            <h4 className="font-display text-base font-bold text-white">
              Areas for Improvement ({evaluation.improvements.length})
            </h4>
          </div>
          <ul className="mt-4 space-y-3">
            {evaluation.improvements.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-500/10 p-3 text-sm text-amber-100"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-[#12081B]">
                  {idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>

      <GlassCard className="p-6">
        <div className="flex items-center gap-2">
          <Quote className="h-5 w-5 text-pink-400" />
          <h4 className="font-display text-base font-bold text-white">
            Evidence Extracted From Actual Submission
          </h4>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {evaluation.evidence.map((ev, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
            >
              <span className="inline-block rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-violet-200">
                {ev.dimension}
              </span>
              <blockquote className="mt-2 border-l-2 border-pink-400 pl-3 text-sm italic text-white">
                &ldquo;{ev.quote}&rdquo;
              </blockquote>
              <p className="mt-2 text-xs text-[#C4B5FD]">{ev.observation}</p>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard>
        <button
          type="button"
          onClick={() => setShowOriginal((prev) => !prev)}
          className="flex w-full items-center justify-between px-6 py-4 text-left"
        >
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-[#C4B5FD]" />
            <div>
              <h4 className="font-display text-sm font-bold text-white">
                Original Student Submission (Reviewer Evidence)
              </h4>
              <p className="text-xs text-[#C4B5FD]">
                Preserved verbatim so reviewers can inspect the raw answer.
              </p>
            </div>
          </div>
          {showOriginal ? (
            <ChevronUp className="h-5 w-5 text-[#C4B5FD]" />
          ) : (
            <ChevronDown className="h-5 w-5 text-[#C4B5FD]" />
          )}
        </button>
        {showOriginal && (
          <div className="border-t border-white/10 px-6 py-4">
            <pre className="whitespace-pre-wrap rounded-2xl bg-[#12081B]/70 p-4 font-sans text-sm leading-relaxed text-[#E9D5FF]">
              {originalSubmissionText}
            </pre>
          </div>
        )}
      </GlassCard>

      {viewerMode === 'student' && nextChallenge && onStartNextChallenge && (
        <GlassCard className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <Lightbulb className="h-4 w-4" />
              Recommended Next Challenge
            </div>
            <h4 className="mt-1 font-display text-lg font-bold text-white">
              {nextChallenge.title}
            </h4>
            <p className="mt-1 text-sm text-[#C4B5FD]">{evaluation.suggestedNextReason}</p>
          </div>
          <button
            onClick={() => onStartNextChallenge(nextChallenge.id)}
            className="pearl-pill-btn inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
          >
            Open Challenge
            <ArrowRight className="h-4 w-4" />
          </button>
        </GlassCard>
      )}
    </div>
  );
};
