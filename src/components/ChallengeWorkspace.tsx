import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BrainCircuit,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  FileCheck2,
  Loader2,
  MessageSquare,
  Play,
  Save,
  Send,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import {
  CHALLENGES,
  SKILL_CATEGORIES,
  getCategoryMeta,
  getChallengeById,
} from '../data/challenges';
import { evaluateSubmissionApi } from '../services/api';
import {
  ApiHealthStatus,
  Challenge,
  CodeExecutionSummary,
  CodeTestCaseResult,
  EvaluationResult,
  SkillCategoryId,
  StudentProfile,
  Submission,
} from '../types/edunexus';
import { createId } from '../utils/storage';
import { EvaluationReport } from './EvaluationReport';
import { GlassCard } from './GlassCard';

interface ChallengeWorkspaceProps {
  student: StudentProfile;
  submissions: Submission[];
  evaluations: EvaluationResult[];
  selectedChallengeId: string | null;
  selectedCategory: SkillCategoryId | 'all';
  onSelectCategory: (cat: SkillCategoryId | 'all') => void;
  onSelectChallenge: (id: string | null) => void;
  onSaveDraft: (submission: Submission) => void;
  onCompleteEvaluation: (submission: Submission, evaluation: EvaluationResult) => void;
  onAskTutorAboutChallenge: (challengeId: string) => void;
  onViewSkillProfile: () => void;
  preferDemoMode: boolean;
  apiHealth: ApiHealthStatus;
}

const CATEGORY_ICONS: Record<SkillCategoryId, React.ComponentType<{ className?: string }>> = {
  technical: Cpu,
  'creative-analytical': BrainCircuit,
  'business-leadership': Briefcase,
};

