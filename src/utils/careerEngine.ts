import { CAREER_ROLES } from '../data/careerRoles';
import { getResourceForSkill, hasCuratedResource } from '../data/learningResources';
import {
  ATSAnalysis,
  ATSCategoryScore,
  CareerIQState,
  CareerRoadmap,
  CareerRoleDefinition,
  CareerRoleMatch,
  ExtractedResume,
  ReadinessBreakdown,
  RoadmapWeek,
  SampleJobOpportunity,
  SkillGapItem,
} from '../types/career';

const SKILL_ALIASES: Record<string, string> = {
  js: 'javascript',
  'javascript (es6+)': 'javascript',
  es6: 'javascript',
  ts: 'typescript',
  py: 'python',
  'python 3': 'python',
  'react.js': 'react',
  reactjs: 'react',
  'node.js': 'node.js',
  nodejs: 'node.js',
  node: 'node.js',
  express: 'express.js',
  expressjs: 'express.js',
  postgres: 'postgresql',
  mysql: 'sql',
  sqlite: 'sql',
  nosql: 'sql',
  html5: 'html',
  css3: 'css',
  tailwind: 'tailwind css',
  tailwindcss: 'tailwind css',
  'rest api': 'rest apis',
  restful: 'rest apis',
  'restful apis': 'rest apis',
  'git/github': 'git',
  github: 'git',
  sklearn: 'scikit-learn',
  'scikit learn': 'scikit-learn',
  ml: 'machine learning',
  'ci cd': 'ci/cd',
  'github actions': 'ci/cd',
  aws: 'cloud',
  gcp: 'cloud',
  azure: 'cloud',
  'spring': 'spring boot',
  'unit test': 'unit testing',
  pytest: 'unit testing',
  jest: 'unit testing',
  dsa: 'data structures',
  'data structures & algorithms': 'data structures',
  'data structures and algorithms': 'data structures',
  llm: 'llm apis',
  'gemini api': 'llm apis',
  'openai api': 'llm apis',
  'qa testing': 'software testing',
  testing: 'software testing',
};

export function normalizeSkill(skill: string): string {
  const cleaned = skill.trim().toLowerCase().replace(/\s+/g, ' ');
  return SKILL_ALIASES[cleaned] || cleaned;
}

export function collectCandidateSkills(resume: ExtractedResume | null): {
  explicitSet: Set<string>;
  inferredSet: Set<string>;
  allNormalized: Set<string>;
  rawSkills: string[];
} {
  if (!resume) {
    return {
      explicitSet: new Set(),
      inferredSet: new Set(),
      allNormalized: new Set(),
      rawSkills: [],
    };
  }

  const rawExplicit = [
    ...resume.technicalSkills.languages,
    ...resume.technicalSkills.frameworks,
    ...resume.technicalSkills.databases,
    ...resume.technicalSkills.tools,
    ...resume.technicalSkills.cloud,
    ...resume.technicalSkills.otherTech,
    ...resume.explicitSkills,
    ...resume.additional.softSkills,
  ];

  // Also pull technologies explicitly listed in projects
  resume.professional.projects.forEach((p) => {
    p.technologies.forEach((t) => rawExplicit.push(t));
  });

  const explicitSet = new Set<string>();
  const inferredSet = new Set<string>();
  const allNormalized = new Set<string>();
  const seenDisplay = new Set<string>();
  const rawSkills: string[] = [];

  for (const s of rawExplicit) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    const norm = normalizeSkill(trimmed);
    explicitSet.add(norm);
    allNormalized.add(norm);
    if (!seenDisplay.has(norm)) {
      seenDisplay.add(norm);
      rawSkills.push(trimmed);
    }
  }

  for (const s of resume.inferredSkills) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    const norm = normalizeSkill(trimmed);
    inferredSet.add(norm);
    allNormalized.add(norm);
    if (!seenDisplay.has(norm)) {
      seenDisplay.add(norm);
      rawSkills.push(trimmed);
    }
  }

  // Also infer broad category credit if specific variant is present (e.g. PostgreSQL implies SQL familiarity)
  if (allNormalized.has('postgresql') || allNormalized.has('mysql') || allNormalized.has('sqlite')) {
    allNormalized.add('sql');
  }
  if (allNormalized.has('flask') || allNormalized.has('django') || allNormalized.has('fastapi')) {
    allNormalized.add('python');
    inferredSet.add('rest apis');
    allNormalized.add('rest apis');
  }
  if (allNormalized.has('express.js')) {
    allNormalized.add('node.js');
    allNormalized.add('rest apis');
  }
  if (allNormalized.has('react') || allNormalized.has('next.js')) {
    allNormalized.add('javascript');
  }

  return { explicitSet, inferredSet, allNormalized, rawSkills };
}

