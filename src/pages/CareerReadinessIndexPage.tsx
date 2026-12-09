import React from 'react';
import { Award, Flame, Trophy } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { CareerIQState, NavSection, ReadinessBreakdown } from '../types/career';
import { ScoreGauge } from '../components/ui/ScoreGauge';

interface CareerReadinessIndexPageProps {
  state: CareerIQState;
  readiness: ReadinessBreakdown;
  onNavigate: (section: NavSection) => void;
}

const BADGE_CATALOG = [
  {
    name: 'Resume Ready',
    requirement: 'Analyze a resume and achieve an ATS score of 65+',
  },
  {
    name: 'Python Beginner',
    requirement: 'Demonstrate Python or core programming skills on your analyzed profile',
  },
  {
    name: 'Interview Explorer',
    requirement: 'Complete at least one AI Mock Interview session',
  },
  {
    name: 'Project Builder',
    requirement: 'Generate or bookmark personalized portfolio projects',
  },
  {
    name: 'Skill Master',
    requirement: 'Complete 3 or more career preparation activities across analyses, projects, or interviews',
  },
  {
    name: 'Career Ready',
    requirement: 'Reach an overall Career Readiness Index of 75+',
  },
];

export const CareerReadinessIndexPage: React.FC<CareerReadinessIndexPageProps> = ({
  state,
  readiness,
  onNavigate,
}) => {
  const { gamification } = state;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white font-display">
          Career Readiness Index & Motivation Milestones
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Transparent readiness composite across 5 weighted pillars. Unassessed areas display
          &quot;Not assessed&quot; rather than assuming zero ability.
        </p>
      </div>

      {/* Scoring Formula Banner */}
      <div className="rounded-xl bg-[#0B1120] border border-slate-800/80 p-4 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-3">
        <span>
          <strong className="text-white">Transparent Weights:</strong> Technical Readiness (30%) ·
          Resume Quality (20%) · Project Portfolio (20%) · Interview Prep (20%) · Profile (10%)
        </span>
        <span className="font-mono-num text-blue-400">
          {readiness.categories.filter((c) => c.score !== null).length}/5 pillars assessed
        </span>
      </div>

      {/* Main Gauge + Category Breakdown */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 rounded-xl bg-[#0D1322] border border-slate-800/80 p-6 flex flex-col items-center justify-center">
          <ScoreGauge
            score={readiness.overallScore}
            label="Overall Career Readiness"
            sublabel={
              readiness.overallScore !== null
                ? 'Calculated across assessed pillars'
                : 'Complete assessments to score'
            }
            size={172}
          />
        </div>

        <div className="lg:col-span-8 rounded-xl bg-[#0D1322] border border-slate-800/80 p-6 space-y-4">
          <h3 className="text-sm font-semibold text-white">Pillar-by-Pillar Breakdown</h3>
          <div className="space-y-3.5">
            {readiness.categories.map((cat) => (
              <div key={cat.key}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-200">
                    {cat.label} ({cat.weight}%)
                  </span>
                  <span className="font-mono-num text-slate-300">
                    {cat.score !== null ? `${cat.score} / 100 · ${cat.statusLabel}` : 'Not assessed'}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      cat.score === null
                        ? 'bg-slate-700'
                        : cat.score >= 75
                          ? 'bg-emerald-500'
                          : 'bg-blue-500'
                    }`}
                    style={{ width: `${cat.score ?? 0}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">{cat.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Strengths, Weaknesses & Progress Over Time */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 space-y-4 text-xs">
          <div>
            <h3 className="text-sm font-semibold text-emerald-400 mb-1.5">Verified Strengths</h3>
            {readiness.strengths.length > 0 ? (
              <ul className="space-y-1 text-slate-300">
                {readiness.strengths.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-500">Complete assessments to reveal strengths.</p>
            )}
          </div>

          <div className="pt-3 border-t border-slate-800/80">
            <h3 className="text-sm font-semibold text-amber-400 mb-1.5">
              Suggested Improvements & Next Actions
            </h3>
            <ul className="space-y-1.5 text-slate-300">
              {readiness.suggestedImprovements.map((imp, i) => (
                <li key={i}>• {imp}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2 mt-3">
              <button
                type="button"
                onClick={() => onNavigate('resume-analyzer')}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md cursor-pointer"
              >
                Update Resume
              </button>
              <button
                type="button"
                onClick={() => onNavigate('mock-interview')}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-md cursor-pointer"
              >
                Practice Interview
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-[#0D1322] border border-slate-800/80 p-5">
          <h3 className="text-sm font-semibold text-white mb-3">Readiness Progress Over Time</h3>
          {state.readinessHistory.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={state.readinessHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#64748B" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#6366F1' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center border border-dashed border-slate-800 rounded-lg text-xs text-slate-500">
              Progress snapshots are recorded automatically as you analyze resumes, complete tasks,
              and finish mock interviews.
            </div>
          )}
        </div>
      </div>

      {/* Career Gamification */}
      <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white font-display">
              Career Gamification & Achievement Badges
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              XP and badges are awarded exclusively for genuine completed actions.
            </p>
          </div>
          <div className="flex items-center gap-5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono-num text-blue-300 font-semibold">
              <Trophy className="w-4 h-4 text-blue-400" />
              {gamification.xp} XP
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono-num text-emerald-300 font-semibold">
              <Flame className="w-4 h-4 text-emerald-400" />
              {gamification.streakDays}d streak
            </span>
            <span className="font-mono-num text-slate-300">
              Milestones: {gamification.completedMilestones} · Goal: {gamification.weeklyGoalTasks}/wk
            </span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGE_CATALOG.map((badge) => {
            const unlocked = gamification.unlockedBadges.includes(badge.name);
            return (
              <div
                key={badge.name}
                className={`rounded-lg border p-4 flex items-start gap-3 ${
                  unlocked
                    ? 'bg-blue-500/10 border-blue-500/35'
                    : 'bg-[#080D18] border-slate-800 opacity-75'
                }`}
              >
                <Award
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    unlocked ? 'text-blue-400' : 'text-slate-600'
                  }`}
                />
                <div className="text-xs">
                  <p className={`font-semibold ${unlocked ? 'text-white' : 'text-slate-400'}`}>
                    {badge.name} · {unlocked ? 'Unlocked' : 'Locked'}
                  </p>
                  <p className="text-slate-400 mt-1">{badge.requirement}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
