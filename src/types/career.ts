export type NavSection =
  | 'dashboard'
  | 'resume-analyzer'
  | 'ats-score'
  | 'career-recommendations'
  | 'skill-gap'
  | 'career-roadmap'
  | 'learning-recommendations'
  | 'project-recommender'
  | 'mock-interview'
  | 'job-analyzer'
  | 'job-matcher'
  | 'what-if-simulator'
  | 'ai-assistant'
  | 'readiness-index'
  | 'profile-settings';

export type AIStatusMode = 'connected' | 'demo' | 'unavailable';

export interface CandidateOnboarding {
  fullName: string;
  email: string;
  educationLevel: string;
  institution: string;
  degreeSpecialization: string;
  graduationYear: string;
  preferredDomain: string;
  experienceLevel: 'Student' | 'Fresher' | 'Junior (0-2 yrs)' | 'Intermediate (2+ yrs)';
  careerGoals: string;
  completed: boolean;
}

export interface ExtractedResume {
  personal: {
    name: string;
    email: string;
    phone: string;
    location: string;
    portfolioUrl: string;
    linkedinUrl: string;
    githubUrl: string;
  };
  education: Array<{
    degree: string;
    institution: string;
    graduationYear: string;
    coursework: string[];
    achievements: string[];
  }>;
  technicalSkills: {
    languages: string[];
    frameworks: string[];
    databases: string[];
    tools: string[];
    cloud: string[];
    otherTech: string[];
  };
  professional: {
    internships: Array<{
      role: string;
      company: string;
      duration: string;
      highlights: string[];
    }>;
    workExperience: Array<{
      role: string;
      company: string;
      duration: string;
      highlights: string[];
    }>;
    certifications: string[];
    projects: Array<{
      title: string;
      technologies: string[];
      description: string;
      outcomes: string[];
    }>;
    responsibilities: string[];
    achievements: string[];
  };
  additional: {
    softSkills: string[];
    interests: string[];
    careerDomain: string;
    experienceLevel: string;
  };
  explicitSkills: string[];
  inferredSkills: string[];
  rawText: string;
  fileName?: string;
  analyzedAt: string;
  analysisSource: 'ai' | 'fallback' | 'sample';
}

