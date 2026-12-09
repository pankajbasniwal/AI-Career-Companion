import {
  ATSAnalysis,
  CareerRoleMatch,
  ChatMessage,
  ExtractedResume,
  InterviewAnswerEvaluation,
  InterviewQuestion,
  JobDescriptionAnalysis,
  ProjectRecommendation,
  RoadmapPersonalization,
} from '../types/career';

export interface HealthStatus {
  aiConfigured: boolean;
  provider: string;
  model: string;
}

async function postJSON<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const apiClient = {
  async checkHealth(): Promise<HealthStatus> {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error('Health check failed');
      return (await res.json()) as HealthStatus;
    } catch {
      return { aiConfigured: false, provider: 'offline', model: 'unavailable' };
    }
  },

  analyzeResume(resumeText: string, fileName?: string) {
    return postJSON<{
      resume: ExtractedResume;
      source: 'ai' | 'fallback';
      warning?: string;
    }>('/api/resume/analyze', { resumeText, fileName });
  },

  improveResume(resume: ExtractedResume, targetRoleTitle: string) {
    return postJSON<{
      atsAnalysis: ATSAnalysis;
      source: 'ai' | 'fallback';
      warning?: string;
    }>('/api/resume/improve', { resume, targetRoleTitle });
  },

  explainCareerMatches(resume: ExtractedResume, matches: CareerRoleMatch[]) {
    return postJSON<{
      explanations: Record<string, { suitabilityExplanation: string; nextSteps: string[] }>;
      source: 'ai' | 'fallback';
      warning?: string;
    }>('/api/career/match', { resume, matches: matches.slice(0, 5) });
  },

  generateProjects(
    resume: ExtractedResume | null,
    targetRoleTitle: string,
    missingSkills: string[],
    experienceLevel: string
  ) {
    return postJSON<{
      projects: ProjectRecommendation[];
      source: 'ai' | 'fallback';
      warning?: string;
    }>('/api/career/projects', {
      resume,
      targetRoleTitle,
      missingSkills,
      experienceLevel,
    });
  },

  personalizeRoadmap(
    resume: ExtractedResume | null,
    targetRoleTitle: string,
    durationDays: 30 | 60 | 90,
    hoursPerWeek: number,
    missingSkills: string[]
  ) {
    return postJSON<{
      personalization: RoadmapPersonalization;
      source: 'ai' | 'fallback';
      warning?: string;
    }>('/api/career/roadmap', {
      resume,
      targetRoleTitle,
      durationDays,
      hoursPerWeek,
      missingSkills,
    });
  },

  generateInterviewQuestions(
    roleTitle: string,
    interviewType: string,
    difficulty: string,
    weakSkills: string[],
    resumeProjects: string[]
  ) {
    return postJSON<{
      welcomeMessage: string;
      questions: InterviewQuestion[];
      source: 'ai' | 'fallback';
      warning?: string;
    }>('/api/interview/generate', {
      roleTitle,
      interviewType,
      difficulty,
      weakSkills,
      resumeProjects,
    });
  },

  evaluateInterviewAnswer(
    roleTitle: string,
    question: InterviewQuestion,
    userAnswer: string,
    difficulty: string
  ) {
    return postJSON<{
      evaluation: InterviewAnswerEvaluation;
      source: 'ai' | 'fallback';
      warning?: string;
    }>('/api/interview/evaluate', {
      roleTitle,
      question,
      userAnswer,
      difficulty,
    });
  },

  analyzeJobDescription(resume: ExtractedResume | null, jobDescription: string) {
    return postJSON<{
      analysis: JobDescriptionAnalysis;
      source: 'ai' | 'fallback';
      warning?: string;
    }>('/api/job/analyze', { resume, jobDescription });
  },

  simulateCareerPath(
    resume: ExtractedResume | null,
    scenarioPrompt: string,
    addedSkills: string[],
    projectedRoles: CareerRoleMatch[]
  ) {
    return postJSON<{
      summary: string;
      suggestedNextAction: string;
      source: 'ai' | 'fallback';
      warning?: string;
    }>('/api/career/simulate', {
      resume,
      scenarioPrompt,
      addedSkills,
      projectedRoles: projectedRoles.slice(0, 5),
    });
  },

  sendChat(
    message: string,
    history: ChatMessage[],
    context: {
      candidateName: string;
      targetRoleTitle: string;
      topMatches: Array<{ roleTitle: string; matchPercentage: number; missingCritical: string[] }>;
      explicitSkills: string[];
      atsScore: number | null;
      experienceLevel: string;
    }
  ) {
    return postJSON<{
      reply: string;
      source: 'ai' | 'fallback';
      warning?: string;
    }>('/api/chat', { message, history: history.slice(-10), context });
  },
};
