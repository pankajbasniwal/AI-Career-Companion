import { CareerIQState, GamificationState } from '../types/career';
import {
  SAMPLE_EXTRACTED_RESUME,
  SAMPLE_ONBOARDING,
} from '../data/sampleCandidate';
import { computeDeterministicATS, generateDeterministicRoadmap } from '../utils/careerEngine';

const STORAGE_KEY = 'careeriq_state_v1';

export const DEFAULT_GAMIFICATION: GamificationState = {
  xp: 0,
  streakDays: 1,
  lastActiveDate: new Date().toISOString().slice(0, 10),
  weeklyGoalTasks: 5,
  completedMilestones: 0,
  unlockedBadges: [],
  activityLog: [],
};

export function createInitialState(): CareerIQState {
  return {
    hasEnteredWorkspace: false,
    onboarding: {
      fullName: '',
      email: '',
      educationLevel: "Bachelor's Degree",
      institution: '',
      degreeSpecialization: '',
      graduationYear: '2026',
      preferredDomain: 'Full Stack Engineering',
      experienceLevel: 'Student',
      careerGoals: '',
      completed: false,
    },
    resume: null,
    atsAnalysis: null,
    selectedRoleId: 'full-stack-developer',
    roadmap: null,
    customProjects: [],
    interviewHistory: [],
    lastJobAnalysis: null,
    chatHistory: [],
    readinessHistory: [],
    gamification: { ...DEFAULT_GAMIFICATION },
    preferences: {
      dailyStudyMinutes: 60,
      preferredLearningStyle: 'Hands-on Projects',
      targetRoleId: 'full-stack-developer',
      demoModeEnabled: false,
    },
  };
}

export function createSampleDemoState(): CareerIQState {
  const resume = {
    ...SAMPLE_EXTRACTED_RESUME,
    analyzedAt: new Date().toISOString(),
  };
  const atsAnalysis = computeDeterministicATS(resume);
  atsAnalysis.source = 'sample';

  return {
    hasEnteredWorkspace: true,
    onboarding: { ...SAMPLE_ONBOARDING },
    resume,
    atsAnalysis,
    selectedRoleId: 'backend-developer',
    roadmap: generateDeterministicRoadmap(resume, 'backend-developer', 30, 6),
    customProjects: [],
    interviewHistory: [],
    lastJobAnalysis: null,
    chatHistory: [],
    readinessHistory: [
      { date: 'Week 1', score: 48 },
      { date: 'Week 2', score: 56 },
      { date: 'Current', score: 63 },
    ],
    gamification: {
      xp: 120,
      streakDays: 3,
      lastActiveDate: new Date().toISOString().slice(0, 10),
      weeklyGoalTasks: 5,
      completedMilestones: 1,
      unlockedBadges: ['Python Beginner'],
      activityLog: [
        {
          id: 'sample-init',
          action: 'Loaded Sample Candidate Profile (Aarav Sharma)',
          xpEarned: 120,
          timestamp: new Date().toISOString(),
        },
      ],
    },
    preferences: {
      dailyStudyMinutes: 90,
      preferredLearningStyle: 'Hands-on Projects',
      targetRoleId: 'backend-developer',
      demoModeEnabled: true,
    },
  };
}

// Modular storage adapter interface so Firestore / Auth can replace localStorage seamlessly
export const storageService = {
  loadState(): CareerIQState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw) as Partial<CareerIQState>;
      const base = createInitialState();
      return {
        ...base,
        ...parsed,
        onboarding: { ...base.onboarding, ...(parsed.onboarding || {}) },
        gamification: { ...base.gamification, ...(parsed.gamification || {}) },
        preferences: { ...base.preferences, ...(parsed.preferences || {}) },
      };
    } catch {
      return createInitialState();
    }
  },

  saveState(state: CareerIQState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  },

  clearState(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  },
};

export function awardActivityXP(
  gamification: GamificationState,
  action: string,
  xpAmount: number,
  badgeCandidate?: string
): GamificationState {
  const today = new Date().toISOString().slice(0, 10);
  let streakDays = gamification.streakDays;
  if (gamification.lastActiveDate !== today) {
    const prev = new Date(gamification.lastActiveDate).getTime();
    const curr = new Date(today).getTime();
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
    streakDays = diffDays === 1 ? streakDays + 1 : 1;
  }

  const nextActivityLog = [
    {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      action,
      xpEarned: xpAmount,
      timestamp: new Date().toISOString(),
    },
    ...gamification.activityLog,
  ].slice(0, 25);

  const unlockedBadges = [...gamification.unlockedBadges];
  if (badgeCandidate && !unlockedBadges.includes(badgeCandidate)) {
    unlockedBadges.push(badgeCandidate);
  }
  if (nextActivityLog.length >= 3 && !unlockedBadges.includes('Skill Master')) {
    unlockedBadges.push('Skill Master');
  }

  return {
    ...gamification,
    xp: gamification.xp + xpAmount,
    streakDays,
    lastActiveDate: today,
    completedMilestones: gamification.completedMilestones + 1,
    unlockedBadges,
    activityLog: nextActivityLog,
  };
}
