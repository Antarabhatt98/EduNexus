export type AppMode = 'landing' | 'student' | 'ceo';

export type StudentTab =
  | 'dashboard'
  | 'challenges'
  | 'skill-profile'
  | 'tutor'
  | 'submissions'
  | 'settings';

export type CeoTab =
  | 'overview'
  | 'discover'
  | 'analytics'
  | 'profiles'
  | 'settings';

export type TutorLanguage = 'en' | 'bn' | 'hi';

export type SkillCategoryId =
  | 'technical'
  | 'creative-analytical'
  | 'business-leadership';

export interface RubricDimensionMeta {
  key: string;
  label: string;
  short: string;
  color: string;
}

export interface SkillCategoryMeta {
  id: SkillCategoryId;
  name: string;
  shortName: string;
  description: string;
  subSkills: string[];
  accentColor: string;
  badgeClass: string;
  gradientClass: string;
  dimensions: RubricDimensionMeta[];
}

export type SkillScores = Record<string, number>;

export type SkillDimensionKey = string;

export interface StudentProfile {
  id: string;
  name: string;
  educationLevel: string;
  institution: string;
  interests: string[];
  bio: string;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface CodingTestCase {
  id: string;
  name: string;
  inputDescription: string;
  expectedDescription: string;
  inputArgs: unknown[];
  expectedOutput: unknown;
}

export interface Challenge {
  id: string;
  skillCategory: SkillCategoryId;
  title: string;
  category: string;
  subSkill: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string;
  description: string;
  scenario: string;
  task: string;
  problemStatement: string;
  expectedOutcome: string;
  evaluationCriteria: string[];
  guidingPrompts: string[];
  isCodingChallenge?: boolean;
  starterCode?: string;
  entryFunctionName?: string;
  testCases?: CodingTestCase[];
}

export interface CodeTestCaseResult {
  name: string;
  passed: boolean;
  message: string;
}

export interface CodeExecutionSummary {
  mode: 'verified-execution' | 'ai-code-review';
  passedCount: number;
  totalCount: number;
  results: CodeTestCaseResult[];
}

export interface Submission {
  id: string;
  studentId: string;
  challengeId: string;
  answerText: string;
  status: 'draft' | 'evaluated';
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  codeExecution?: CodeExecutionSummary;
}

export interface EvidenceItem {
  quote: string;
  observation: string;
  dimension: string;
}

export interface EvaluationResult {
  id: string;
  submissionId: string;
  studentId: string;
  challengeId: string;
  skillCategory?: SkillCategoryId;
  evaluatedAt: string;
  isDemoMode: boolean;
  modelUsed?: string;
  overallAssessment: string;
  overallScore: number;
  scores: SkillScores;
  scoreExplanations: Record<string, string>;
  strengths: string[];
  improvements: string[];
  evidence: EvidenceItem[];
  insufficientEvidenceNote?: string;
  personalizedFeedback: string;
  suggestedNextChallengeId: string;
  suggestedNextReason: string;
  skillSummary: string;
  codeReviewMode?: 'verified-execution' | 'ai-code-review';
  codeExecutionSummary?: CodeExecutionSummary;
}

export interface CategorySkillSummary {
  categoryId: SkillCategoryId;
  completedChallengesCount: number;
  evaluationsCount: number;
  overallScore: number;
  averageScores: SkillScores;
  dimensions: RubricDimensionMeta[];
  latestSummary: string;
  evaluations: EvaluationResult[];
}

export interface AggregatedSkillProfile {
  studentId: string;
  completedChallengesCount: number;
  averageScores: SkillScores;
  overallScore: number;
  skillIdentitySummary: string;
  demonstratedStrengths: string[];
  improvementAreas: string[];
  categorySummaries: Record<SkillCategoryId, CategorySkillSummary | null>;
  demonstratedSubSkills: string[];
  updatedAt: string;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: TutorLanguage;
  timestamp: string;
  isDemoMode?: boolean;
  challengeId?: string;
}

export interface AppSettings {
  preferDemoMode: boolean;
  tutorDefaultLanguage: TutorLanguage;
}

export interface ApiHealthStatus {
  ok: boolean;
  aiConfigured: boolean;
  model: string;
  mode: 'live' | 'demo';
}