function skillMatchesCandidate(
  targetSkill: string,
  explicitSet: Set<string>,
  inferredSet: Set<string>,
  allNormalized: Set<string>,
  rawTextLower: string
): 'matched' | 'partial' | 'missing' {
  const norm = normalizeSkill(targetSkill);
  if (explicitSet.has(norm)) return 'matched';
  if (inferredSet.has(norm) || allNormalized.has(norm)) return 'partial';

  // Partial heuristic: substring in raw resume text (only for multi-word or distinct tokens)
  if (norm.length >= 4 && rawTextLower.includes(norm)) {
    return 'partial';
  }
  return 'missing';
}

export function computeRoleMatches(
  resume: ExtractedResume | null,
  extraSimulatedSkills: string[] = []
): CareerRoleMatch[] {
  const { explicitSet, inferredSet, allNormalized } = collectCandidateSkills(resume);
  for (const extra of extraSimulatedSkills) {
    const norm = normalizeSkill(extra);
    if (norm) {
      explicitSet.add(norm);
      allNormalized.add(norm);
    }
  }

  const rawTextLower = (resume?.rawText || '').toLowerCase();
  const projects = resume?.professional.projects || [];

  const matches: CareerRoleMatch[] = CAREER_ROLES.map((role: CareerRoleDefinition) => {
    const matchedRequired: string[] = [];
    const matchedPreferred: string[] = [];
    const matchedSupporting: string[] = [];
    const missingCritical: string[] = [];
    const missingPreferred: string[] = [];
    const partialSkills: string[] = [];

    let reqEarned = 0;
    let reqTotal = 0;
    for (const req of role.requiredSkills) {
      reqTotal += req.weight;
      const status = skillMatchesCandidate(req.name, explicitSet, inferredSet, allNormalized, rawTextLower);
      if (status === 'matched') {
        reqEarned += req.weight;
        matchedRequired.push(req.name);
      } else if (status === 'partial') {
        reqEarned += req.weight * 0.55;
        partialSkills.push(req.name);
      } else {
        missingCritical.push(req.name);
      }
    }

    let prefEarned = 0;
    let prefTotal = 0;
    for (const pref of role.preferredSkills) {
      prefTotal += pref.weight;
      const status = skillMatchesCandidate(pref.name, explicitSet, inferredSet, allNormalized, rawTextLower);
      if (status === 'matched') {
        prefEarned += pref.weight;
        matchedPreferred.push(pref.name);
      } else if (status === 'partial') {
        prefEarned += pref.weight * 0.5;
        partialSkills.push(pref.name);
      } else {
        missingPreferred.push(pref.name);
      }
    }

    let supEarned = 0;
    let supTotal = 0;
    for (const sup of role.supportingSkills) {
      supTotal += sup.weight;
      const status = skillMatchesCandidate(sup.name, explicitSet, inferredSet, allNormalized, rawTextLower);
      if (status === 'matched') {
        supEarned += sup.weight;
        matchedSupporting.push(sup.name);
      } else if (status === 'partial') {
        supEarned += sup.weight * 0.5;
        partialSkills.push(sup.name);
      }
    }

    // Transparent weighted score: Required 65%, Preferred 25%, Supporting 10%
    const reqRatio = reqTotal > 0 ? reqEarned / reqTotal : 0;
    const prefRatio = prefTotal > 0 ? prefEarned / prefTotal : 0;
    const supRatio = supTotal > 0 ? supEarned / supTotal : 0;

    let rawScore = reqRatio * 65 + prefRatio * 25 + supRatio * 10;

    // Missing critical skill penalty: each missing required skill deducts up to 3.5 pts, max 18 pts
    const criticalPenalty = Math.min(18, missingCritical.length * 3.5);
    rawScore = Math.max(0, rawScore - criticalPenalty);

    // If zero required skills matched or partial, cap score at 22%
    if (matchedRequired.length === 0 && partialSkills.length === 0) {
      rawScore = Math.min(rawScore, 22);
    }

    const matchPercentage = Math.round(rawScore);

    // Find relevant candidate projects
    const roleKeywords = new Set(
      [...role.requiredSkills, ...role.preferredSkills, ...role.supportingSkills].map((s) =>
        normalizeSkill(s.name)
      )
    );
    const relevantProjects = projects
      .filter((p) =>
        p.technologies.some((t) => roleKeywords.has(normalizeSkill(t)))
      )
      .map((p) => p.title);

    const nextSteps: string[] = [];
    if (missingCritical.length > 0) {
      nextSteps.push(`Prioritize core required skills: ${missingCritical.slice(0, 3).join(', ')}.`);
    }
    if (missingPreferred.length > 0) {
      nextSteps.push(`Strengthen competitiveness with preferred stack: ${missingPreferred.slice(0, 2).join(', ')}.`);
    }
    if (relevantProjects.length < 2) {
      nextSteps.push(`Build and document a portfolio project aligned with ${role.title} (${role.suggestedProjects[0]}).`);
    }

    const suitabilityExplanation =
      matchedRequired.length > 0
        ? `Matched ${matchedRequired.length} of ${role.requiredSkills.length} required skills (${matchedRequired.join(', ')}). ${
            missingCritical.length > 0
              ? `Closing gaps in ${missingCritical.slice(0, 2).join(' and ')} will meaningfully raise compatibility.`
              : 'All core technical prerequisites are represented.'
          }`
        : `Currently missing core prerequisites (${missingCritical.slice(0, 3).join(', ')}). Treating this as a longer-term target requires foundational study.`;

    return {
      roleId: role.id,
      roleTitle: role.title,
      category: role.category,
      matchPercentage,
      matchedRequired,
      matchedPreferred,
      matchedSupporting,
      missingCritical,
      missingPreferred,
      partialSkills: Array.from(new Set(partialSkills)),
      relevantProjects,
      suitabilityExplanation,
      nextSteps,
      explanationSource: 'deterministic',
    };
  });

  return matches.sort((a, b) => b.matchPercentage - a.matchPercentage);
}

