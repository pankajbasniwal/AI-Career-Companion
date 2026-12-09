import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { CareerRoleMatch, ExtractedResume, NavSection } from '../types/career';
import { apiClient } from '../services/apiClient';

interface CareerRecommendationsPageProps {
  resume: ExtractedResume | null;
  matches: CareerRoleMatch[];
  selectedRoleId: string;
  onSelectRole: (roleId: string) => void;
  onNavigate: (section: NavSection) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, desc?: string) => void;
}

export const CareerRecommendationsPage: React.FC<CareerRecommendationsPageProps> = ({
  resume,
  matches,
  selectedRoleId,
  onSelectRole,
  onNavigate,
  onNotify,
}) => {
  const [showAll, setShowAll] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiExplanations, setAiExplanations] = useState<
    Record<string, { suitabilityExplanation: string; nextSteps: string[] }>
  >({});

  if (!resume) {
    return (
      <div className="rounded-xl bg-[#0D1322] border border-slate-800 p-8 text-center max-w-xl mx-auto mt-8">
        <h2 className="text-lg font-bold text-white font-display">Career Role Matching Engine</h2>
        <p className="text-sm text-slate-400 mt-2">
          Analyze a resume first so CareerIQ can deterministically match your skills against 15
          career paths.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('resume-analyzer')}
          className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer"
        >
          Go to Resume Analyzer
        </button>
      </div>
    );
  }

  const displayedMatches = showAll ? matches : matches.slice(0, 5);
  const chartData = matches.slice(0, 8).map((m) => ({
    name: m.roleTitle.replace(' Developer', '').replace(' Engineer', ' Eng.'),
    score: m.matchPercentage,
  }));

  const handleExplainWithAI = async () => {
    setLoadingAI(true);
    try {
      const res = await apiClient.explainCareerMatches(resume, matches.slice(0, 5));
      setAiExplanations(res.explanations);
      onNotify(
        'success',
        'Role explanations updated',
        res.warning || 'Generated tailored career suitability insights for your top 5 matches.'
      );
    } catch (err) {
      onNotify('error', 'Failed to fetch explanations', err instanceof Error ? err.message : 'Error');
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white font-display">
            Career Role Recommendations (Top 5 & Full 15-Role Matrix)
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Weighted deterministic scoring: Required skills (65%) · Preferred (25%) · Supporting
            (10%) with missing-critical penalties.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={loadingAI}
            onClick={handleExplainWithAI}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 rounded-lg whitespace-nowrap cursor-pointer"
          >
            {loadingAI ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            AI Suitability Insights
          </button>
          <button
            type="button"
            onClick={() => setShowAll((s) => !s)}
            className="px-4 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg whitespace-nowrap cursor-pointer"
          >
            {showAll ? 'Show Top 5 Only' : 'Show All 15 Roles'}
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-400 bg-[#0B1120] border border-slate-800/80 rounded-lg px-4 py-2.5">
        Scoring clarity: Role compatibility percentages measure skill overlap against predefined
        entry-level benchmarks—they are estimates, not hiring probabilities.
      </p>

      {/* Compatibility Chart */}
      <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5">
        <h3 className="text-sm font-semibold text-white mb-3">Career Compatibility Overview</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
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

      {/* Role Match Cards */}
      <div className="grid md:grid-cols-2 gap-5">
        {displayedMatches.map((role, index) => {
          const isSelected = role.roleId === selectedRoleId;
          const explanation =
            aiExplanations[role.roleId]?.suitabilityExplanation || role.suitabilityExplanation;
          const nextSteps = aiExplanations[role.roleId]?.nextSteps || role.nextSteps;

          return (
            <div
              key={role.roleId}
              className={`rounded-xl bg-[#0D1322] border p-5 flex flex-col justify-between space-y-4 ${
                isSelected ? 'border-blue-500/60' : 'border-slate-800/80'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-400">
                      #{index + 1} · {role.category}
                    </p>
                    <h3 className="text-lg font-bold text-white mt-0.5">{role.roleTitle}</h3>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono-num text-2xl font-bold text-blue-400">
                      {role.matchPercentage}%
                    </span>
                    <p className="text-[11px] text-slate-500">Skill Match</p>
                  </div>
                </div>

                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                    style={{ width: `${role.matchPercentage}%` }}
                  />
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{explanation}</p>

                <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                  <div>
                    <p className="text-emerald-400 font-medium mb-1">Matched Skills</p>
                    <p className="text-slate-300">
                      {[...role.matchedRequired, ...role.matchedPreferred].join(', ') || 'None yet'}
                    </p>
                  </div>
                  <div>
                    <p className="text-amber-400 font-medium mb-1">Missing Core Skills</p>
                    <p className="text-slate-300">
                      {role.missingCritical.join(', ') || 'All core prerequisites met'}
                    </p>
                  </div>
                </div>

                {role.partialSkills.length > 0 && (
                  <p className="text-xs text-indigo-300">
                    Partially demonstrated: {role.partialSkills.join(', ')}
                  </p>
                )}

                {role.relevantProjects.length > 0 && (
                  <p className="text-xs text-slate-400">
                    Relevant resume projects:{' '}
                    <span className="text-slate-200">{role.relevantProjects.join(', ')}</span>
                  </p>
                )}

                {nextSteps.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/70">
                    <p className="text-[11px] font-medium text-slate-400 mb-1">
                      Recommended Next Steps
                    </p>
                    <ul className="text-xs text-slate-300 space-y-1">
                      {nextSteps.slice(0, 2).map((step, idx) => (
                        <li key={idx}>• {step}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => {
                    onSelectRole(role.roleId);
                    onNotify('info', 'Target role updated', `${role.roleTitle} is now your active target role.`);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-blue-600 hover:bg-blue-500 text-white'
                  }`}
                >
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {isSelected ? 'Active Target Role' : 'Set as Target Role'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectRole(role.roleId);
                    onNavigate('skill-gap');
                  }}
                  className="text-xs font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap cursor-pointer"
                >
                  Inspect Skill Gaps →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