function runJavascriptTestCases(code: string, challenge: Challenge): CodeExecutionSummary {
  if (!challenge.testCases || !challenge.entryFunctionName) {
    return {
      mode: 'ai-code-review',
      passedCount: 0,
      totalCount: 0,
      results: [],
    };
  }

  const results: CodeTestCaseResult[] = [];
  let fn: ((...args: unknown[]) => unknown) | null = null;

  try {
    const factory = new Function(
      `${code}\n;return typeof ${challenge.entryFunctionName} === "function" ? ${challenge.entryFunctionName} : null;`
    );
    const candidate = factory();
    if (typeof candidate === 'function') {
      fn = candidate as (...args: unknown[]) => unknown;
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Syntax error';
    return {
      mode: 'verified-execution',
      passedCount: 0,
      totalCount: challenge.testCases.length,
      results: challenge.testCases.map((tc) => ({
        name: tc.name,
        passed: false,
        message: `Compile/syntax error: ${msg}`,
      })),
    };
  }

  if (!fn) {
    return {
      mode: 'ai-code-review',
      passedCount: 0,
      totalCount: challenge.testCases.length,
      results: challenge.testCases.map((tc) => ({
        name: tc.name,
        passed: false,
        message: `Function "${challenge.entryFunctionName}" not found — will be evaluated via AI-based code review.`,
      })),
    };
  }

  for (const tc of challenge.testCases) {
    try {
      const clonedArgs = JSON.parse(JSON.stringify(tc.inputArgs)) as unknown[];
      const actual = fn(...clonedArgs);
      const passed = JSON.stringify(actual) === JSON.stringify(tc.expectedOutput);
      results.push({
        name: tc.name,
        passed,
        message: passed
          ? `Returned ${JSON.stringify(actual)}`
          : `Expected ${JSON.stringify(tc.expectedOutput)}, got ${JSON.stringify(actual)}`,
      });
    } catch (err) {
      results.push({
        name: tc.name,
        passed: false,
        message: `Runtime error: ${err instanceof Error ? err.message : 'Unknown error'}`,
      });
    }
  }

  return {
    mode: 'verified-execution',
    passedCount: results.filter((r) => r.passed).length,
    totalCount: results.length,
    results,
  };
}

export const ChallengeWorkspace: React.FC<ChallengeWorkspaceProps> = ({
  student,
  submissions,
  evaluations,
  selectedChallengeId,
  selectedCategory,
  onSelectCategory,
  onSelectChallenge,
  onSaveDraft,
  onCompleteEvaluation,
  onAskTutorAboutChallenge,
  onViewSkillProfile,
  preferDemoMode,
  apiHealth,
}) => {
  const activeChallenge: Challenge | undefined = selectedChallengeId
    ? getChallengeById(selectedChallengeId)
    : undefined;

  const [answerText, setAnswerText] = useState('');
  const [draftSavedMsg, setDraftSavedMsg] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<{ message: string; canFallback: boolean } | null>(
    null
  );
  const [codeTestResult, setCodeTestResult] = useState<CodeExecutionSummary | null>(null);
  const [latestEvaluation, setLatestEvaluation] = useState<{
    evalResult: EvaluationResult;
    submissionText: string;
  } | null>(null);

  useEffect(() => {
    if (!activeChallenge) {
      setLatestEvaluation(null);
      setEvalError(null);
      setCodeTestResult(null);
      return;
    }
    const existingSub = submissions.find(
      (s) => s.studentId === student.id && s.challengeId === activeChallenge.id
    );
    setAnswerText(existingSub?.answerText || activeChallenge.starterCode || '');
    setDraftSavedMsg('');
    setEvalError(null);
    setCodeTestResult(existingSub?.codeExecution || null);

    const existingEval = evaluations
      .filter((e) => e.studentId === student.id && e.challengeId === activeChallenge.id)
      .sort((a, b) => new Date(b.evaluatedAt).getTime() - new Date(a.evaluatedAt).getTime())[0];

    if (existingEval && existingSub?.status === 'evaluated') {
      setLatestEvaluation({
        evalResult: existingEval,
        submissionText: existingSub.answerText,
      });
    } else {
      setLatestEvaluation(null);
    }
  }, [activeChallenge?.id, student.id]);

  const handleRunTests = () => {
    if (!activeChallenge || !activeChallenge.testCases) return;
    const summary = runJavascriptTestCases(answerText, activeChallenge);
    setCodeTestResult(summary);
  };

  const handleSaveDraft = () => {
    if (!activeChallenge) return;
    const now = new Date().toISOString();
    const existingSub = submissions.find(
      (s) => s.studentId === student.id && s.challengeId === activeChallenge.id
    );
    const sub: Submission = {
      id: existingSub?.id || createId('sub'),
      studentId: student.id,
      challengeId: activeChallenge.id,
      answerText,
      status: existingSub?.status === 'evaluated' ? 'evaluated' : 'draft',
      createdAt: existingSub?.createdAt || now,
      updatedAt: now,
      submittedAt: existingSub?.submittedAt,
      codeExecution: codeTestResult || undefined,
    };
    onSaveDraft(sub);
    setDraftSavedMsg('Draft saved locally.');
    setTimeout(() => setDraftSavedMsg(''), 2500);
  };

  const runEvaluation = async (forceDemo = false) => {
    if (!activeChallenge) return;
    const trimmed = answerText.trim();
    if (trimmed.length < 15) {
      setEvalError({
        message: 'Please write at least a brief, thoughtful solution (15+ characters) before submitting.',
        canFallback: false,
      });
      return;
    }

    setIsEvaluating(true);
    setEvalError(null);

    let executionSummary: CodeExecutionSummary | undefined = codeTestResult || undefined;
    if (activeChallenge.isCodingChallenge && activeChallenge.testCases) {
      executionSummary = runJavascriptTestCases(trimmed, activeChallenge);
      setCodeTestResult(executionSummary);
    } else if (activeChallenge.isCodingChallenge) {
      executionSummary = {
        mode: 'ai-code-review',
        passedCount: 0,
        totalCount: 0,
        results: [],
      };
    }

    try {
      const result = await evaluateSubmissionApi({
        challenge: activeChallenge,
        studentProfile: student,
        submissionText: trimmed,
        codeExecution: executionSummary,
        preferDemo: forceDemo || preferDemoMode,
      });

      const now = new Date().toISOString();
      const existingSub = submissions.find(
        (s) => s.studentId === student.id && s.challengeId === activeChallenge.id
      );

      const submission: Submission = {
        id: existingSub?.id || createId('sub'),
        studentId: student.id,
        challengeId: activeChallenge.id,
        answerText: trimmed,
        status: 'evaluated',
        createdAt: existingSub?.createdAt || now,
        updatedAt: now,
        submittedAt: now,
        codeExecution: executionSummary,
      };

      const fullEval: EvaluationResult = {
        id: createId('eval'),
        submissionId: submission.id,
        studentId: student.id,
        challengeId: activeChallenge.id,
        skillCategory: activeChallenge.skillCategory,
        evaluatedAt: now,
        ...result,
      };

      onCompleteEvaluation(submission, fullEval);
      setLatestEvaluation({
        evalResult: fullEval,
        submissionText: trimmed,
      });
    } catch (err) {
      const error = err as Error & { canFallbackToDemo?: boolean };
      setEvalError({
        message: error.message || 'Evaluation failed.',
        canFallback: Boolean(error.canFallbackToDemo),
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  if (!activeChallenge) {
    const visibleChallenges =
      selectedCategory === 'all'
        ? CHALLENGES
        : CHALLENGES.filter((c) => c.skillCategory === selectedCategory);

    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              Explore Skill Categories &amp; Challenges
            </h2>
            <p className="mt-1 text-sm text-[#C4B5FD]">
              Select a skill category to discover practical challenges evaluated with dedicated category rubrics.
            </p>
          </div>
          <span
            className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              !preferDemoMode && apiHealth.aiConfigured
                ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                : 'border-amber-400/30 bg-amber-500/15 text-amber-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {!preferDemoMode && apiHealth.aiConfigured
              ? 'Evaluated by Live Gemini AI'
              : 'Evaluated in Demo AI Mode'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {SKILL_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const count = CHALLENGES.filter((c) => c.skillCategory === cat.id).length;
            const completedInCat = new Set(
              evaluations
                .filter(
                  (e) =>
                    e.studentId === student.id &&
                    (e.skillCategory || getChallengeById(e.challengeId)?.skillCategory) ===
                      cat.id
                )
                .map((e) => e.challengeId)
            ).size;
            const isSelected = selectedCategory === cat.id;

            return (
              <GlassCard
                key={cat.id}
                hover
                onClick={() => onSelectCategory(isSelected ? 'all' : cat.id)}
                className={`flex flex-col justify-between p-5 text-left ${
                  isSelected ? 'border-violet-400/60 bg-white/10 ring-1 ring-violet-400/40' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${cat.gradientClass} text-white`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="dark-capsule-btn rounded-full px-2.5 py-1 text-xs font-semibold">
                      {count} challenges
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-white">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#C4B5FD]">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs font-semibold">
                  <span className="text-[#C4B5FD]">
                    {completedInCat}/{count} completed
                  </span>
                  <span className="text-amber-300">
                    {isSelected ? 'Showing Category ✓' : 'Filter Category →'}
                  </span>
                </div>
              </GlassCard>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedCategory === 'all' ? 'pearl-pill-btn' : 'dark-capsule-btn'
            }`}
          >
            All Categories ({CHALLENGES.length})
          </button>
          {SKILL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === cat.id ? 'pearl-pill-btn' : 'dark-capsule-btn'
              }`}
            >
              {cat.name} ({CHALLENGES.filter((c) => c.skillCategory === cat.id).length})
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleChallenges.map((challenge) => {
            const sub = submissions.find(
              (s) => s.studentId === student.id && s.challengeId === challenge.id
            );
            const ev = evaluations.find(
              (e) => e.studentId === student.id && e.challengeId === challenge.id
            );
            const catMeta = getCategoryMeta(challenge.skillCategory);

            return (
              <GlassCard
                key={challenge.id}
                hover
                className="flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-bold text-violet-200">
                      {catMeta.shortName}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-medium text-[#C4B5FD]">
                      {challenge.difficulty}
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs font-semibold text-pink-300">
                    {challenge.subSkill}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-white">
                    {challenge.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#C4B5FD]">
                    {challenge.description}
                  </p>

                  {challenge.isCodingChallenge && (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-200">
                      <Code2 className="h-3.5 w-3.5" />
                      {challenge.testCases
                        ? 'Includes Live JS Test Runner'
                        : 'AI-Based Code Review'}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {challenge.evaluationCriteria.slice(0, 4).map((c) => (
                      <span
                        key={c}
                        className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#C4B5FD]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <div className="flex items-center justify-between text-xs text-[#C4B5FD]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {challenge.estimatedTime}
                    </span>
                    {ev ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Evaluated ({ev.overallScore}/100)
                      </span>
                    ) : sub?.status === 'draft' ? (
                      <span className="font-semibold text-amber-300">Draft Saved</span>
                    ) : (
                      <span>Not started</span>
                    )}
                  </div>

                  <button
                    onClick={() => onSelectChallenge(challenge.id)}
                    className="pearl-pill-btn mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold"
                  >
                    {ev ? 'Review / Resubmit Solution' : sub ? 'Continue Draft' : 'Open Challenge'}
                  </button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>
    );
  }

  const activeCategoryMeta = getCategoryMeta(activeChallenge.skillCategory);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => onSelectChallenge(null)}
          className="dark-capsule-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Challenges
        </button>

        <button
          onClick={() => onAskTutorAboutChallenge(activeChallenge.id)}
          className="dark-capsule-btn inline-flex items-center gap-2 rounded-full border-violet-400/30 bg-violet-500/15 px-4 py-2 text-xs font-semibold text-violet-100"
        >
          <MessageSquare className="h-4 w-4" />
          Ask AI Tutor to Explain (EN / বাংলা / हिन्दी)
        </button>
      </div>

      <GlassCard className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-200">
            {activeCategoryMeta.name}
          </span>
          <span className="rounded-full border border-pink-400/30 bg-pink-500/15 px-3 py-1 text-xs font-bold text-pink-200">
            {activeChallenge.subSkill}
          </span>
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
            {activeChallenge.difficulty}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-[#C4B5FD]">
            <Clock className="h-3.5 w-3.5" />
            {activeChallenge.estimatedTime}
          </span>
        </div>

        <h2 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
          {activeChallenge.title}
        </h2>
        <p className="mt-2 text-sm text-[#C4B5FD]">{activeChallenge.description}</p>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#C4B5FD]">
              Scenario
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-[#E9D5FF]">
              {activeChallenge.scenario}
            </p>
            <h4 className="mt-4 text-xs font-bold uppercase tracking-wider text-[#C4B5FD]">
              Problem Statement
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-[#E9D5FF]">
              {activeChallenge.problemStatement}
            </p>
          </div>

          <div className="rounded-2xl border border-indigo-400/20 bg-indigo-500/10 p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-200">
              <Target className="h-4 w-4" />
              Your Task &amp; Expected Outcome
            </h4>
            <p className="mt-1.5 text-sm font-medium text-white">{activeChallenge.task}</p>
            <p className="mt-2 text-sm leading-relaxed text-[#E9D5FF]">
              {activeChallenge.expectedOutcome}
            </p>
            <div className="mt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#C4B5FD]">
                {activeCategoryMeta.name} Evaluation Rubric
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeChallenge.evaluationCriteria.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {activeChallenge.isCodingChallenge && (
          <div className="mt-5 rounded-2xl border border-indigo-400/25 bg-indigo-500/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-200">
                <Code2 className="h-4 w-4" />
                {activeChallenge.testCases
                  ? 'Live In-Browser JavaScript Test Cases Available'
                  : 'AI-Based Code & Architecture Review (No Live Code Execution)'}
              </div>
              {activeChallenge.testCases && (
                <button
                  type="button"
                  onClick={handleRunTests}
                  className="pearl-pill-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold"
                >
                  <Play className="h-3.5 w-3.5" />
                  Run JavaScript Tests
                </button>
              )}
            </div>

            {activeChallenge.testCases && (
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {activeChallenge.testCases.map((tc, idx) => {
                  const res = codeTestResult?.results[idx];
                  return (
                    <div
                      key={tc.id}
                      className="rounded-xl border border-white/10 bg-[#12081B]/70 p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-semibold text-white">Test {idx + 1}</span>
                        {res &&
                          (res.passed ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-400" />
                          ))}
                      </div>
                      <p className="mt-1 text-[#C4B5FD]">{tc.name}</p>
                      <p className="mt-1 font-mono text-[10px] text-indigo-300">
                        Expected: {tc.expectedDescription}
                      </p>
                      {res && (
                        <p
                          className={`mt-1 font-medium ${
                            res.passed ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {res.message}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-bold text-white">
              {activeChallenge.isCodingChallenge
                ? 'Your Code / Technical Solution'
                : 'Your Practical Solution'}
            </label>
            <span className="text-xs text-[#C4B5FD]">
              {answerText.trim() ? answerText.trim().split(/\s+/).length : 0} words • Evaluated with {activeCategoryMeta.name} rubric
            </span>
          </div>

          <textarea
            rows={activeChallenge.isCodingChallenge ? 10 : 8}
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            placeholder="Write your practical, structured solution here..."
            className={`mt-2 w-full rounded-2xl border border-white/15 bg-[#12081B]/65 p-4 text-sm leading-relaxed text-white placeholder-[#C4B5FD]/50 outline-none focus:border-violet-400 ${
              activeChallenge.isCodingChallenge ? 'font-mono text-xs sm:text-sm' : ''
            }`}
          />

          {evalError && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/30 bg-rose-500/15 p-3.5 text-xs text-rose-100">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                <span>{evalError.message}</span>
              </div>
              {evalError.canFallback && (
                <button
                  type="button"
                  onClick={() => runEvaluation(true)}
                  className="pearl-pill-btn rounded-full px-3 py-1 font-bold"
                >
                  Run in Demo Mode
                </button>
              )}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isEvaluating}
                className="dark-capsule-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                Save Draft
              </button>
              {draftSavedMsg && (
                <span className="text-xs font-medium text-emerald-300">{draftSavedMsg}</span>
              )}
            </div>

            <button
              type="button"
              onClick={() => runEvaluation(false)}
              disabled={isEvaluating}
              className="pearl-pill-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold disabled:opacity-60 sm:text-sm"
            >
              {isEvaluating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Evaluating...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Submit for AI Evaluation
                </>
              )}
            </button>
          </div>
        </div>
      </GlassCard>

      {latestEvaluation && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-amber-300" />
            <h3 className="font-display text-xl font-bold text-white">
              AI Skill Evaluation Result
            </h3>
          </div>
          <EvaluationReport
            evaluation={latestEvaluation.evalResult}
            originalSubmissionText={latestEvaluation.submissionText}
            onStartNextChallenge={(nextId) => onSelectChallenge(nextId)}
            onViewSkillProfile={onViewSkillProfile}
            viewerMode="student"
          />
        </div>
      )}
    </div>
  );
};
