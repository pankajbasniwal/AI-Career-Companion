import React, { useEffect, useMemo, useState } from 'react';
import {
  AIStatusMode,
  ATSAnalysis,
  CandidateOnboarding,
  CareerIQState,
  CareerRoadmap,
  ChatMessage,
  ExtractedResume,
  InterviewSessionSummary,
  JobDescriptionAnalysis,
  NavSection,
  ProjectRecommendation,
  AppPreferences,
} from './types/career';
import {
  awardActivityXP,
  createInitialState,
  createSampleDemoState,
  storageService,
} from './services/storageService';
import {
  computeDeterministicATS,
  computeReadinessIndex,
  computeRoleMatches,
  generateDeterministicRoadmap,
} from './utils/careerEngine';
import { apiClient } from './services/apiClient';
import { LandingPage } from './components/LandingPage';
import { OnboardingModal } from './components/OnboardingModal';
import { SidebarLayout } from './components/SidebarLayout';
import { ToastContainer, ToastMessage } from './components/ui/Toast';
import { DashboardPage } from './pages/DashboardPage';
import { ResumeAnalyzerPage } from './pages/ResumeAnalyzerPage';
import { ATSScorePage } from './pages/ATSScorePage';
import { CareerRecommendationsPage } from './pages/CareerRecommendationsPage';
import { SkillGapAnalysisPage } from './pages/SkillGapAnalysisPage';
import { CareerRoadmapPage } from './pages/CareerRoadmapPage';
import { LearningRecommendationsPage } from './pages/LearningRecommendationsPage';
import { ProjectRecommenderPage } from './pages/ProjectRecommenderPage';
import { MockInterviewPage } from './pages/MockInterviewPage';
import { JobDescriptionAnalyzerPage } from './pages/JobDescriptionAnalyzerPage';
import { JobOpportunityMatcherPage } from './pages/JobOpportunityMatcherPage';
import { WhatIfSimulatorPage } from './pages/WhatIfSimulatorPage';
import { AICareerAssistantPage } from './pages/AICareerAssistantPage';
import { CareerReadinessIndexPage } from './pages/CareerReadinessIndexPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';