export function computeSkillGapsForRole(
  resume: ExtractedResume | null,
  roleId: string
): SkillGapItem[] {
  const role = CAREER_ROLES.find((r) => r.id === roleId) || CAREER_ROLES[0];
  const { explicitSet, inferredSet, allNormalized } = collectCandidateSkills(resume);
  const rawTextLower = (resume?.rawText || '').toLowerCase();
  const projects = resume?.professional.projects || [];

  const allSkills: Array<{
    name: string;
    importance: 'Critical' | 'High' | 'Medium';
    targetProficiency: 'Beginner' | 'Intermediate' | 'Advanced';
    targetScore: number;
    category: string;
  }> = [
    ...role.requiredSkills.map((s) => ({
      name: s.name,
      importance: 'Critical' as const,
      targetProficiency: s.weight >= 13 ? ('Advanced' as const) : ('Intermediate' as const),
      targetScore: s.weight >= 13 ? 85 : 75,
      category: 'Required Core',
    })),
    ...role.preferredSkills.map((s) => ({
      name: s.name,
      importance: 'High' as const,
      targetProficiency: 'Intermediate' as const,
      targetScore: 70,
      category: 'Preferred Stack',
    })),
    ...role.supportingSkills.map((s) => ({
      name: s.name,
      importance: 'Medium' as const,
      targetProficiency: 'Beginner' as const,
      targetScore: 55,
      category: 'Supporting',
    })),
  ];

  return allSkills.map((item) => {
    const matchState = skillMatchesCandidate(
      item.name,
      explicitSet,
      inferredSet,
      allNormalized,
      rawTextLower
    );
    const usedInProjects = projects.filter((p) =>
      p.technologies.some((t) => normalizeSkill(t) === normalizeSkill(item.name))
    ).length;

    let currentProficiency: SkillGapItem['currentProficiency'] = 'None';
    let currentScore = 0;

    if (matchState === 'matched') {
      if (usedInProjects >= 2) {
        currentProficiency = 'Advanced';
        currentScore = 85;
      } else if (usedInProjects === 1) {
        currentProficiency = 'Intermediate';
        currentScore = 72;
      } else {
        currentProficiency = 'Beginner';
        currentScore = 52;
      }
    } else if (matchState === 'partial') {
      currentProficiency = 'Beginner';
      currentScore = 38;
    }

    return {
      skill: item.name,
      importance: item.importance,
      status: matchState === 'matched' ? 'Matched' : matchState === 'partial' ? 'Partial' : 'Missing',
      currentProficiency,
      targetProficiency: item.targetProficiency,
      currentScore,
      targetScore: item.targetScore,
      category: item.category,
    };
  });
}

