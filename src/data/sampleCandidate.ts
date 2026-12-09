import { CandidateOnboarding, ExtractedResume } from '../types/career';

export const SAMPLE_RESUME_TEXT = `AARAV SHARMA
Bengaluru, India | aarav.sharma.dev@example.com | +91-98765-43210
GitHub: https://github.com/aarav-sharma-demo | LinkedIn: https://linkedin.com/in/aarav-sharma-demo

SUMMARY
Final-year B.Tech Computer Science & Engineering student passionate about backend systems, web applications, and data-driven software. Experienced in Python, JavaScript, HTML, CSS, and SQL with hands-on academic projects and a summer software internship.

EDUCATION
B.Tech in Computer Science and Engineering — National Institute of Technology (2022 – 2026)
Relevant Coursework: Data Structures & Algorithms, Database Management Systems, Operating Systems, Computer Networks
Academic Achievement: Dean's Merit List (2024), 8.6 CGPA

TECHNICAL SKILLS
Programming Languages: Python, JavaScript, SQL, HTML, CSS
Frameworks & Libraries: Flask, Bootstrap
Databases: MySQL, SQLite
Tools & Platforms: Git, GitHub, VS Code, Postman

INTERNSHIP EXPERIENCE
Software Development Intern — NovaGrid Software Solutions (May 2025 – July 2025)
- Built REST API endpoints in Python Flask to serve student attendance reports from MySQL.
- Wrote SQL queries to clean and aggregate 12,000+ weekly attendance records.
- Collaborated with a 4-person engineering squad using Git feature branches and code reviews.

PROJECTS
1. Smart Campus Resource Booking System (Python, Flask, MySQL, HTML, CSS, JavaScript)
- Designed a web portal for students to reserve lab equipment and seminar halls with conflict detection.
- Implemented user authentication and role checks for students and lab coordinators.

2. Personal Expense & Budget Analytics Tracker (Python, SQLite, JavaScript, HTML, CSS)
- Created an expense tracking web tool with monthly category breakdowns and CSV export.
- Reduced manual spreadsheet tracking effort for 40+ beta student testers.

3. Study Buddy Flashcard Quiz App (HTML, CSS, JavaScript)
- Built a browser-based spaced repetition flashcard app persisted in localStorage.

CERTIFICATIONS
- Python for Everybody Specialization (Online Coursework)
- SQL Basics Certification

SOFT SKILLS
Problem Solving, Team Collaboration, Technical Documentation, Time Management`;

export const SAMPLE_ONBOARDING: CandidateOnboarding = {
  fullName: 'Aarav Sharma',
  email: 'aarav.sharma.dev@example.com',
  educationLevel: "Bachelor's Degree (B.Tech / B.E.)",
  institution: 'National Institute of Technology',
  degreeSpecialization: 'B.Tech Computer Science & Engineering',
  graduationYear: '2026',
  preferredDomain: 'Full Stack & Backend Engineering',
  experienceLevel: 'Fresher',
  careerGoals: 'Secure a Software Engineer or Full Stack Developer role upon graduation while strengthening React, TypeScript, and Docker.',
  completed: true,
};

export const SAMPLE_EXTRACTED_RESUME: ExtractedResume = {
  personal: {
    name: 'Aarav Sharma',
    email: 'aarav.sharma.dev@example.com',
    phone: '+91-98765-43210',
    location: 'Bengaluru, India',
    portfolioUrl: '',
    linkedinUrl: 'https://linkedin.com/in/aarav-sharma-demo',
    githubUrl: 'https://github.com/aarav-sharma-demo',
  },
  education: [
    {
      degree: 'B.Tech in Computer Science and Engineering',
      institution: 'National Institute of Technology',
      graduationYear: '2026',
      coursework: ['Data Structures & Algorithms', 'Database Management Systems', 'Operating Systems', 'Computer Networks'],
      achievements: ["Dean's Merit List (2024)", '8.6 CGPA'],
    },
  ],
  technicalSkills: {
    languages: ['Python', 'JavaScript', 'SQL', 'HTML', 'CSS'],
    frameworks: ['Flask', 'Bootstrap'],
    databases: ['MySQL', 'SQLite'],
    tools: ['Git', 'GitHub', 'VS Code', 'Postman'],
    cloud: [],
    otherTech: ['REST APIs', 'Data Structures'],
  },
  professional: {
    internships: [
      {
        role: 'Software Development Intern',
        company: 'NovaGrid Software Solutions',
        duration: 'May 2025 – July 2025',
        highlights: [
          'Built REST API endpoints in Python Flask to serve student attendance reports from MySQL.',
          'Wrote SQL queries to clean and aggregate 12,000+ weekly attendance records.',
          'Collaborated with a 4-person engineering squad using Git feature branches and code reviews.',
        ],
      },
    ],
    workExperience: [],
    certifications: ['Python for Everybody Specialization', 'SQL Basics Certification'],
    projects: [
      {
        title: 'Smart Campus Resource Booking System',
        technologies: ['Python', 'Flask', 'MySQL', 'HTML', 'CSS', 'JavaScript'],
        description: 'Designed a web portal for students to reserve lab equipment and seminar halls with conflict detection.',
        outcomes: ['Implemented user authentication and role checks for students and lab coordinators.'],
      },
      {
        title: 'Personal Expense & Budget Analytics Tracker',
        technologies: ['Python', 'SQLite', 'JavaScript', 'HTML', 'CSS'],
        description: 'Created an expense tracking web tool with monthly category breakdowns and CSV export.',
        outcomes: ['Reduced manual spreadsheet tracking effort for 40+ beta student testers.'],
      },
      {
        title: 'Study Buddy Flashcard Quiz App',
        technologies: ['HTML', 'CSS', 'JavaScript'],
        description: 'Built a browser-based spaced repetition flashcard app persisted in localStorage.',
        outcomes: [],
      },
    ],
    responsibilities: ['Collaborated with a 4-person engineering squad using Git feature branches and code reviews.'],
    achievements: ["Dean's Merit List (2024)", '8.6 CGPA'],
  },
  additional: {
    softSkills: ['Problem Solving', 'Team Collaboration', 'Technical Documentation', 'Time Management'],
    interests: ['Backend Systems', 'Web Applications', 'Data-Driven Software'],
    careerDomain: 'Software Engineering',
    experienceLevel: 'Fresher',
  },
  explicitSkills: ['Python', 'JavaScript', 'SQL', 'HTML', 'CSS', 'Flask', 'Bootstrap', 'MySQL', 'SQLite', 'Git', 'GitHub', 'Postman', 'REST APIs', 'Data Structures'],
  inferredSkills: ['Authentication', 'Database Design'],
  rawText: SAMPLE_RESUME_TEXT,
  fileName: 'Aarav_Sharma_Sample_Resume.pdf',
  analyzedAt: new Date().toISOString(),
  analysisSource: 'sample',
};
