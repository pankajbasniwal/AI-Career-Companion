import type {
  ATSAnalysis,
  CareerRoleMatch,
  ExtractedResume,
  InterviewAnswerEvaluation,
  InterviewQuestion,
  JobDescriptionAnalysis,
  ProjectRecommendation,
  RoadmapPersonalization,
} from '../src/types/career.ts';
import { computeDeterministicATS, normalizeSkill } from '../src/utils/careerEngine.ts';

const KNOWN_SKILLS_LEXICON = [
  'Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'C#', 'Go', 'SQL', 'HTML', 'CSS',
  'React', 'Next.js', 'Node.js', 'Express.js', 'Flask', 'Django', 'FastAPI', 'Spring Boot',
  'Tailwind CSS', 'Bootstrap', 'PostgreSQL', 'MySQL', 'MongoDB', 'SQLite', 'Redis',
  'Git', 'GitHub', 'Docker', 'Kubernetes', 'Linux', 'AWS', 'GCP', 'Azure', 'Terraform',
  'CI/CD', 'REST APIs', 'GraphQL', 'Pandas', 'NumPy', 'Scikit-Learn', 'PyTorch', 'TensorFlow',
  'Machine Learning', 'Deep Learning', 'Data Visualization', 'Power BI', 'Tableau', 'Excel',
  'Statistics', 'Figma', 'UI Design', 'UX Research', 'Wireframing', 'Prototyping',
  'Playwright', 'Selenium', 'Software Testing', 'Test Automation', 'Unit Testing', 'Postman',
  'Networking', 'Security Fundamentals', 'OWASP', 'Data Structures', 'OOP', 'LLM APIs',
  'Prompt Engineering', 'RAG',
];