export function computeDeterministicATS(resume: ExtractedResume): ATSAnalysis {
  const categories: ATSCategoryScore[] = [];
  const missingKeywords: string[] = [];
  const weakDescriptions: string[] = [];
  const improvementSuggestions: string[] = [];
  const strongPoints: string[] = [];

  // 1. Structure & Contact Completeness (max 15)
  let contactScore = 4;
  if (resume.personal.name) contactScore += 3;
  if (resume.personal.email) contactScore += 3;
  if (resume.personal.linkedinUrl || resume.personal.githubUrl) contactScore += 3;
  if (resume.personal.phone || resume.personal.location) contactScore += 2;
  categories.push({
    category: 'Structure & Contact',
    score: contactScore,
    maxScore: 15,
    feedback:
      contactScore >= 13
        ? 'Contact details and professional links are well structured.'
        : 'Add GitHub, LinkedIn, or portfolio URLs to improve recruiter verification.',
  });

  // 2. Section Completeness (max 15)
  let sectionScore = 0;
  if (resume.education.length > 0) sectionScore += 5;
  if (resume.explicitSkills.length >= 4) sectionScore += 5;
  if (resume.professional.projects.length > 0 || resume.professional.internships.length > 0 || resume.professional.workExperience.length > 0) {
    sectionScore += 5;
  }
  categories.push({
    category: 'Section Completeness',
    score: sectionScore,
    maxScore: 15,
    feedback:
      sectionScore === 15
        ? 'Core ATS sections (Education, Skills, Projects/Experience) are present.'
        : 'Ensure Education, Technical Skills, and Projects or Experience sections are clearly labeled.',
  });

  // 3. Technical Keywords & Skills Relevance (max 25)
  const skillCount = resume.explicitSkills.length;
  const keywordScore = Math.min(25, Math.round((skillCount / 14) * 25));
  categories.push({
    category: 'Technical Keywords',
    score: keywordScore,
    maxScore: 25,
    feedback:
      keywordScore >= 20
        ? `Strong technical keyword density (${skillCount} distinct skills identified).`
        : 'List specific frameworks, databases, and testing/deployment tools explicitly.',
  });

  // 4. Project & Experience Impact (max 25)
  const allBullets = [
    ...resume.professional.internships.flatMap((i) => i.highlights),
    ...resume.professional.workExperience.flatMap((w) => w.highlights),
    ...resume.professional.projects.flatMap((p) => [p.description, ...p.outcomes]),
  ].filter(Boolean);

  const quantifiedBullets = allBullets.filter((b) => /\d+%|\d+\+|\d{2,}/.test(b)).length;
  const actionVerbBullets = allBullets.filter((b) =>
    /^(built|designed|implemented|created|developed|optimized|reduced|led|engineered|automated|deployed|analyzed)/i.test(
      b.trim()
    )
  ).length;

  let impactScore = Math.min(12, allBullets.length * 2);
  impactScore += Math.min(7, actionVerbBullets * 2);
  impactScore += Math.min(6, quantifiedBullets * 3);
  impactScore = Math.min(25, impactScore);

  categories.push({
    category: 'Project & Experience Depth',
    score: impactScore,
    maxScore: 25,
    feedback:
      quantifiedBullets >= 2
        ? 'Action verbs and measurable outcomes strengthen ATS and recruiter readability.'
        : 'Quantify outcomes (e.g., latency reduced, records processed, users served) in project and internship bullets.',
  });

  // 5. Education & Readability (max 20)
  let eduReadScore = 6;
  if (resume.education.length > 0 && resume.education[0].graduationYear) eduReadScore += 4;
  if (resume.rawText.length >= 450 && resume.rawText.length <= 5500) eduReadScore += 6;
  if (resume.professional.certifications.length > 0 || resume.education[0]?.coursework.length > 0) {
    eduReadScore += 4;
  }
  eduReadScore = Math.min(20, eduReadScore);
  categories.push({
    category: 'Education & Readability',
    score: eduReadScore,
    maxScore: 20,
    feedback:
      eduReadScore >= 16
        ? 'Concise length and clear education metadata support clean ATS parsing.'
        : 'Include graduation year, relevant coursework, and concise bullet formatting.',
  });

  const overallScore = categories.reduce((sum, c) => sum + c.score, 0);

  // Determine missing keywords from top matching role
  const topRole = computeRoleMatches(resume)[0];
  if (topRole) {
    missingKeywords.push(...topRole.missingCritical, ...topRole.missingPreferred.slice(0, 3));
  }

  if (quantifiedBullets < 2) {
    weakDescriptions.push('Several project/experience bullets describe tasks without measurable outcomes or scale.');
    improvementSuggestions.push('Rewrite project descriptions using Action + Technology + Measurable Outcome.');
  }
  if (!resume.personal.githubUrl && !resume.personal.portfolioUrl) {
    improvementSuggestions.push('Add a clickable GitHub or portfolio link in the resume header.');
  }
  if (missingKeywords.length > 0) {
    improvementSuggestions.push(`Incorporate missing target-role keywords naturally if you have experience with them: ${missingKeywords.slice(0, 4).join(', ')}.`);
  }

  if (skillCount >= 8) strongPoints.push(`Clear technical stack with ${skillCount} explicit skills.`);
  if (resume.professional.projects.length >= 2) strongPoints.push(`${resume.professional.projects.length} technical projects documented.`);
  if (resume.professional.internships.length > 0 || resume.professional.workExperience.length > 0) {
    strongPoints.push('Practical industry/internship experience included.');
  }
  if (quantifiedBullets >= 1) strongPoints.push('Includes concrete metrics in experience/project descriptions.');

  const firstProject = resume.professional.projects[0];
  const rewrites = firstProject
    ? [
        {
          id: 'rw-1',
          section: `Project: ${firstProject.title}`,
          original: firstProject.description,
          improved: `Engineered ${firstProject.title} using ${firstProject.technologies.slice(0, 4).join(', ')}, delivering reliable core workflows and structured validation.`,
          rationale: 'Starts with a strong engineering action verb and surfaces core technical keywords early for ATS parsers.',
          status: 'pending' as const,
        },
      ]
    : [];

  return {
    overallScore,
    categories,
    missingKeywords: Array.from(new Set(missingKeywords)).slice(0, 8),
    weakDescriptions,
    improvementSuggestions,
    strongPoints,
    rewrites,
    analyzedAt: new Date().toISOString(),
    source: 'fallback',
  };
}

