import {
  ApiHealthStatus,
  Challenge,
  CodeExecutionSummary,
  EvaluationResult,
  StudentProfile,
  TutorLanguage,
  TutorMessage,
} from '../types/edunexus';

export async function fetchApiHealth(): Promise<ApiHealthStatus> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) throw new Error('Health check failed');
    return (await res.json()) as ApiHealthStatus;
  } catch {
    return {
      ok: false,
      aiConfigured: false,
      model: 'gemini-4-hydrogen',
      mode: 'demo',
    };
  }
}

export async function evaluateSubmissionApi(params: {
  challenge: Challenge;
  studentProfile: StudentProfile | null;
  submissionText: string;
  codeExecution?: CodeExecutionSummary;
  preferDemo: boolean;
}): Promise<
  Omit<EvaluationResult, 'id' | 'submissionId' | 'studentId' | 'challengeId' | 'evaluatedAt'>
> {
  const res = await fetch('/api/evaluate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data?.error || 'Evaluation request failed.') as Error & {
      canFallbackToDemo?: boolean;
    };
    err.canFallbackToDemo = Boolean(data?.canFallbackToDemo);
    throw err;
  }
  return data;
}

export async function askTutorApi(params: {
  messages: TutorMessage[];
  language: TutorLanguage;
  studentProfile: StudentProfile | null;
  activeChallenge: Challenge | null;
  preferDemo: boolean;
}): Promise<{
  reply: string;
  language: TutorLanguage;
  isDemoMode: boolean;
  modelUsed: string;
}> {
  const res = await fetch('/api/tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data?.error || 'Tutor request failed.') as Error & {
      canFallbackToDemo?: boolean;
    };
    err.canFallbackToDemo = Boolean(data?.canFallbackToDemo);
    throw err;
  }
  return data;
}