export function fallbackAnalyzeResume(resumeText: string, fileName?: string): ExtractedResume {
  const lines = resumeText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const emailMatch = resumeText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = resumeText.match(/(\+?\d[\d\s-]{8,15}\d)/);
  const githubMatch = resumeText.match(/https?:\/\/(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i);
  const linkedinMatch = resumeText.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  const portfolioMatch = resumeText.match(/https?:\/\/(?!(?:www\.)?(?:github|linkedin)\.com)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}[^\s]*/i);

  const firstLine = lines[0] || 'Candidate';
  const likelyName =
    firstLine.length <= 45 && !firstLine.includes('@') && !firstLine.includes('http')
      ? firstLine.replace(/[^a-zA-Z\s.-]/g, '').trim() || 'Candidate'
      : 'Candidate';

  const lower = resumeText.toLowerCase();
  const matchedSkills: string[] = [];
  for (const skill of KNOWN_SKILLS_LEXICON) {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (regex.test(lower)) {
      matchedSkills.push(skill);
    }
  }

  const languages = matchedSkills.filter((s) =>
    ['Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'C#', 'Go', 'SQL', 'HTML', 'CSS'].includes(s)
  );
  const frameworks = matchedSkills.filter((s) =>
    ['React', 'Next.js', 'Node.js', 'Express.js', 'Flask', 'Django', 'FastAPI', 'Spring Boot', 'Tailwind CSS', 'Bootstrap'].includes(s)
  );
  const databases = matchedSkills.filter((s) =>
    ['PostgreSQL', 'MySQL', 'MongoDB', 'SQLite', 'Redis'].includes(s)
  );
  const cloud = matchedSkills.filter((s) => ['AWS', 'GCP', 'Azure', 'Docker', 'Kubernetes', 'Terraform'].includes(s));
  const tools = matchedSkills.filter((s) => ['Git', 'GitHub', 'Linux', 'Postman', 'Figma', 'Power BI', 'Tableau', 'Excel', 'Playwright', 'Selenium'].includes(s));
  const otherTech = matchedSkills.filter(
    (s) => !languages.includes(s) && !frameworks.includes(s) && !databases.includes(s) && !cloud.includes(s) && !tools.includes(s)
  );

  // Extract education line heuristically
  const eduLine = lines.find((l) => /(b\.tech|b\.e\.|bachelor|master|b\.sc|m\.sc|computer science|university|institute|college)/i.test(l));
  const yearMatch = resumeText.match(/\b(202[0-9]|201[89])\b/);

  // Extract project titles heuristically
  const projectLines = lines.filter((l) => /^\d+\.\s+/.test(l) || /project/i.test(l)).slice(0, 4);
  const projects = projectLines
    .filter((l) => !/^projects?$/i.test(l.replace(/[:]/g, '')))
    .slice(0, 3)
    .map((l) => ({
      title: l.replace(/^\d+\.\s*/, '').slice(0, 70),
      technologies: matchedSkills.slice(0, 4),
      description: 'Extracted from resume text. Review and refine specific outcomes if needed.',
      outcomes: [],
    }));

  const hasIntern = /intern/i.test(resumeText);
  const hasFullTime = /(software engineer|developer|analyst)\s*[—–-]/i.test(resumeText) && !hasIntern;

  return {
    personal: {
      name: likelyName,
      email: emailMatch?.[0] || '',
      phone: phoneMatch?.[0] || '',
      location: '',
      portfolioUrl: portfolioMatch?.[0] || '',
      linkedinUrl: linkedinMatch?.[0] || '',
      githubUrl: githubMatch?.[0] || '',
    },
    education: eduLine
      ? [
          {
            degree: eduLine.slice(0, 80),
            institution: '',
            graduationYear: yearMatch?.[0] || '',
            coursework: [],
            achievements: [],
          },
        ]
      : [],
    technicalSkills: {
      languages,
      frameworks,
      databases,
      tools,
      cloud,
      otherTech,
    },
    professional: {
      internships: hasIntern
        ? [
            {
              role: 'Software Intern (Extracted)',
              company: 'Verify Company Name',
              duration: '',
              highlights: ['Internship mention detected in resume text.'],
            },
          ]
        : [],
      workExperience: hasFullTime
        ? [
            {
              role: 'Technical Role (Extracted)',
              company: 'Verify Company Name',
              duration: '',
              highlights: ['Work experience detected in resume text.'],
            },
          ]
        : [],
      certifications: lines.filter((l) => /certif/i.test(l) && l.length > 15).slice(0, 3),
      projects,
      responsibilities: [],
      achievements: [],
    },
    additional: {
      softSkills: ['Problem Solving', 'Communication'].filter((s) => lower.includes(s.toLowerCase())),
      interests: [],
      careerDomain: matchedSkills.includes('Pandas') || matchedSkills.includes('Statistics') ? 'Data & Analytics' : 'Software Engineering',
      experienceLevel: hasIntern ? 'Fresher' : 'Student',
    },
    explicitSkills: matchedSkills,
    inferredSkills: matchedSkills.includes('Flask') || matchedSkills.includes('Express.js') ? ['REST APIs'] : [],
    rawText: resumeText,
    fileName,
    analyzedAt: new Date().toISOString(),
    analysisSource: 'fallback',
  };
}

export function fallbackImproveResume(resume: ExtractedResume, targetRoleTitle: string): ATSAnalysis {
  const base = computeDeterministicATS(resume);
  const rewrites = [];
  for (let i = 0; i < Math.min(3, resume.professional.projects.length); i++) {
    const p = resume.professional.projects[i];
    rewrites.push({
      id: `rw-fb-${i + 1}`,
      section: `Project: ${p.title}`,
      original: p.description || p.title,
      improved: `Architected and implemented ${p.title} leveraging ${
        p.technologies.slice(0, 4).join(', ') || 'modern development tools'
      }, structured for reliability and alignment with ${targetRoleTitle} workflows.`,
      rationale: 'Leads with a strong engineering verb and highlights relevant technical stack upfront.',
      status: 'pending' as const,
    });
  }

  if (resume.professional.internships.length > 0 && resume.professional.internships[0].highlights.length > 0) {
    const orig = resume.professional.internships[0].highlights[0];
    rewrites.push({
      id: 'rw-fb-intern',
      section: `Internship: ${resume.professional.internships[0].role}`,
      original: orig,
      improved: `${orig.replace(/\.$/, '')}, improving data reliability and team delivery velocity.`,
      rationale: 'Connects engineering tasks directly to team and reliability impact.',
      status: 'pending' as const,
    });
  }

  return {
    ...base,
    rewrites: rewrites.length > 0 ? rewrites : base.rewrites,
    source: 'fallback',
  };
}

export function fallbackGenerateProjects(
  targetRoleTitle: string,
  missingSkills: string[],
  existingSkills: string[]
): ProjectRecommendation[] {
  const gap1 = missingSkills[0] || 'TypeScript';
  const gap2 = missingSkills[1] || 'Docker';
  const gap3 = missingSkills[2] || 'Unit Testing';
  const base1 = existingSkills[0] || 'Python';
  const base2 = existingSkills[1] || 'SQL';

  return [
    {
      id: 'proj-1',
      title: `${targetRoleTitle} Portfolio Starter: ${gap1} Core Workbench`,
      difficulty: 'Beginner',
      description: `Build a focused starter utility combining your ${base1} background with ${gap1} to bridge your highest-priority skill gap.`,
      skillsDeveloped: [gap1, base1, 'Git'],
      technologiesRequired: [base1, gap1, 'Git'],
      expectedOutcome: 'Clean public repository with README architecture notes and working unit checks.',
      implementationStages: [
        `Set up repository structure and ${gap1} environment`,
        'Implement core CRUD or processing logic with clean input validation',
        'Document setup instructions and sample outputs in README.md',
      ],
      resumeImpact: `Demonstrates practical initiative learning ${gap1} beyond coursework.`,
      targetRole: targetRoleTitle,
    },
    {
      id: 'proj-2',
      title: `Data-Backed ${targetRoleTitle} Service with ${base2} & ${gap1}`,
      difficulty: 'Intermediate',
      description: `Design an interactive application backed by ${base2} persistence and ${gap1}, modeling real-world validation and error states.`,
      skillsDeveloped: [gap1, base2, 'REST APIs'],
      technologiesRequired: [base1, base2, gap1],
      expectedOutcome: 'Deployed web service or dashboard handling structured queries and edge cases.',
      implementationStages: [
        'Model normalized database tables and seed realistic demo data',
        `Build interactive frontend or API endpoints using ${gap1}`,
        'Add error handling and responsive UI states',
      ],
      resumeImpact: 'Shows ability to ship end-to-end persistence and structured data workflows.',
      targetRole: targetRoleTitle,
    },
    {
      id: 'proj-3',
      title: `Automated Testing & Validation Suite for ${targetRoleTitle}`,
      difficulty: 'Intermediate',
      description: `Create a reproducible test and quality harness covering ${gap3} and edge-case regression verification.`,
      skillsDeveloped: [gap3, 'Quality Assurance', 'Debugging'],
      technologiesRequired: [base1, gap3, 'Git'],
      expectedOutcome: 'Automated test suite running locally and on pull requests with clear pass/fail metrics.',
      implementationStages: [
        'Identify 10 critical happy-path and failure test cases',
        `Implement automated assertions with ${gap3}`,
        'Add CI workflow file to run checks on every commit',
      ],
      resumeImpact: 'Differentiates you from entry-level candidates who omit automated verification.',
      targetRole: targetRoleTitle,
    },
    {
      id: 'proj-4',
      title: `Containerized Production-Ready ${targetRoleTitle} Capstone`,
      difficulty: 'Advanced',
      description: `Package a multi-component ${targetRoleTitle} application with ${gap2}, environment configuration, and observability logs.`,
      skillsDeveloped: [gap1, gap2, 'System Architecture'],
      technologiesRequired: [gap1, gap2, base2],
      expectedOutcome: 'One-command local startup via containers with documented API contracts.',
      implementationStages: [
        'Build modular application and health check endpoint',
        `Write Dockerfile and container compose definition using ${gap2}`,
        'Benchmark response times and document trade-offs',
      ],
      resumeImpact: 'Proves production-readiness and modern deployment hygiene for recruiter screens.',
      targetRole: targetRoleTitle,
    },
    {
      id: 'proj-5',
      title: `Open-Source Contribution & Bugfix Case Study`,
      difficulty: 'Beginner',
      description: `Select an active student-friendly repository in the ${targetRoleTitle} ecosystem, reproduce an issue, and submit a tested pull request.`,
      skillsDeveloped: ['Git Collaboration', 'Code Review', gap1],
      technologiesRequired: ['Git', 'GitHub', base1],
      expectedOutcome: 'Merged or reviewed pull request link on your GitHub profile.',
      implementationStages: [
        'Fork repository and run existing test suite locally',
        'Write a failing test reproducing the reported issue',
        'Submit clean PR with concise summary and screenshots',
      ],
      resumeImpact: 'Validates teamwork, reading unfamiliar codebases, and Git PR workflow.',
      targetRole: targetRoleTitle,
    },
  ];
}

export function fallbackInterviewQuestions(
  roleTitle: string,
  interviewType: string,
  difficulty: string,
  weakSkills: string[],
  resumeProjects: string[]
): { welcomeMessage: string; questions: InterviewQuestion[] } {
  const skill1 = weakSkills[0] || 'Core Fundamentals';
  const skill2 = weakSkills[1] || 'Databases & SQL';
  const proj = resumeProjects[0] || 'your primary academic or personal project';

  const questions: InterviewQuestion[] = [];

  if (interviewType === 'HR' || interviewType === 'Behavioral') {
    questions.push(
      {
        id: 'q-1',
        question: `Tell me about your motivation for pursuing a ${roleTitle} path and how your recent studies prepared you.`,
        focusSkill: 'Career Motivation',
        type: 'HR',
      },
      {
        id: 'q-2',
        question: `Describe a time you encountered a difficult bug or blocker while working on ${proj}. How did you isolate and resolve it?`,
        focusSkill: 'Problem Solving',
        type: 'Behavioral',
      },
      {
        id: 'q-3',
        question: `How do you prioritize learning a new technology like ${skill1} under tight project or exam deadlines?`,
        focusSkill: 'Adaptability',
        type: 'Behavioral',
      },
      {
        id: 'q-4',
        question: `Tell me about a team collaboration challenge and what you changed in your communication style afterward.`,
        focusSkill: 'Teamwork',
        type: 'HR',
      }
    );
  } else if (interviewType === 'Project-based') {
    questions.push(
      {
        id: 'q-1',
        question: `Walk me through the architecture of ${proj}. Why did you choose that specific tech stack?`,
        focusSkill: 'System Design',
        type: 'Project-based',
      },
      {
        id: 'q-2',
        question: `What was the biggest technical bottleneck or data modeling challenge in ${proj}, and how would you improve it today?`,
        focusSkill: 'Technical Reflection',
        type: 'Project-based',
      },
      {
        id: 'q-3',
        question: `How did you validate inputs, handle errors, or test edge cases in ${proj}?`,
        focusSkill: 'Reliability',
        type: 'Project-based',
      },
      {
        id: 'q-4',
        question: `If 10x more users started using ${proj} tomorrow, what part would fail first and how would you scale it?`,
        focusSkill: 'Scalability',
        type: 'Project-based',
      }
    );
  } else {
    questions.push(
      {
        id: 'q-1',
        question: `For a ${difficulty} ${roleTitle} role: explain the core concepts and practical trade-offs of ${skill1}.`,
        focusSkill: skill1,
        type: 'Technical',
      },
      {
        id: 'q-2',
        question: `How do you structure error handling, input validation, and clean separation of concerns when building with ${skill2}?`,
        focusSkill: skill2,
        type: 'Technical',
      },
      {
        id: 'q-3',
        question: `Walk me through ${proj}: what technical decisions are you most proud of, and what would you refactor?`,
        focusSkill: 'Project Architecture',
        type: 'Project-based',
      },
      {
        id: 'q-4',
        question: `Describe a moment where you had to debug an unexpected failure systematically. What steps did you take?`,
        focusSkill: 'Debugging & Communication',
        type: 'Behavioral',
      }
    );
  }

  return {
    welcomeMessage: `Welcome to your ${difficulty} ${interviewType} mock interview for ${roleTitle}. Submit clear, structured written answers—I will evaluate technical accuracy, clarity, relevance, completeness, and written communication quality.`,
    questions,
  };
}

export function fallbackEvaluateAnswer(
  roleTitle: string,
  question: InterviewQuestion,
  userAnswer: string
): InterviewAnswerEvaluation {
  const words = userAnswer.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const hasStructure = /(first|second|because|example|result|therefore|however|approach|trade-off|used|built)/i.test(userAnswer);
  const mentionsSkill = userAnswer.toLowerCase().includes(question.focusSkill.toLowerCase().split(' ')[0]);

  const base = wordCount >= 45 ? 74 : wordCount >= 20 ? 58 : 35;
  const bonus = (hasStructure ? 10 : 0) + (mentionsSkill ? 8 : 0);
  const technicalAccuracy = Math.min(94, base + (mentionsSkill ? 10 : 0));
  const clarity = Math.min(94, base + (hasStructure ? 12 : 0));
  const relevance = Math.min(94, base + bonus);
  const completeness = Math.min(92, wordCount >= 60 ? 82 : wordCount >= 30 ? 64 : 40);
  const communicationQuality = Math.min(94, Math.round((clarity + completeness) / 2));
  const overallQuestionScore = Math.round(
    (technicalAccuracy + clarity + relevance + completeness + communicationQuality) / 5
  );

  return {
    questionId: question.id,
    question: question.question,
    userAnswer,
    scores: {
      technicalAccuracy,
      clarity,
      relevance,
      completeness,
      communicationQuality,
    },
    overallQuestionScore,
    feedback:
      wordCount < 25
        ? 'Your written response is brief. Expand with a concrete example, technical reasoning, and measurable outcome.'
        : 'Solid foundation in your answer. Adding explicit trade-offs and concrete metrics will elevate it further for a ' +
          `${roleTitle} interview.`,
    modelAnswer: `A strong ${roleTitle} response defines the core concept of ${question.focusSkill}, walks through a concrete real-world or project example (Situation -> Technical Decision -> Result), and notes one trade-off or edge case considered.`,
    revisionTopics: [question.focusSkill, `${roleTitle} best practices`],
  };
}

export function fallbackAnalyzeJob(
  resume: ExtractedResume | null,
  jobDescription: string
): JobDescriptionAnalysis {
  const lower = jobDescription.toLowerCase();
  const lines = jobDescription.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const detectedSkills = KNOWN_SKILLS_LEXICON.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(lower);
  });

  const requiredSkills = detectedSkills.slice(0, 6);
  const preferredSkills = detectedSkills.slice(6, 11);

  const candidateNorms = new Set(
    (resume?.explicitSkills || []).map((s) => normalizeSkill(s))
  );

  const matchingSkills = requiredSkills.filter((s) => candidateNorms.has(normalizeSkill(s)));
  const missingSkills = requiredSkills.filter((s) => !candidateNorms.has(normalizeSkill(s)));
  const partiallyMatchedSkills = preferredSkills.filter((s) => candidateNorms.has(normalizeSkill(s)));

  const totalReq = Math.max(1, requiredSkills.length);
  const compatibilityPercentage = resume
    ? Math.round((matchingSkills.length / totalReq) * 80 + (partiallyMatchedSkills.length / Math.max(1, preferredSkills.length)) * 20)
    : 0;

  const titleGuess =
    lines.find((l) => l.length <= 65 && /(engineer|developer|analyst|scientist|designer|intern|tester)/i.test(l)) ||
    'Target Role from Job Description';

  return {
    jobTitle: titleGuess,
    requiredSkills,
    preferredSkills,
    experienceRequirements: /\d+\+?\s*years/i.test(jobDescription)
      ? jobDescription.match(/\d+\+?\s*years[^.\n]*/i)?.[0] || 'Check job description'
      : 'Entry-level / Fresher or unspecified',
    educationRequirements: /(bachelor|b\.tech|computer science|degree)/i.test(jobDescription)
      ? 'Bachelor degree in Computer Science or equivalent practical experience'
      : 'Not explicitly specified in posting',
    responsibilities: lines.filter((l) => /^[-•*]/.test(l)).slice(0, 5).map((l) => l.replace(/^[-•*]\s*/, '')),
    compatibilityPercentage: Math.min(100, compatibilityPercentage),
    matchingSkills,
    missingSkills,
    partiallyMatchedSkills,
    missingKeywords: missingSkills.concat(preferredSkills.filter((s) => !candidateNorms.has(normalizeSkill(s)))).slice(0, 6),
    qualificationGaps:
      missingSkills.length > 0
        ? [`Missing explicit resume evidence for: ${missingSkills.join(', ')}`]
        : ['Core extracted skills align closely with the job description.'],
    suggestedResumeImprovements: [
      missingSkills.length > 0
        ? `Add projects or hands-on coursework demonstrating ${missingSkills.slice(0, 3).join(', ')} if you have used them.`
        : 'Mirror exact terminology from the job description in your summary and project bullet points.',
      'Quantify results in your top two projects to stand out in recruiter review.',
    ],
    interviewQuestions: [
      `How does your experience with ${matchingSkills[0] || 'your primary stack'} translate to ${titleGuess}?`,
      `What steps are you taking to ramp up on ${missingSkills[0] || 'new team technologies'}?`,
      'Walk through a project where you handled data validation, debugging, or performance optimization.',
    ],
    rawJobDescription: jobDescription,
    analyzedAt: new Date().toISOString(),
    source: 'fallback',
  };
}