export function computeReadinessIndex(state: CareerIQState): ReadinessBreakdown {
  const resume = state.resume;
  const topMatch = resume ? computeRoleMatches(resume).find((r) => r.roleId === state.selectedRoleId) || computeRoleMatches(resume)[0] : null;

  // 1. Technical Skill Readiness (30%)
  const technicalScore = topMatch ? topMatch.matchPercentage : null;

  // 2. Resume Quality (20%)
  const resumeScore = state.atsAnalysis ? state.atsAnalysis.overallScore : null;

  // 3. Project Portfolio (20%)
  let projectScore: number | null = null;
  if (resume) {
    const count = resume.professional.projects.length;
    const avgTech =
      count > 0
        ? resume.professional.projects.reduce((s, p) => s + p.technologies.length, 0) / count
        : 0;
    const hasOutcomes = resume.professional.projects.some((p) => p.outcomes.length > 0);
    projectScore = Math.min(100, Math.round(count * 24 + avgTech * 5 + (hasOutcomes ? 14 : 0)));
  }

  // 4. Interview Preparation (20%)
  const interviewScore =
    state.interviewHistory.length > 0
      ? Math.round(
          state.interviewHistory.reduce((sum, s) => sum + s.overallScore, 0) /
            state.interviewHistory.length
        )
      : null;

  // 5. Professional Profile (10%)
  let profileScore: number | null = null;
  if (state.onboarding.completed || resume) {
    let pts = 20;
    if (state.onboarding.fullName || resume?.personal.name) pts += 15;
    if (state.onboarding.degreeSpecialization || resume?.education.length) pts += 20;
    if (resume?.personal.githubUrl) pts += 15;
    if (resume?.personal.linkedinUrl) pts += 15;
    if (state.onboarding.careerGoals) pts += 15;
    profileScore = Math.min(100, pts);
  }

  const categories: ReadinessBreakdown['categories'] = [
    {
      key: 'technical',
      label: 'Technical Skill Readiness',
      weight: 30,
      score: technicalScore,
      statusLabel: technicalScore === null ? 'Not assessed' : technicalScore >= 75 ? 'Strong' : technicalScore >= 50 ? 'Developing' : 'Needs Focus',
      detail: topMatch
        ? `Based on compatibility with ${topMatch.roleTitle} (${topMatch.matchedRequired.length} core skills matched).`
        : 'Upload or analyze a resume to assess technical skill coverage.',
    },
    {
      key: 'resume',
      label: 'Resume Quality (ATS)',
      weight: 20,
      score: resumeScore,
      statusLabel: resumeScore === null ? 'Not assessed' : resumeScore >= 78 ? 'Strong' : resumeScore >= 55 ? 'Moderate' : 'Needs Revision',
      detail: state.atsAnalysis
        ? `ATS structure & keyword score of ${state.atsAnalysis.overallScore}/100.`
        : 'Run ATS Resume Score analysis to evaluate resume quality.',
    },
    {
      key: 'projects',
      label: 'Project Portfolio',
      weight: 20,
      score: projectScore,
      statusLabel: projectScore === null ? 'Not assessed' : projectScore >= 75 ? 'Strong' : projectScore >= 45 ? 'Growing' : 'Early Stage',
      detail: resume
        ? `${resume.professional.projects.length} project(s) documented on resume.`
        : 'Add or analyze resume projects to assess portfolio strength.',
    },
    {
      key: 'interview',
      label: 'Interview Preparation',
      weight: 20,
      score: interviewScore,
      statusLabel: interviewScore === null ? 'Not assessed' : interviewScore >= 75 ? 'Interview Ready' : 'Practicing',
      detail:
        state.interviewHistory.length > 0
          ? `Average score across ${state.interviewHistory.length} completed mock interview session(s).`
          : 'Complete at least one AI Mock Interview session to measure readiness.',
    },
    {
      key: 'profile',
      label: 'Professional Profile',
      weight: 10,
      score: profileScore,
      statusLabel: profileScore === null ? 'Not assessed' : profileScore >= 75 ? 'Complete' : 'Partial',
      detail: 'Evaluates education metadata, career goals, GitHub, and LinkedIn presence.',
    },
  ];

  // Weighted average over assessed categories only, or overall weighted if all assessed
  const assessed = categories.filter((c) => c.score !== null);
  let overallScore: number | null = null;
  if (assessed.length > 0) {
    const assessedWeight = assessed.reduce((s, c) => s + c.weight, 0);
    const weightedSum = assessed.reduce((s, c) => s + (c.score || 0) * c.weight, 0);
    overallScore = Math.round(weightedSum / assessedWeight);
  }

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const suggestedImprovements: string[] = [];

  for (const c of categories) {
    if (c.score === null) {
      suggestedImprovements.push(`Complete assessment for ${c.label} (${c.weight}% weight).`);
    } else if (c.score >= 72) {
      strengths.push(`${c.label}: ${c.score}/100`);
    } else {
      weaknesses.push(`${c.label}: ${c.score}/100`);
      suggestedImprovements.push(`Focus on improving ${c.label} through targeted practice.`);
    }
  }

  return {
    overallScore,
    categories,
    strengths,
    weaknesses,
    suggestedImprovements,
  };
}

