import React, { useEffect, useMemo, useState } from 'react';
import { CeoDashboard, CeoWorkspaceSection } from './components/CeoDashboard';
import { AmbientMeshBackground } from './components/GlassCard';
import { HeroSection } from './components/HeroSection';
import { WorkspaceRole } from './components/ModeSwitcher';
import { StudentDashboard, StudentWorkspaceSection } from './components/StudentDashboard';
import { WorkspaceShell } from './components/WorkspaceShell';
import { fetchApiHealth } from './services/api';
import {
  ApiHealthStatus,
  AppSettings,
  EvaluationResult,
  StudentProfile,
  Submission,
  TutorMessage,
} from './types/edunexus';
import {
  clearDemoCohortData,
  computeSkillProfile,
  createId,
  loadActiveStudentId,
  loadDemoCohortData,
  loadEvaluations,
  loadSettings,
  loadStudents,
  loadSubmissions,
  loadTutorMessages,
  resetAllEduNexusData,
  saveActiveStudentId,
  saveEvaluations,
  saveSettings,
  saveStudents,
  saveSubmissions,
  saveTutorMessages,
} from './utils/storage';

export function App() {
  const [view, setView] = useState<'landing' | 'workspace'>('landing');
  const [role, setRole] = useState<WorkspaceRole>('ceo');
  const [ceoSection, setCeoSection] = useState<CeoWorkspaceSection>('command');
  const [studentSection, setStudentSection] =
    useState<StudentWorkspaceSection>('campus-overview');

  const [students, setStudents] = useState<StudentProfile[]>(() => loadStudents());
  const [activeStudentId, setActiveStudentId] = useState<string | null>(() => {
    const saved = loadActiveStudentId();
    const list = loadStudents();
    if (saved && list.some((s) => s.id === saved)) return saved;
    return list[0]?.id || null;
  });
  const [submissions, setSubmissions] = useState<Submission[]>(() => loadSubmissions());
  const [evaluations, setEvaluations] = useState<EvaluationResult[]>(() => loadEvaluations());
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>(() => loadTutorMessages());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  const [apiHealth, setApiHealth] = useState<ApiHealthStatus>({
    ok: true,
    aiConfigured: false,
    model: 'gemini-4-hydrogen',
    mode: 'demo',
  });

  useEffect(() => {
    fetchApiHealth().then(setApiHealth);
  }, []);

  const activeStudent = useMemo(
    () => students.find((s) => s.id === activeStudentId) || null,
    [students, activeStudentId]
  );

  const activeSkillProfile = useMemo(() => {
    if (!activeStudent) return null;
    return computeSkillProfile(activeStudent.id, evaluations);
  }, [activeStudent, evaluations]);

  const handleSelectStudent = (id: string) => {
    setActiveStudentId(id);
    saveActiveStudentId(id);
  };

  const handleCreateStudent = (data: {
    name: string;
    educationLevel: string;
    institution: string;
    interests: string[];
    bio: string;
  }) => {
    const now = new Date().toISOString();
    const newStudent: StudentProfile = {
      id: createId('student'),
      ...data,
      createdAt: now,
      updatedAt: now,
      isDemo: false,
    };
    const next = [...students, newStudent];
    setStudents(next);
    saveStudents(next);
    setActiveStudentId(newStudent.id);
    saveActiveStudentId(newStudent.id);
  };

  const handleUpdateStudent = (
    id: string,
    data: {
      name: string;
      educationLevel: string;
      institution: string;
      interests: string[];
      bio: string;
    }
  ) => {
    const now = new Date().toISOString();
    const next = students.map((s) =>
      s.id === id ? { ...s, ...data, updatedAt: now } : s
    );
    setStudents(next);
    saveStudents(next);
  };

  const handleSaveDraft = (submission: Submission) => {
    const exists = submissions.some((s) => s.id === submission.id);
    const next = exists
      ? submissions.map((s) => (s.id === submission.id ? submission : s))
      : [...submissions, submission];
    setSubmissions(next);
    saveSubmissions(next);
  };

  const handleCompleteEvaluation = (
    submission: Submission,
    evaluation: EvaluationResult
  ) => {
    const subExists = submissions.some((s) => s.id === submission.id);
    const nextSubs = subExists
      ? submissions.map((s) => (s.id === submission.id ? submission : s))
      : [...submissions, submission];
    setSubmissions(nextSubs);
    saveSubmissions(nextSubs);

    const nextEvals = [...evaluations, evaluation];
    setEvaluations(nextEvals);
    saveEvaluations(nextEvals);
  };

  const handleAddTutorMessages = (newMsgs: TutorMessage[]) => {
    setTutorMessages((prev) => {
      const next = [...prev, ...newMsgs];
      saveTutorMessages(next);
      return next;
    });
  };

  const handleClearTutorHistory = () => {
    setTutorMessages([]);
    saveTutorMessages([]);
  };

  const handleUpdateSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleLoadDemoCohort = () => {
    const loaded = loadDemoCohortData();
    setStudents(loaded.students);
    setSubmissions(loaded.submissions);
    setEvaluations(loaded.evaluations);
    if (!activeStudentId && loaded.students.length > 0) {
      const realFirst = loaded.students.find((s) => !s.isDemo) || loaded.students[0];
      setActiveStudentId(realFirst.id);
      saveActiveStudentId(realFirst.id);
    }
  };

  const handleClearDemoCohort = () => {
    const cleared = clearDemoCohortData();
    setStudents(cleared.students);
    setSubmissions(cleared.submissions);
    setEvaluations(cleared.evaluations);
    setActiveStudentId(loadActiveStudentId());
  };

  const handleResetAllData = () => {
    resetAllEduNexusData();
    setStudents([]);
    setActiveStudentId(null);
    setSubmissions([]);
    setEvaluations([]);
    setTutorMessages([]);
    setSettings({ preferDemoMode: false, tutorDefaultLanguage: 'en' });
  };

  const enterWorkspace = (initialRole: WorkspaceRole = 'ceo') => {
    setRole(initialRole);
    setView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <AmbientMeshBackground accent={view === 'landing' ? 'hero' : role} />

      {view === 'landing' ? (
        <HeroSection
          apiHealth={apiHealth}
          onExploreModes={(initialRole) => enterWorkspace(initialRole || 'ceo')}
        />
      ) : (
        <WorkspaceShell
          role={role}
          onRoleChange={(nextRole) => setRole(nextRole)}
          ceoSection={ceoSection}
          onCeoSectionChange={setCeoSection}
          studentSection={studentSection}
          onStudentSectionChange={setStudentSection}
          onBackToHome={() => {
            setView('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          {role === 'ceo' ? (
            <CeoDashboard
              section={ceoSection}
              onSectionChange={setCeoSection}
              students={students}
              submissions={submissions}
              evaluations={evaluations}
              onLoadDemoCohort={handleLoadDemoCohort}
              onClearDemoCohort={handleClearDemoCohort}
              onResetAllData={handleResetAllData}
              onSwitchToStudent={() => {
                setRole('student');
                setStudentSection('campus-overview');
              }}
            />
          ) : (
            <StudentDashboard
              section={studentSection}
              onSectionChange={setStudentSection}
              students={students}
              activeStudent={activeStudent}
              skillProfile={activeSkillProfile}
              submissions={submissions}
              evaluations={evaluations}
              tutorMessages={tutorMessages}
              settings={settings}
              apiHealth={apiHealth}
              onSelectStudent={handleSelectStudent}
              onCreateStudent={handleCreateStudent}
              onUpdateStudent={handleUpdateStudent}
              onSaveDraft={handleSaveDraft}
              onCompleteEvaluation={handleCompleteEvaluation}
              onAddTutorMessages={handleAddTutorMessages}
              onClearTutorHistory={handleClearTutorHistory}
              onUpdateSettings={handleUpdateSettings}
              onLoadDemoCohort={handleLoadDemoCohort}
              onResetAllData={handleResetAllData}
            />
          )}
        </WorkspaceShell>
      )}
    </div>
  );
}

export default App;