export function fallbackSimulateResponse(
  scenarioPrompt: string,
  addedSkills: string[],
  projectedRoles: CareerRoleMatch[]
): { summary: string; suggestedNextAction: string } {
  const top = projectedRoles[0];
  return {
    summary: `Hypothetical projection for "${scenarioPrompt}": Adding ${
      addedSkills.join(', ') || 'targeted capabilities'
    } shifts your highest deterministic role alignment toward ${top?.roleTitle || 'Full Stack Developer'} (${
      top?.matchPercentage ?? 0
    }% estimated match). Note: Projections are hypothetical estimates, not guaranteed hiring outcomes.`,
    suggestedNextAction: top?.missingCritical.length
      ? `Next highest-leverage gap for ${top.roleTitle}: learn ${top.missingCritical.slice(0, 2).join(' and ')} and ship one verified project.`
      : `Build a capstone project combining ${addedSkills.slice(0, 2).join(' and ') || 'your new skills'} and run a mock interview.`,
  };
}

export function fallbackChatReply(
  message: string,
  context: {
    candidateName: string;
    targetRoleTitle: string;
    topMatches: Array<{ roleTitle: string; matchPercentage: number; missingCritical: string[] }>;
    explicitSkills: string[];
    atsScore: number | null;
    experienceLevel: string;
  }
): string {
  const lower = message.toLowerCase();
  const top = context.topMatches[0];
  const name = context.candidateName || 'there';

  if (lower.includes('which career') || lower.includes('suits me')) {
    if (!top) {
      return `Hi ${name} — upload or paste your resume in the Resume Analyzer first so I can evaluate your actual skills against our 15 career roles.`;
    }
    return `Based on your current resume skills (${context.explicitSkills.slice(0, 6).join(', ')}), your strongest deterministic match is **${top.roleTitle}** at **${top.matchPercentage}%** compatibility. ${
      context.topMatches[1]
        ? `Runner-up is **${context.topMatches[1].roleTitle}** (${context.topMatches[1].matchPercentage}%). `
        : ''
    }Remember that match scores estimate skill overlap, not hiring probability.`;
  }

  if (lower.includes('learn next') || lower.includes('skill gap')) {
    const target = context.topMatches.find((m) => m.roleTitle === context.targetRoleTitle) || top;
    if (!target) {
      return 'Analyze your resume first so I can pinpoint the exact high-priority missing skills for your target role.';
    }
    return target.missingCritical.length > 0
      ? `For **${target.roleTitle}**, your highest-priority missing core skills are **${target.missingCritical.join(', ')}**. Open the **Career Roadmap** or **Learning Recommendations** page to tackle them step by step.`
      : `You already cover the core required skills for **${target.roleTitle}**! Focus next on building a production-grade portfolio project and practicing mock interviews.`;
  }

  if (lower.includes('resume') || lower.includes('ats')) {
    return context.atsScore !== null
      ? `Your current ATS Resume Score is **${context.atsScore}/100**. To strengthen it further, open **ATS Resume Score** and click "Improve My Resume" to rewrite project bullets with action verbs and measurable outcomes.`
      : 'Run the **ATS Resume Score** module after uploading your resume to inspect keyword gaps and generate bullet improvements.';
  }

  if (lower.includes('interview') || lower.includes('python')) {
    return `Here are 5 focused preparation questions:\n1. Explain how you structure clean error handling and modular functions in ${context.explicitSkills[0] || 'Python'}.\n2. Walk through a database schema or SQL join you built in a project.\n3. What trade-offs did you make in your flagship project?\n4. How do you debug a failing API request end to end?\n5. Describe a challenge you solved while collaborating with teammates.\n\nYou can practice these interactively in the **AI Mock Interview** module.`;
  }

  return `Here is a grounded summary based on your profile (${context.experienceLevel}): You have **${
    context.explicitSkills.length
  }** extracted skills${
    top ? ` and your top role match is **${top.roleTitle} (${top.matchPercentage}%)**` : ''
  }. Ask me about your role match, what to learn next, how to improve your resume, or project ideas!`;
}