export interface ATSCategoryScore {
  category: string;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface ATSImprovementSuggestion {
  id: string;
  section: string;
  original: string;
  improved: string;
  rationale: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface ATSAnalysis {
  overallScore: number;
  categories: ATSCategoryScore[];
  missingKeywords: string[];
  weakDescriptions: string[];
  improvementSuggestions: string[];
  strongPoints: string[];
  rewrites: ATSImprovementSuggestion[];
  analyzedAt: string;
  source: 'ai' | 'fallback' | 'sample';
}

export interface CareerRoleDefinition {
  id: string;
  title: string;
  category: string;
  description: string;
  requiredSkills: Array<{ name: string; weight: number }>;
  preferredSkills: Array<{ name: string; weight: number }>;
  supportingSkills: Array<{ name: string; weight: number }>;
  typicalResponsibilities: string[];
  commonTools: string[];
  entryQualifications: string[];
  suggestedProjects: string[];
}

export interface CareerRoleMatch {
  roleId: string;
  roleTitle: string;
  category: string;
  matchPercentage: number;
  matchedRequired: string[];
  matchedPreferred: string[];
  matchedSupporting: string[];
  missingCritical: string[];
  missingPreferred: string[];
  partialSkills: string[];
  relevantProjects: string[];
  suitabilityExplanation: string;
  nextSteps: string[];
  explanationSource: 'deterministic' | 'ai';
}

export interface SkillGapItem {
  skill: string;
  importance: 'Critical' | 'High' | 'Medium';
  status: 'Matched' | 'Partial' | 'Missing';
  currentProficiency: 'None' | 'Beginner' | 'Intermediate' | 'Advanced';
  targetProficiency: 'Beginner' | 'Intermediate' | 'Advanced';
  currentScore: number; // 0-100
  targetScore: number; // 0-100
  category: string;
}

export interface RoadmapTask {
  id: string;
  title: string;
  xp: number;
  completed: boolean;
}

export interface RoadmapWeek {
  weekNumber: number;
  phaseTitle: string;
  focusSkill: string;
  hours: number;
  tasks: RoadmapTask[];
  resourceLabel: string;
  resourceUrl: string;
  milestone: string;
}

export interface RoadmapGuidanceWeek {
  weekNumber: number;
  theme: string;
  guidance: string;
  milestone: string;
}

export interface RoadmapPersonalization {
  summary: string;
  weeklyGuidance: RoadmapGuidanceWeek[];
  generatedAt: string;
  source: 'ai' | 'fallback';
}

export interface CareerRoadmap {
  roleId: string;
  roleTitle: string;
  durationDays: 30 | 60 | 90;
  hoursPerWeek: number;
  weeks: RoadmapWeek[];
  personalization: RoadmapPersonalization | null;
  updatedAt: string;
}

export interface LearningResourceItem {
  id: string;
  skillName: string;
  priority: 'Critical' | 'High' | 'Medium';
  learningOrder: number;
  whyItMatters: string;
  beginnerExplanation: string;
  resourceName: string;
  provider: string;
  resourceUrl: string;
  practiceExercises: string[];
  estimatedHours: string;
}

export interface ProjectRecommendation {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  skillsDeveloped: string[];
  technologiesRequired: string[];
  expectedOutcome: string;
  implementationStages: string[];
  resumeImpact: string;
  targetRole: string;
  saved?: boolean;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  focusSkill: string;
  type: 'Technical' | 'HR' | 'Behavioral' | 'Project-based';
}

export interface InterviewAnswerEvaluation {
  questionId: string;
  question: string;
  userAnswer: string;
  scores: {
    technicalAccuracy: number;
    clarity: number;
    relevance: number;
    completeness: number;
    communicationQuality: number;
  };
  overallQuestionScore: number;
  feedback: string;
  modelAnswer: string;
  revisionTopics: string[];
}

export interface InterviewSessionSummary {
  id: string;
  roleTitle: string;
  interviewType: 'Technical' | 'HR' | 'Behavioral' | 'Project-based' | 'Mixed';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  mode: 'Practice' | 'Timed';
  overallScore: number;
  evaluations: InterviewAnswerEvaluation[];
  strongAreas: string[];
  weakAreas: string[];
  recommendedTopics: string[];
  completedAt: string;
}

export interface JobDescriptionAnalysis {
  jobTitle: string;
  requiredSkills: string[];
  preferredSkills: string[];
  experienceRequirements: string;
  educationRequirements: string;
  responsibilities: string[];
  compatibilityPercentage: number;
  matchingSkills: string[];
  missingSkills: string[];
  partiallyMatchedSkills: string[];
  missingKeywords: string[];
  qualificationGaps: string[];
  suggestedResumeImprovements: string[];
  interviewQuestions: string[];
  rawJobDescription: string;
  analyzedAt: string;
  source: 'ai' | 'fallback';
}

export interface SampleJobOpportunity {
  id: string;
  title: string;
  company: string;
  location: string;
  jobType: 'Internship' | 'Fresher' | 'Full-time' | 'Part-time';
  workMode: 'Remote' | 'On-site' | 'Hybrid';
  experienceLevel: string;
  requiredSkills: string[];
  preferredSkills: string[];
  applicationUrl: string;
  sourceNote: string;
  postedLabel: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  source?: 'ai' | 'fallback';
}

export interface ReadinessBreakdown {
  overallScore: number | null;
  categories: Array<{
    key: 'technical' | 'resume' | 'projects' | 'interview' | 'profile';
    label: string;
    weight: number;
    score: number | null;
    statusLabel: string;
    detail: string;
  }>;
  strengths: string[];
  weaknesses: string[];
  suggestedImprovements: string[];
}

export interface GamificationState {
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  weeklyGoalTasks: number;
  completedMilestones: number;
  unlockedBadges: string[];
  activityLog: Array<{
    id: string;
    action: string;
    xpEarned: number;
    timestamp: string;
  }>;
}

export interface AppPreferences {
  dailyStudyMinutes: number;
  preferredLearningStyle: 'Hands-on Projects' | 'Documentation & Reading' | 'Structured Courses';
  targetRoleId: string;
  demoModeEnabled: boolean;
}

export interface CareerIQState {
  hasEnteredWorkspace: boolean;
  onboarding: CandidateOnboarding;
  resume: ExtractedResume | null;
  atsAnalysis: ATSAnalysis | null;
  selectedRoleId: string;
  roadmap: CareerRoadmap | null;
  customProjects: ProjectRecommendation[];
  interviewHistory: InterviewSessionSummary[];
  lastJobAnalysis: JobDescriptionAnalysis | null;
  chatHistory: ChatMessage[];
  readinessHistory: Array<{ date: string; score: number }>;
  gamification: GamificationState;
  preferences: AppPreferences;
}
