import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  FileCheck2,
  FileSearch,
  Map,
  MessageSquareCode,
  SearchCheck,
  UserCheck,
} from 'lucide-react';
import {
  CareerIQState,
  CareerRoleMatch,
  NavSection,
  ReadinessBreakdown,
} from '../types/career';
import { computeSkillGapsForRole } from '../utils/careerEngine';

interface DashboardPageProps {
  state: CareerIQState;
  roleMatches: CareerRoleMatch[];
  readiness: ReadinessBreakdown;
  onNavigate: (section: NavSection) => void;
  onLoadSample: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  state,
  roleMatches,
  readiness,
  onNavigate,
  onLoadSample,
}) => {
  const candidateName =
    state.onboarding.fullName || state.resume?.personal.name || 'Candidate';
  const topMatch = roleMatches[0] || null;
  const targetMatch =
    roleMatches.find((r) => r.roleId === state.selectedRoleId) || topMatch;

  const skillGaps = state.resume
    ? computeSkillGapsForRole(state.resume, state.selectedRoleId)
    : [];
  const matchedCount = skillGaps.filter((g) => g.status === 'Matched').length;
  const missingCount = skillGaps.filter((g) => g.status === 'Missing').length;

  const savedProjectsCount = state.customProjects.filter((p) => p.saved).length;

  const avgInterviewScore =
    state.interviewHistory.length > 0
      ? Math.round(
          state.interviewHistory.reduce((s, i) => s + i.overallScore, 0) /
            state.interviewHistory.length
        )
      : null;

  // Chart 1: Skill Distribution from parsed resume
  const skillDistributionData = state.resume
    ? [
        { category: 'Languages', count: state.resume.technicalSkills.languages.length },
        { category: 'Frameworks', count: state.resume.technicalSkills.frameworks.length },
        { category: 'Databases', count: state.resume.technicalSkills.databases.length },
        { category: 'Tools', count: state.resume.technicalSkills.tools.length },
        { category: 'Cloud', count: state.resume.technicalSkills.cloud.length },
      ]
    : [];

  // Chart 2: Top 5 Career Role Compatibility
  const roleChartData = state.resume
    ? roleMatches.slice(0, 5).map((m) => ({
        role: m.roleTitle.replace(' Developer', '').replace(' Engineer', ' Eng.'),
        match: m.matchPercentage,
      }))
    : [];

  // Chart 3: Role Readiness & Interview Comparison (if interview history exists)
  const interviewTrendData = state.interviewHistory
    .slice(0, 6)
    .reverse()
    .map((session, idx) => ({
      session: `Run ${idx + 1}`,
      score: session.overallScore,
    }));

  // Chart 4: Readiness Breakdown
  const readinessChartData = readiness.categories.map((c) => ({
    name: c.label.split(' ')[0],
    score: c.score ?? 0,
    assessed: c.score !== null,
  }));

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div>
          <p className="text-xs font-medium text-blue-400">Career Command Center</p>
          <h2 className="text-2xl font-bold text-white font-display tracking-tight mt-1">
            Welcome back, {candidateName}!
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {state.resume
              ? `Active target: ${targetMatch?.roleTitle || 'Full Stack Developer'} · ${state.resume.explicitSkills.length} extracted skills`
              : 'Upload or paste your resume to unlock deterministic role matching, ATS scoring, and tailored interview prep.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!state.resume && (
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-indigo-200 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Load Sample Candidate
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('resume-analyzer')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileSearch className="w-3.5 h-3.5" />
            {state.resume ? 'Update Resume' : 'Analyze Resume'}
          </button>
        </div>
      </div>

      {/* KPI Metric Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-4">
          <p className="text-xs text-slate-400">Readiness Index</p>
          <p className="font-mono-num text-2xl font-bold text-white mt-1.5">
            {readiness.overallScore !== null ? `${readiness.overallScore}/100` : 'Not assessed'}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Weighted composite</p>
        </div>

        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-4">
          <p className="text-xs text-slate-400">ATS Resume Score</p>
          <p className="font-mono-num text-2xl font-bold text-blue-400 mt-1.5">
            {state.atsAnalysis ? `${state.atsAnalysis.overallScore}/100` : '—'}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {state.atsAnalysis ? 'Structure & keywords' : 'Run ATS analyzer'}
          </p>
        </div>

        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-4">
          <p className="text-xs text-slate-400">Top Career Match</p>
          <p className="text-sm font-semibold text-white mt-2 truncate">
            {state.resume && topMatch ? topMatch.roleTitle : 'Pending resume'}
          </p>
          <p className="font-mono-num text-xs text-indigo-300 mt-1">
            {state.resume && topMatch ? `${topMatch.matchPercentage}% skill overlap` : 'Upload resume'}
          </p>
        </div>

        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-4">
          <p className="text-xs text-slate-400">Matched vs Missing</p>
          <p className="font-mono-num text-2xl font-bold text-white mt-1.5">
            {state.resume ? `${matchedCount} / ${missingCount}` : '—'}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">For target role</p>
        </div>

        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-4">
          <p className="text-xs text-slate-400">Project Blueprints</p>
          <p className="font-mono-num text-2xl font-bold text-emerald-400 mt-1.5">
            {state.customProjects.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {savedProjectsCount > 0
              ? `${savedProjectsCount} bookmarked`
              : 'AI Project Recommender'}
          </p>
        </div>

        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-4">
          <p className="text-xs text-slate-400">Mock Interviews</p>
          <p className="font-mono-num text-2xl font-bold text-white mt-1.5">
            {avgInterviewScore !== null ? `${avgInterviewScore}%` : '0 runs'}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {state.interviewHistory.length} completed session(s)
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-xl bg-[#0B1120] border border-slate-800/80 p-5">
        <div className="flex items-center justify-between mb-3.5">
          <h3 className="text-sm font-semibold text-white">Quick Actions</h3>
          <span className="text-xs text-slate-500">Jump directly into any workflow</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Analyze Resume', section: 'resume-analyzer' as NavSection, icon: FileSearch },
            { label: 'Explore Careers', section: 'career-recommendations' as NavSection, icon: Compass },
            { label: 'Career Roadmap', section: 'career-roadmap' as NavSection, icon: Map },
            { label: 'Start Mock Interview', section: 'mock-interview' as NavSection, icon: MessageSquareCode },
            { label: 'Learning Guides', section: 'learning-recommendations' as NavSection, icon: BookOpen },
            { label: 'Analyze Job Description', section: 'job-analyzer' as NavSection, icon: SearchCheck },
          ].map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.section}
                type="button"
                onClick={() => onNavigate(act.section)}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#111827] hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 truncate">
                  <Icon className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="truncate">{act.label}</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Career Role Compatibility Chart */}
        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Top 5 Career Role Compatibility</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Deterministic weighted skill match (not a hiring probability)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('career-recommendations')}
              className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer"
            >
              View all 15
            </button>
          </div>
          {roleChartData.length > 0 ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={roleChartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} stroke="#64748B" fontSize={11} />
                  <YAxis type="category" dataKey="role" stroke="#94A3B8" fontSize={11} width={110} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="match" fill="#3B82F6" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-60 flex flex-col items-center justify-center text-center border border-dashed border-slate-800 rounded-lg p-4">
              <p className="text-sm text-slate-300">No resume analyzed yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Analyze a resume or load the sample student to inspect role matches.
              </p>
            </div>
          )}
        </div>

        {/* Skill Distribution Chart */}
        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Extracted Technical Skill Distribution</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Categorized from your parsed resume sections
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('skill-gap')}
              className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer"
            >
              Skill gaps
            </button>
          </div>
          {skillDistributionData.length > 0 ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillDistributionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="category" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="#6366F1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-60 flex flex-col items-center justify-center text-center border border-dashed border-slate-800 rounded-lg p-4">
              <p className="text-sm text-slate-300">Skill distribution pending</p>
              <p className="text-xs text-slate-500 mt-1">
                Upload a PDF or paste resume text to chart your stack.
              </p>
            </div>
          )}
        </div>

        {/* Readiness Breakdown */}
        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Readiness Breakdown by Pillar</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Technical 30% · Resume 20% · Projects 20% · Interview 20% · Profile 10%
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('readiness-index')}
              className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer"
            >
              Details
            </button>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={readinessChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#64748B" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="score" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Interview Performance & Recent Activity */}
        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Interview Scores & Recent Activity</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Mock interview progression & earned XP actions
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('mock-interview')}
                className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer"
              >
                Practice interview
              </button>
            </div>

            {interviewTrendData.length > 0 ? (
              <div className="h-36 mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={interviewTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                    <XAxis dataKey="session" stroke="#94A3B8" fontSize={11} />
                    <YAxis domain={[0, 100]} stroke="#64748B" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        borderColor: '#334155',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="score" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-slate-800 p-4 text-center mb-4">
                <p className="text-xs text-slate-400">
                  No mock interviews completed yet. Run a practice or timed interview to chart your scores.
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-slate-800/80 pt-3">
            <p className="text-xs font-medium text-slate-300 mb-2">Recent Verified Activity</p>
            {state.gamification.activityLog.length > 0 ? (
              <ul className="space-y-1.5">
                {state.gamification.activityLog.slice(0, 3).map((act) => (
                  <li key={act.id} className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 truncate pr-3">{act.action}</span>
                    <span className="font-mono-num text-emerald-400 shrink-0">+{act.xpEarned} XP</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <FileCheck2 className="w-3.5 h-3.5" />
                Complete resume analysis, project generation, or mock interviews to earn XP.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