export default function App() {
  const [state, setState] = useState<CareerIQState>(() => storageService.loadState());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [aiStatus, setAiStatus] = useState<AIStatusMode>('demo');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = (type: ToastMessage['type'], title: string, description?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, title, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  // Persist every state change to modular storage layer
  useEffect(() => {
    storageService.saveState(state);
  }, [state]);

  // Check backend AI health once on mount
  useEffect(() => {
    let mounted = true;
    apiClient.checkHealth().then((health) => {
      if (!mounted) return;
      if (state.preferences.demoModeEnabled && !health.aiConfigured) {
        setAiStatus('demo');
      } else if (health.aiConfigured) {
        setAiStatus('connected');
      } else if (health.provider === 'offline') {
        setAiStatus('unavailable');
      } else {
        setAiStatus('demo');
      }
    });
    return () => {
      mounted = false;
    };
  }, [state.preferences.demoModeEnabled]);

  const roleMatches = useMemo(
    () => computeRoleMatches(state.resume),
    [state.resume]
  );

  const readiness = useMemo(() => computeReadinessIndex(state), [state]);

  const recordReadinessSnapshot = (nextState: CareerIQState): CareerIQState => {
    const r = computeReadinessIndex(nextState);
    if (r.overallScore === null) return nextState;
    const label = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const history = [...nextState.readinessHistory];
    const last = history[history.length - 1];
    if (last && last.date === label) {
      history[history.length - 1] = { date: label, score: r.overallScore };
    } else {
      history.push({ date: label, score: r.overallScore });
    }
    const gamification =
      r.overallScore >= 75 && !nextState.gamification.unlockedBadges.includes('Career Ready')
        ? awardActivityXP(nextState.gamification, 'Reached Career Readiness 75+', 50, 'Career Ready')
        : nextState.gamification;
    return { ...nextState, readinessHistory: history.slice(-10), gamification };
  };

  const handleLoadSample = () => {
    const sample = createSampleDemoState();
    setState(sample);
    setShowOnboarding(false);
    setActiveSection('dashboard');
    notify(
      'info',
      'Sample candidate loaded',
      'Explore all CareerIQ modules using Aarav Sharma (B.Tech CSE demo profile).'
    );
  };

  const handleCompleteOnboarding = (data: CandidateOnboarding) => {
    setState((prev) => ({
      ...prev,
      hasEnteredWorkspace: true,
      onboarding: data,
    }));
    setShowOnboarding(false);
    setActiveSection('dashboard');
    notify('success', `Welcome, ${data.fullName}!`, 'Your CareerIQ workspace is ready.');
  };

  const handleResumeSaved = (
    resume: ExtractedResume,
    source: 'ai' | 'fallback' | 'sample',
    warning?: string
  ) => {
    if (source === 'fallback' && aiStatus === 'connected') {
      setAiStatus('unavailable');
    } else if (source === 'ai') {
      setAiStatus('connected');
    }

    const ats = computeDeterministicATS(resume);
    ats.source = source;
    const matches = computeRoleMatches(resume);
    const bestRoleId = matches[0]?.roleId || state.selectedRoleId;

    const hasPython = resume.explicitSkills.some((s) => s.toLowerCase() === 'python');
    let gamification = awardActivityXP(
      state.gamification,
      `Analyzed resume (${resume.explicitSkills.length} skills extracted)`,
      40,
      ats.overallScore >= 65 ? 'Resume Ready' : undefined
    );
    if (hasPython && !gamification.unlockedBadges.includes('Python Beginner')) {
      gamification = awardActivityXP(
        gamification,
        'Verified Python competency on profile',
        20,
        'Python Beginner'
      );
    }

    setState((prev) =>
      recordReadinessSnapshot({
        ...prev,
        resume,
        atsAnalysis: ats,
        selectedRoleId: bestRoleId,
        roadmap: generateDeterministicRoadmap(
          resume,
          bestRoleId,
          prev.roadmap?.durationDays || 30,
          prev.roadmap?.hoursPerWeek || 6
        ),
        onboarding: {
          ...prev.onboarding,
          fullName: prev.onboarding.fullName || resume.personal.name || 'Candidate',
          email: prev.onboarding.email || resume.personal.email,
        },
        gamification,
      })
    );

    notify(
      warning ? 'info' : 'success',
      'Resume analyzed successfully',
      warning || `Extracted ${resume.explicitSkills.length} skills and updated ATS & role matches.`
    );
  };

  const handleUpdateATS = (ats: ATSAnalysis, source: 'ai' | 'fallback') => {
    if (source === 'fallback' && aiStatus === 'connected') setAiStatus('unavailable');
    setState((prev) => {
      const gamification = awardActivityXP(
        prev.gamification,
        'Generated ATS resume improvements',
        25,
        ats.overallScore >= 65 ? 'Resume Ready' : undefined
      );
      return recordReadinessSnapshot({ ...prev, atsAnalysis: ats, gamification });
    });
  };

  const handleSaveProjects = (projects: ProjectRecommendation[]) => {
    setState((prev) => ({
      ...prev,
      customProjects: projects,
      gamification: awardActivityXP(
        prev.gamification,
        'Generated personalized portfolio projects',
        25,
        'Project Builder'
      ),
    }));
  };

  const handleToggleProjectBookmark = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      customProjects: prev.customProjects.map((p) =>
        p.id === projectId ? { ...p, saved: !p.saved } : p
      ),
    }));
  };

  const handleCompleteInterview = (summary: InterviewSessionSummary) => {
    setState((prev) =>
      recordReadinessSnapshot({
        ...prev,
        interviewHistory: [summary, ...prev.interviewHistory],
        gamification: awardActivityXP(
          prev.gamification,
          `Completed ${summary.roleTitle} mock interview (${summary.overallScore}%)`,
          45,
          'Interview Explorer'
        ),
      })
    );
    notify('success', 'Interview summary saved', `Score: ${summary.overallScore}/100 (+45 XP)`);
  };

  const handleSaveJobAnalysis = (analysis: JobDescriptionAnalysis) => {
    setState((prev) => ({
      ...prev,
      lastJobAnalysis: analysis,
      gamification: awardActivityXP(
        prev.gamification,
        `Analyzed job description: ${analysis.jobTitle}`,
        20
      ),
    }));
  };

  const handleSaveRoadmap = (roadmap: CareerRoadmap) => {
    setState((prev) => ({
      ...prev,
      roadmap,
    }));
  };

  const handleToggleRoadmapTask = (weekNumber: number, taskId: string) => {
    setState((prev) => {
      const currentRoadmap =
        prev.roadmap && prev.roadmap.roleId === prev.selectedRoleId
          ? prev.roadmap
          : generateDeterministicRoadmap(prev.resume, prev.selectedRoleId, 30, 6);

      let toggledTitle = '';
      let nowCompleted = false;
      let taskXp = 10;

      const weeks = currentRoadmap.weeks.map((week) => {
        if (week.weekNumber !== weekNumber) return week;
        return {
          ...week,
          tasks: week.tasks.map((task) => {
            if (task.id !== taskId) return task;
            toggledTitle = task.title;
            nowCompleted = !task.completed;
            taskXp = task.xp;
            return { ...task, completed: nowCompleted };
          }),
        };
      });

      if (!toggledTitle) return prev;

      const updatedRoadmap: CareerRoadmap = {
        ...currentRoadmap,
        weeks,
        updatedAt: new Date().toISOString(),
      };

      const gamification = nowCompleted
        ? awardActivityXP(
            prev.gamification,
            `Completed roadmap task: ${toggledTitle}`,
            taskXp
          )
        : {
            ...prev.gamification,
            xp: Math.max(0, prev.gamification.xp - taskXp),
            completedMilestones: Math.max(0, prev.gamification.completedMilestones - 1),
          };

      return recordReadinessSnapshot({
        ...prev,
        roadmap: updatedRoadmap,
        gamification,
      });
    });
  };

  const handleClearAllData = () => {
    storageService.clearState();
    const fresh = createInitialState();
    setState({ ...fresh, hasEnteredWorkspace: true });
    setActiveSection('dashboard');
    notify('info', 'Local data cleared', 'Workspace reset to a clean slate.');
  };

  // Show Landing Page if user hasn't entered workspace yet
  if (!state.hasEnteredWorkspace) {
    return (
      <>
        <LandingPage
          hasExistingProfile={Boolean(state.resume || state.onboarding.completed)}
          onGetStarted={() => setShowOnboarding(true)}
          onLoadSample={handleLoadSample}
          onEnterWorkspaceDirect={() =>
            setState((prev) => ({ ...prev, hasEnteredWorkspace: true }))
          }
        />
        {showOnboarding && (
          <OnboardingModal
            initialData={state.onboarding}
            onComplete={handleCompleteOnboarding}
            onLoadSample={handleLoadSample}
            onClose={() => setShowOnboarding(false)}
          />
        )}
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </>
    );
  }

  return (
    <>
      <SidebarLayout
        activeSection={activeSection}
        onNavigate={setActiveSection}
        candidateName={state.onboarding.fullName || state.resume?.personal.name || 'Candidate'}
        aiStatus={aiStatus}
        xp={state.gamification.xp}
        streakDays={state.gamification.streakDays}
        onLoadSample={handleLoadSample}
        onBackToLanding={() =>
          setState((prev) => ({ ...prev, hasEnteredWorkspace: false }))
        }
      >
        {activeSection === 'dashboard' && (
          <DashboardPage
            state={state}
            roleMatches={roleMatches}
            readiness={readiness}
            onNavigate={setActiveSection}
            onLoadSample={handleLoadSample}
          />
        )}
        {activeSection === 'resume-analyzer' && (
          <ResumeAnalyzerPage
            resume={state.resume}
            onResumeSaved={handleResumeSaved}
            onClearResume={() =>
              setState((prev) => ({ ...prev, resume: null, atsAnalysis: null }))
            }
            onLoadSample={handleLoadSample}
            onNotify={notify}
          />
        )}
        {activeSection === 'ats-score' && (
          <ATSScorePage
            resume={state.resume}
            atsAnalysis={state.atsAnalysis}
            selectedRoleId={state.selectedRoleId}
            onUpdateATS={handleUpdateATS}
            onNavigate={setActiveSection}
            onNotify={notify}
          />
        )}
        {activeSection === 'career-recommendations' && (
          <CareerRecommendationsPage
            resume={state.resume}
            matches={roleMatches}
            selectedRoleId={state.selectedRoleId}
            onSelectRole={(roleId) =>
              setState((prev) => ({ ...prev, selectedRoleId: roleId }))
            }
            onNavigate={setActiveSection}
            onNotify={notify}
          />
        )}
        {activeSection === 'skill-gap' && (
          <SkillGapAnalysisPage
            resume={state.resume}
            selectedRoleId={state.selectedRoleId}
            onSelectRole={(roleId) =>
              setState((prev) => ({ ...prev, selectedRoleId: roleId }))
            }
            onNavigate={setActiveSection}
          />
        )}
        {activeSection === 'career-roadmap' && (
          <CareerRoadmapPage
            resume={state.resume}
            selectedRoleId={state.selectedRoleId}
            roadmap={state.roadmap}
            onSelectRole={(roleId) =>
              setState((prev) => ({ ...prev, selectedRoleId: roleId }))
            }
            onSaveRoadmap={handleSaveRoadmap}
            onToggleTask={handleToggleRoadmapTask}
            onNavigate={setActiveSection}
            onNotify={notify}
          />
        )}
        {activeSection === 'learning-recommendations' && (
          <LearningRecommendationsPage
            resume={state.resume}
            selectedRoleId={state.selectedRoleId}
            onSelectRole={(roleId) =>
              setState((prev) => ({ ...prev, selectedRoleId: roleId }))
            }
            onNavigate={setActiveSection}
          />
        )}
        {activeSection === 'project-recommender' && (
          <ProjectRecommenderPage
            resume={state.resume}
            selectedRoleId={state.selectedRoleId}
            experienceLevel={state.onboarding.experienceLevel}
            projects={state.customProjects}
            onSaveProjects={handleSaveProjects}
            onToggleBookmark={handleToggleProjectBookmark}
            onNotify={notify}
          />
        )}
        {activeSection === 'mock-interview' && (
          <MockInterviewPage
            resume={state.resume}
            selectedRoleId={state.selectedRoleId}
            interviewHistory={state.interviewHistory}
            onCompleteSession={handleCompleteInterview}
            onNotify={notify}
          />
        )}
        {activeSection === 'job-analyzer' && (
          <JobDescriptionAnalyzerPage
            resume={state.resume}
            lastAnalysis={state.lastJobAnalysis}
            onSaveAnalysis={handleSaveJobAnalysis}
            onNavigate={setActiveSection}
            onNotify={notify}
          />
        )}
        {activeSection === 'job-matcher' && (
          <JobOpportunityMatcherPage resume={state.resume} />
        )}
        {activeSection === 'what-if-simulator' && (
          <WhatIfSimulatorPage
            resume={state.resume}
            currentMatches={roleMatches}
            onNotify={notify}
          />
        )}
        {activeSection === 'ai-assistant' && (
          <AICareerAssistantPage
            state={state}
            roleMatches={roleMatches}
            onSaveHistory={(chatHistory: ChatMessage[]) =>
              setState((prev) => ({ ...prev, chatHistory }))
            }
            onNotify={notify}
          />
        )}
        {activeSection === 'readiness-index' && (
          <CareerReadinessIndexPage
            state={state}
            readiness={readiness}
            onNavigate={setActiveSection}
          />
        )}
        {activeSection === 'profile-settings' && (
          <ProfileSettingsPage
            state={state}
            roleMatches={roleMatches}
            readiness={readiness}
            aiStatus={aiStatus}
            onUpdateProfile={(
              onboarding: CandidateOnboarding,
              preferences: AppPreferences,
              selectedRoleId: string
            ) =>
              setState((prev) =>
                recordReadinessSnapshot({
                  ...prev,
                  onboarding,
                  preferences,
                  selectedRoleId,
                })
              )
            }
            onLoadSample={handleLoadSample}
            onClearAllData={handleClearAllData}
            onNavigate={setActiveSection}
            onNotify={notify}
          />
        )}
      </SidebarLayout>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </>
  );
}