export function fallbackPersonalizeRoadmap(
  targetRoleTitle: string,
  durationDays: 30 | 60 | 90,
  hoursPerWeek: number,
  existingSkills: string[],
  missingSkills: string[],
  projectTitles: string[]
): RoadmapPersonalization {
  const knownText =
    existingSkills.length > 0
      ? `your current skills (${existingSkills.slice(0, 4).join(', ')})`
      : 'your starting foundation';
  const focusList =
    missingSkills.length > 0
      ? missingSkills.slice(0, 4)
      : ['Core Architecture', 'Automated Testing', 'API Integration', 'Deployment'];
  const anchorProject = projectTitles[0] || 'a clean portfolio repository';

  const summary = `To bridge the gap between ${knownText} and entry-level ${targetRoleTitle} expectations over the next ${durationDays} days (${hoursPerWeek} hrs/week), prioritize ${focusList.join(', ')} with measurable weekly builds.`;

  const weekCount = durationDays === 30 ? 4 : durationDays === 60 ? 6 : 8;
  const weeklyGuidance = Array.from({ length: weekCount }, (_, idx) => {
    const weekNumber = idx + 1;
    const skill = focusList[idx % focusList.length];
    return {
      weekNumber,
      theme: `${skill} Essentials & Practice`,
      guidance:
        idx === 1 && projectTitles.length > 0
          ? `Deepen ${skill} patterns and refactor or extend '${anchorProject}' with cleaner modular structure and error handling.`
          : `Master core ${skill} concepts, solve targeted hands-on exercises, and apply them in a small standalone module with documented setup notes.`,
      milestone: `Build and document a working ${skill} mini-feature aligned with ${targetRoleTitle} workflows.`,
    };
  });

  return {
    summary,
    weeklyGuidance,
    generatedAt: new Date().toISOString(),
    source: 'fallback',
  };
}
