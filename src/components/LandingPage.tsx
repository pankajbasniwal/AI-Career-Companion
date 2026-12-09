import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  Compass,
  FileSearch,
  GraduationCap,
  Layers,
  MessageSquareCode,
  ShieldCheck,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onLoadSample: () => void;
  onEnterWorkspaceDirect: () => void;
  hasExistingProfile: boolean;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onGetStarted,
  onLoadSample,
  onEnterWorkspaceDirect,
  hasExistingProfile,
}) => {
  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col">
      {/* Top Bar Contract: Brand Wordmark | 4 concise single-line links | 1 Primary CTA */}
      <header className="sticky top-0 z-30 bg-[#070B14]/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-[1280px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-xl font-bold tracking-tight text-white font-display whitespace-nowrap shrink-0"
          >
            CareerIQ
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a
              href="#features"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#preview"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Platform Preview
            </a>
            <a
              href="#for-students"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              For Students
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={hasExistingProfile ? onEnterWorkspaceDirect : onGetStarted}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {hasExistingProfile ? 'Open Dashboard' : 'Get Started'}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="max-w-[1280px] mx-auto px-6 pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-wide text-blue-400 mb-3">
                CareerIQ · AI Career Companion
              </p>
              <h1
                className="font-display font-bold text-white tracking-tight leading-[1.1] max-w-2xl"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
              >
                Your Career. Your Potential. Powered by AI.
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed mt-5 max-w-xl">
                Analyze your resume, discover career opportunities, identify missing skills, and
                prepare for your dream job with your personal AI career companion.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 mt-8">
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-blue-950/50"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#features"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Features
                </a>
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="text-sm font-medium text-indigo-300 hover:text-indigo-200 underline underline-offset-4 px-2 py-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Load Sample Candidate
                </button>
              </div>

              <div className="mt-10 pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-6 max-w-lg">
                <div>
                  <p className="font-mono-num text-2xl font-bold text-white">15</p>
                  <p className="text-xs text-slate-400 mt-0.5">Weighted Career Roles</p>
                </div>
                <div>
                  <p className="font-mono-num text-2xl font-bold text-white">5+</p>
                  <p className="text-xs text-slate-400 mt-0.5">Tailored Portfolio Projects</p>
                </div>
                <div>
                  <p className="font-mono-num text-2xl font-bold text-white">100%</p>
                  <p className="text-xs text-slate-400 mt-0.5">Transparent Scoring</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full rounded-2xl overflow-hidden border border-slate-800 bg-[#0B1120] min-h-[340px] lg:min-h-[430px] flex flex-col justify-end">
                <img
                  src="/src/assets/images/hero_career_workspace_1796802037269.jpg"
                  alt="CareerIQ dark analytical workspace showing career progression charts"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/45 to-transparent" />
                <div className="relative z-10 p-6 sm:p-7">
                  <p className="text-xs text-slate-300">
                    Discover your potential · Bridge your skill gaps · Become career-ready
                  </p>
                  <p className="text-base font-semibold text-white mt-1.5">
                    PDF Resume Parsing, Deterministic Role Matching, and Interactive Interview Prep
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights Bento Grid */}
        <section id="features" className="max-w-[1280px] mx-auto px-6 py-16 border-t border-slate-800/70">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium text-blue-400 mb-2">Platform Capabilities</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-display tracking-tight">
              Built for practical job readiness, not vague guesswork
            </h2>
            <p className="text-sm sm:text-base text-slate-400 mt-2.5 leading-relaxed">
              Every module works together on top of your parsed resume and verified career benchmarks.
            </p>
          </div>

          <div className="grid md:grid-cols-6 gap-5">
            <div className="md:col-span-3 rounded-xl bg-[#0D1322] border border-slate-800/80 p-6">
              <FileSearch className="w-5 h-5 text-blue-400 mb-3" />
              <h3 className="text-lg font-semibold text-white">Resume Analyzer & ATS Score</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Upload PDFs or paste resume text. CareerIQ separates explicitly stated skills from
                inferred competencies, scores ATS structure across 5 categories, and generates
                side-by-side section rewrites downloadable as PDF.
              </p>
            </div>

            <div className="md:col-span-3 rounded-xl bg-[#0D1322] border border-slate-800/80 p-6">
              <Compass className="w-5 h-5 text-indigo-400 mb-3" />
              <h3 className="text-lg font-semibold text-white">Deterministic Career Role Matching</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Compares your verified profile against 15 tech, data, cloud, security, and design
                roles using weighted Required, Preferred, and Supporting skill logic—never random
                numbers.
              </p>
            </div>

            <div className="md:col-span-2 rounded-xl bg-[#0D1322] border border-slate-800/80 p-6">
              <BookOpen className="w-5 h-5 text-blue-400 mb-3" />
              <h3 className="text-base font-semibold text-white">30/60/90-Day Career Roadmap</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Turn actual missing skills into weekly XP checklists, verified learning links, and
                Gemini-personalized milestones.
              </p>
            </div>

            <div className="md:col-span-2 rounded-xl bg-[#0D1322] border border-slate-800/80 p-6">
              <MessageSquareCode className="w-5 h-5 text-indigo-400 mb-3" />
              <h3 className="text-base font-semibold text-white">AI Mock Interviewer</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Practice Technical, HR, Behavioral, or Project interviews in timed or practice mode
                with rubric feedback and model answers.
              </p>
            </div>

            <div className="md:col-span-2 rounded-xl bg-[#0D1322] border border-slate-800/80 p-6">
              <SlidersHorizontal className="w-5 h-5 text-blue-400 mb-3" />
              <h3 className="text-base font-semibold text-white">What-If Career Simulator</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Test hypothetical skill additions like React, SQL, or Docker and immediately inspect
                projected role unlocks.
              </p>
            </div>

            <div className="md:col-span-3 rounded-xl bg-[#0D1322] border border-slate-800/80 p-6">
              <Briefcase className="w-5 h-5 text-indigo-400 mb-3" />
              <h3 className="text-base font-semibold text-white">
                Job Description Analyzer & Opportunity Matcher
              </h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Paste any job posting to reveal qualification gaps, missing keywords, and targeted
                interview questions—plus browse matched sample internships and entry-level roles.
              </p>
            </div>

            <div className="md:col-span-3 rounded-xl bg-[#0D1322] border border-slate-800/80 p-6">
              <Bot className="w-5 h-5 text-blue-400 mb-3" />
              <h3 className="text-base font-semibold text-white">
                Context-Aware AI Career Assistant
              </h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Ask why a role score is low, what project to build next, or how to prepare for
                campus placements—grounded strictly in your real profile.
              </p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="max-w-[1280px] mx-auto px-6 py-16 border-t border-slate-800/70">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium text-blue-400 mb-2">Workflow</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-display tracking-tight">
              How CareerIQ turns a resume into an actionable plan
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="rounded-xl bg-[#0B1120] border border-slate-800/80 p-6">
              <p className="font-mono-num text-xs font-semibold text-blue-400 mb-2">01. Extract</p>
              <h3 className="text-lg font-semibold text-white">Parse PDF or Resume Text</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Client-side PDF.js extracts clean text before structured Gemini parsing organizes
                education, technical stack, internships, and projects without fabricating credentials.
              </p>
            </div>

            <div className="rounded-xl bg-[#0B1120] border border-slate-800/80 p-6">
              <p className="font-mono-num text-xs font-semibold text-indigo-400 mb-2">02. Evaluate</p>
              <h3 className="text-lg font-semibold text-white">Deterministic Matching & ATS</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Transparent weighted algorithms compute ATS readability and compatibility across 15
                roles, while Gemini translates numbers into plain-English next steps.
              </p>
            </div>

            <div className="rounded-xl bg-[#0B1120] border border-slate-800/80 p-6">
              <p className="font-mono-num text-xs font-semibold text-blue-400 mb-2">03. Bridge</p>
              <h3 className="text-lg font-semibold text-white">Projects, Learning & Interviews</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Study curated free guides, build missing-skill portfolio projects, and practice
                role-specific mock interviews to raise your Career Readiness Index.
              </p>
            </div>
          </div>
        </section>

        {/* Dashboard Preview Section */}
        <section id="preview" className="max-w-[1280px] mx-auto px-6 py-16 border-t border-slate-800/70">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-indigo-400 mb-2">Workspace Preview</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white font-display tracking-tight">
                A unified command center for your job search
              </h2>
              <p className="text-sm sm:text-base text-slate-400 mt-3 leading-relaxed">
                Inspect your Career Readiness Index, ATS health, role match distribution, and skill
                gap progress from one calm, responsive dashboard.
              </p>
              <div className="mt-6 space-y-3 text-sm text-slate-300">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                  <span>Works immediately in Demo Mode even when AI keys are offline</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Layers className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                  <span>All 15 workspace modules wired with persistent local progress</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Compass className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                  <span>Interactive Recharts analytics for skills, roles, and readiness</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onLoadSample}
                className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Try Live Demo with Sample Student
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-[#0B1120] border border-slate-800 p-5 sm:p-6 shadow-2xl">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div>
                    <p className="text-xs text-slate-400">Sample Candidate Preview</p>
                    <p className="text-base font-semibold text-white mt-0.5">
                      Aarav Sharma · B.Tech CSE (2026)
                    </p>
                  </div>
                  <span className="text-xs font-mono-num text-blue-400">Readiness 63 / 100</span>
                </div>

                <div className="grid sm:grid-cols-3 gap-4 mt-5">
                  <div className="rounded-lg bg-[#0F172A] border border-slate-800/80 p-3.5">
                    <p className="text-xs text-slate-400">Top Role Match</p>
                    <p className="text-sm font-semibold text-white mt-1">Python Developer</p>
                    <p className="font-mono-num text-lg font-bold text-blue-400 mt-1">68%</p>
                  </div>
                  <div className="rounded-lg bg-[#0F172A] border border-slate-800/80 p-3.5">
                    <p className="text-xs text-slate-400">ATS Resume Score</p>
                    <p className="text-sm font-semibold text-white mt-1">Strong Structure</p>
                    <p className="font-mono-num text-lg font-bold text-indigo-400 mt-1">79 / 100</p>
                  </div>
                  <div className="rounded-lg bg-[#0F172A] border border-slate-800/80 p-3.5">
                    <p className="text-xs text-slate-400">Key Skill Gaps</p>
                    <p className="text-sm font-semibold text-white mt-1">High Priority</p>
                    <p className="font-mono-num text-lg font-bold text-amber-400 mt-1">FastAPI, Docker</p>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5">
                  {[
                    { label: 'Python Developer', pct: 68 },
                    { label: 'Backend Developer', pct: 64 },
                    { label: 'Data Analyst', pct: 58 },
                    { label: 'Full Stack Developer', pct: 54 },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-300">{item.label}</span>
                        <span className="font-mono-num text-slate-400">{item.pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits for Students and Freshers */}
        <section id="for-students" className="max-w-[1280px] mx-auto px-6 py-16 border-t border-slate-800/70">
          <div className="rounded-2xl bg-[#0D1322] border border-slate-800 p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-400 mb-2">
                <GraduationCap className="w-4 h-4" />
                <span>Designed for College Students, Freshers & Early-Career Seekers</span>
              </div>
              <h2 className="text-2xl font-bold text-white font-display tracking-tight">
                Stop applying blindly. Know exactly what to fix before placement season.
              </h2>
              <p className="text-sm text-slate-400 mt-2.5 leading-relaxed">
                CareerIQ highlights what your resume genuinely demonstrates, warns against unverified
                claims, links to trusted free documentation, and turns missing skills into a
                week-by-week plan.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Start Your Assessment
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-800/80 py-8 px-6">
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="font-medium text-slate-300">
            CareerIQ – AI Career Companion · Discover your potential. Bridge your skill gaps. Become
            career-ready.
          </p>
          <p>Deterministic matching + server-side AI · Local browser persistence</p>
        </div>
      </footer>
    </div>
  );
};
