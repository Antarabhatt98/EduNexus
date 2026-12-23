import {
  AggregatedSkillProfile,
  AppSettings,
  CategorySkillSummary,
  EvaluationResult,
  RubricDimensionMeta,
  SkillCategoryId,
  SkillScores,
  StudentProfile,
  Submission,
  TutorMessage,
} from '../types/edunexus';
import {
  LEGACY_DIMENSION_META,
  SKILL_CATEGORIES,
  getCategoryMeta,
  getChallengeById,
  getChallengeCategory,
} from '../data/challenges';
import { DEMO_EVALUATIONS, DEMO_STUDENTS, DEMO_SUBMISSIONS } from '../data/demoData';

const KEYS = {
  STUDENTS: 'edunexus_students_v1',
  ACTIVE_STUDENT_ID: 'edunexus_active_student_id_v1',
  SUBMISSIONS: 'edunexus_submissions_v1',
  EVALUATIONS: 'edunexus_evaluations_v1',
  TUTOR_MESSAGES: 'edunexus_tutor_messages_v1',
  SETTINGS: 'edunexus_settings_v1',
};

const DEFAULT_SETTINGS: AppSettings = {
  preferDemoMode: false,
  tutorDefaultLanguage: 'en',
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function createId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function loadStudents(): StudentProfile[] {
  return safeParse<StudentProfile[]>(localStorage.getItem(KEYS.STUDENTS), []);
}

export function saveStudents(students: StudentProfile[]): void {
  localStorage.setItem(KEYS.STUDENTS, JSON.stringify(students));
}

export function loadActiveStudentId(): string | null {
  return localStorage.getItem(KEYS.ACTIVE_STUDENT_ID);
}

export function saveActiveStudentId(id: string | null): void {
  if (id) {
    localStorage.setItem(KEYS.ACTIVE_STUDENT_ID, id);
  } else {
    localStorage.removeItem(KEYS.ACTIVE_STUDENT_ID);
  }
}

export function loadSubmissions(): Submission[] {
  return safeParse<Submission[]>(localStorage.getItem(KEYS.SUBMISSIONS), []);
}

export function saveSubmissions(submissions: Submission[]): void {
  localStorage.setItem(KEYS.SUBMISSIONS, JSON.stringify(submissions));
}

export function loadEvaluations(): EvaluationResult[] {
  return safeParse<EvaluationResult[]>(localStorage.getItem(KEYS.EVALUATIONS), []);
}

export function saveEvaluations(evaluations: EvaluationResult[]): void {
  localStorage.setItem(KEYS.EVALUATIONS, JSON.stringify(evaluations));
}

export function loadTutorMessages(): TutorMessage[] {
  return safeParse<TutorMessage[]>(localStorage.getItem(KEYS.TUTOR_MESSAGES), []);
}

export function saveTutorMessages(messages: TutorMessage[]): void {
  localStorage.setItem(KEYS.TUTOR_MESSAGES, JSON.stringify(messages));
}

export function loadSettings(): AppSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...safeParse<Partial<AppSettings>>(localStorage.getItem(KEYS.SETTINGS), {}),
  };
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export function loadDemoCohortData(): {
  students: StudentProfile[];
  submissions: Submission[];
  evaluations: EvaluationResult[];
} {
  const currentStudents = loadStudents();
  const currentSubs = loadSubmissions();
  const currentEvals = loadEvaluations();

  const mergedStudents = [
    ...currentStudents.filter((s) => !s.isDemo),
    ...DEMO_STUDENTS,
  ];
  const mergedSubs = [
    ...currentSubs.filter((s) => !s.id.startsWith('demo-')),
    ...DEMO_SUBMISSIONS,
  ];
  const mergedEvals = [
    ...currentEvals.filter((e) => !e.id.startsWith('demo-')),
    ...DEMO_EVALUATIONS,
  ];

  saveStudents(mergedStudents);
  saveSubmissions(mergedSubs);
  saveEvaluations(mergedEvals);

  return {
    students: mergedStudents,
    submissions: mergedSubs,
    evaluations: mergedEvals,
  };
}

export function clearDemoCohortData(): {
  students: StudentProfile[];
  submissions: Submission[];
  evaluations: EvaluationResult[];
} {
  const students = loadStudents().filter((s) => !s.isDemo);
  const demoStudentIds = new Set(DEMO_STUDENTS.map((s) => s.id));
  const submissions = loadSubmissions().filter(
    (s) => !s.id.startsWith('demo-') && !demoStudentIds.has(s.studentId)
  );
  const evaluations = loadEvaluations().filter(
    (e) => !e.id.startsWith('demo-') && !demoStudentIds.has(e.studentId)
  );

  saveStudents(students);
  saveSubmissions(submissions);
  saveEvaluations(evaluations);

  const activeId = loadActiveStudentId();
  if (activeId && demoStudentIds.has(activeId)) {
    saveActiveStudentId(students[0]?.id || null);
  }

  return { students, submissions, evaluations };
}

export function resetAllEduNexusData(): void {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}

/**
 * Resolves the 5 rubric dimensions that correspond to an evaluation's actual score keys.
 * Preserves full backward-compatibility with evaluations saved before skill categories were added.
 */
export function getEvaluationDimensions(ev: EvaluationResult): RubricDimensionMeta[] {
  const catId = ev.skillCategory || getChallengeCategory(ev.challengeId);
  const catMeta = getCategoryMeta(catId);
  const scoreKeys = Object.keys(ev.scores || {});
  const matchesCat = catMeta.dimensions.every((d) => scoreKeys.includes(d.key));
  if (matchesCat) return catMeta.dimensions;

  const matchesLegacy = LEGACY_DIMENSION_META.every((d) => scoreKeys.includes(d.key));
  if (matchesLegacy) return LEGACY_DIMENSION_META;

  return scoreKeys.map((k, idx) => ({
    key: k,
    label: k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
    short: k.slice(0, 10),
    color: LEGACY_DIMENSION_META[idx % LEGACY_DIMENSION_META.length].color,
  }));
}