export function computeOpportunityMatch(
  resume: ExtractedResume | null,
  opp: SampleJobOpportunity
): number {
  if (!resume) return 0;
  const { allNormalized } = collectCandidateSkills(resume);
  let reqHits = 0;
  opp.requiredSkills.forEach((s) => {
    if (allNormalized.has(normalizeSkill(s))) reqHits += 1;
  });
  let prefHits = 0;
  opp.preferredSkills.forEach((s) => {
    if (allNormalized.has(normalizeSkill(s))) prefHits += 1;
  });
  const reqScore = opp.requiredSkills.length > 0 ? (reqHits / opp.requiredSkills.length) * 75 : 0;
  const prefScore = opp.preferredSkills.length > 0 ? (prefHits / opp.preferredSkills.length) * 25 : 0;
  return Math.round(reqScore + prefScore);
}

export function generateDeterministicRoadmap(
  resume: ExtractedResume | null,
  roleId: string,
  durationDays: 30 | 60 | 90 = 30,
  hoursPerWeek = 6
): CareerRoadmap {
  const role = CAREER_ROLES.find((r) => r.id === roleId) || CAREER_ROLES[0];
  const gaps = computeSkillGapsForRole(resume, role.id);

  // Prioritize Missing Critical/High/Medium first, then Partial skills, then fallback to core role skills
  const missingSkills = gaps
    .filter((g) => g.status === 'Missing')
    .map((g) => g.skill);
  const partialSkills = gaps
    .filter((g) => g.status === 'Partial')
    .map((g) => g.skill);
  const roleFallbackSkills = [
    ...role.requiredSkills.map((s) => s.name),
    ...role.preferredSkills.map((s) => s.name),
    ...role.supportingSkills.map((s) => s.name),
  ];

  const prioritizedPool = Array.from(
    new Set(
      resume
        ? [...missingSkills, ...partialSkills, ...roleFallbackSkills]
        : roleFallbackSkills
    )
  );

  const weekCount = durationDays === 30 ? 5 : durationDays === 60 ? 8 : 12;
  const uniqueSeedCount = Math.min(4, prioritizedPool.length);

  const weeks: RoadmapWeek[] = [];
  for (let i = 0; i < weekCount; i++) {
    const weekNumber = i + 1;
    const isAppliedPhase = i >= uniqueSeedCount;
    const skill = prioritizedPool[i % Math.max(1, prioritizedPool.length)] || role.title;
    const resource = getResourceForSkill(skill);
    const hasCurated = hasCuratedResource(skill);

    const phaseTitle = isAppliedPhase
      ? `Week ${weekNumber} · Apply ${skill} in a real project`
      : `Week ${weekNumber} · Build your ${skill} foundations`;

    weeks.push({
      weekNumber,
      phaseTitle,
      focusSkill: skill,
      hours: hoursPerWeek,
      tasks: [
        {
          id: `rm-w${weekNumber}-t1`,
          title: `Study ${skill} fundamentals and write notes`,
          xp: 10,
          completed: false,
        },
        {
          id: `rm-w${weekNumber}-t2`,
          title: `Complete three ${skill} practice exercises`,
          xp: 10,
          completed: false,
        },
        {
          id: `rm-w${weekNumber}-t3`,
          title: `Build and document a small ${skill} feature`,
          xp: 10,
          completed: false,
        },
      ],
      resourceLabel: hasCurated ? resource.resourceName : 'Find a learning resource',
      resourceUrl: resource.url,
      milestone: 'Milestone: explain and demonstrate what you built.',
    });
  }

  return {
    roleId: role.id,
    roleTitle: role.title,
    durationDays,
    hoursPerWeek,
    weeks,
    personalization: null,
    updatedAt: new Date().toISOString(),
  };
}