function buildCategorySummary(
  categoryId: SkillCategoryId,
  catEvals: EvaluationResult[]
): CategorySkillSummary | null {
  if (catEvals.length === 0) return null;

  const catMeta = getCategoryMeta(categoryId);
  const sorted = [...catEvals].sort(
    (a, b) => new Date(b.evaluatedAt).getTime() - new Date(a.evaluatedAt).getTime()
  );

  // Use the category's canonical dimensions, falling back to mapping legacy keys if needed
  const dimensions = catMeta.dimensions;
  const totals: SkillScores = {};
  dimensions.forEach((d) => {
    totals[d.key] = 0;
  });

  for (const ev of sorted) {
    dimensions.forEach((d) => {
      const direct = ev.scores[d.key];
      if (typeof direct === 'number') {
        totals[d.key] += direct;
      } else {
        // Map legacy evaluation keys safely for pre-update saved submissions
        const legacyFallbackMap: Record<string, number | undefined> = {
          originality: ev.scores.creativity,
          logicalReasoning: ev.scores.criticalThinking,
          feasibility: ev.scores.practicalFeasibility,
          businessUnderstanding: ev.scores.problemSolving,
          strategicThinking: ev.scores.criticalThinking,
          leadership: ev.scores.creativity,
        };
        const mappedVal = legacyFallbackMap[d.key];
        totals[d.key] += typeof mappedVal === 'number' ? mappedVal : ev.overallScore;
      }
    });
  }

  const averageScores: SkillScores = {};
  let sumAll = 0;
  dimensions.forEach((d) => {
    const avg = Math.round(totals[d.key] / sorted.length);
    averageScores[d.key] = avg;
    sumAll += avg;
  });

  const overallScore = Math.round(sumAll / dimensions.length);
  const uniqueChallenges = new Set(sorted.map((e) => e.challengeId));

  return {
    categoryId,
    completedChallengesCount: uniqueChallenges.size,
    evaluationsCount: sorted.length,
    overallScore,
    averageScores,
    dimensions,
    latestSummary: sorted[0].skillSummary,
    evaluations: sorted,
  };
}

export function computeSkillProfile(
  studentId: string,
  evaluations: EvaluationResult[]
): AggregatedSkillProfile | null {
  const studentEvals = evaluations.filter((e) => e.studentId === studentId);
  if (studentEvals.length === 0) return null;

  const uniqueChallenges = new Set(studentEvals.map((e) => e.challengeId));

  const categorySummaries: Record<SkillCategoryId, CategorySkillSummary | null> = {
    technical: null,
    'creative-analytical': null,
    'business-leadership': null,
  };

  for (const cat of SKILL_CATEGORIES) {
    const catEvals = studentEvals.filter(
      (e) => (e.skillCategory || getChallengeCategory(e.challengeId)) === cat.id
    );
    categorySummaries[cat.id] = buildCategorySummary(cat.id, catEvals);
  }

  const latest = [...studentEvals].sort(
    (a, b) => new Date(b.evaluatedAt).getTime() - new Date(a.evaluatedAt).getTime()
  )[0];

  const overallScore = Math.round(
    studentEvals.reduce((acc, ev) => acc + ev.overallScore, 0) / studentEvals.length
  );

  // Keep legacy-compatible 5-key averageScores for general radar if only one category or mixed
  const activeCatIds = SKILL_CATEGORIES.filter((c) => categorySummaries[c.id] !== null);
  const primaryCatSummary =
    activeCatIds.length === 1 ? categorySummaries[activeCatIds[0].id]! : null;

  const averageScores: SkillScores = primaryCatSummary
    ? primaryCatSummary.averageScores
    : {
        creativity:
          categorySummaries['creative-analytical']?.averageScores.creativity ??
          overallScore,
        criticalThinking:
          categorySummaries['creative-analytical']?.averageScores.criticalThinking ??
          overallScore,
        problemSolving:
          categorySummaries['technical']?.averageScores.problemSolving ??
          overallScore,
        practicalFeasibility:
          categorySummaries['business-leadership']?.averageScores.practicalFeasibility ??
          categorySummaries['creative-analytical']?.averageScores.feasibility ??
          overallScore,
        communication:
          categorySummaries['business-leadership']?.averageScores.communication ??
          overallScore,
      };

  const demonstratedCategoriesText = activeCatIds
    .map((c) => c.shortName)
    .join(', ');

  const skillIdentitySummary =
    studentEvals.length === 1 && latest.skillSummary
      ? latest.skillSummary
      : `Demonstrates applied strengths across ${demonstratedCategoriesText} (${uniqueChallenges.size} completed challenge${uniqueChallenges.size > 1 ? 's' : ''}). ${latest.skillSummary}`;

  const demonstratedStrengths = Array.from(
    new Set(studentEvals.flatMap((e) => e.strengths))
  ).slice(0, 6);

  const improvementAreas = Array.from(
    new Set(studentEvals.flatMap((e) => e.improvements))
  ).slice(0, 4);

  const demonstratedSubSkills = Array.from(
    new Set(
      studentEvals
        .map((e) => getChallengeById(e.challengeId)?.subSkill)
        .filter((s): s is string => Boolean(s))
    )
  );

  return {
    studentId,
    completedChallengesCount: uniqueChallenges.size,
    averageScores,
    overallScore,
    skillIdentitySummary,
    demonstratedStrengths,
    improvementAreas,
    categorySummaries,
    demonstratedSubSkills,
    updatedAt: latest.evaluatedAt,
  };
}
