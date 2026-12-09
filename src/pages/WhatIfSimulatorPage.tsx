import React, { useState } from 'react';
import { Loader2, Plus, Sparkles, X } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import { CareerRoleMatch, ExtractedResume } from '../types/career';
import { computeRoleMatches } from '../utils/careerEngine';
import { apiClient } from '../services/apiClient';

interface WhatIfSimulatorPageProps {
  resume: ExtractedResume | null;
  currentMatches: CareerRoleMatch[];
  onNotify: (type: 'success' | 'error' | 'info', title: string, desc?: string) => void;
}

const PRESET_SCENARIOS = [
  { label: 'What if I learn React?', skills: ['React', 'TypeScript'] },
  { label: 'What if I learn Python and SQL?', skills: ['Python', 'SQL'] },
  { label: 'What if I complete three full-stack projects?', skills: ['React', 'Node.js', 'REST APIs', 'Docker'] },
  { label: 'What if I learn Cloud & Docker?', skills: ['Cloud', 'Docker', 'CI/CD', 'Linux'] },
];

export const WhatIfSimulatorPage: React.FC<WhatIfSimulatorPageProps> = ({
  resume,
  currentMatches,
  onNotify,
}) => {
  const [simulatedSkills, setSimulatedSkills] = useState<string[]>(['React', 'TypeScript']);
  const [skillInput, setSkillInput] = useState('');
  const [scenarioPrompt, setScenarioPrompt] = useState('What if I learn React and TypeScript?');
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<{ summary: string; suggestedNextAction: string } | null>(null);

  const projectedMatches = computeRoleMatches(resume, simulatedSkills);

  const comparison = projectedMatches.slice(0, 6).map((proj) => {
    const curr = currentMatches.find((c) => c.roleId === proj.roleId);
    return {
      roleId: proj.roleId,
      roleTitle: proj.roleTitle,
      current: curr?.matchPercentage ?? 0,
      projected: proj.matchPercentage,
      delta: proj.matchPercentage - (curr?.matchPercentage ?? 0),
      remainingGaps: proj.missingCritical,
    };
  });

  const newlyUnlocked = comparison.filter((c) => c.current < 60 && c.projected >= 60);

  const handleAddSkill = () => {
    const val = skillInput.trim();
    if (!val) return;
    if (!simulatedSkills.includes(val)) {
      const next = [...simulatedSkills, val];
      setSimulatedSkills(next);
      setScenarioPrompt(`What if I learn ${next.join(', ')}?`);
    }
    setSkillInput('');
  };

  const handleRunAdvisor = async () => {
    setLoadingAI(true);
    try {
      const res = await apiClient.simulateCareerPath(
        resume,
        scenarioPrompt,
        simulatedSkills,
        projectedMatches
      );
      setAiAdvice({ summary: res.summary, suggestedNextAction: res.suggestedNextAction });
    } catch (err) {
      onNotify('error', 'Simulation advice failed', err instanceof Error ? err.message : 'Error');
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white font-display">What-If Career Simulator</h2>
        <p className="text-sm text-slate-400 mt-1">
          Simulate adding skills or completing projects using our deterministic scoring engine to
          preview hypothetical role unlocks.
        </p>
      </div>

      <p className="text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/25 rounded-lg px-4 py-2.5">
        Hypothetical projection notice: Simulated compatibility scores estimate potential skill
        coverage if you genuinely master these competencies—they are not guaranteed hiring outcomes.
      </p>

      {/* Scenario Builder */}
      <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {PRESET_SCENARIOS.map((sc) => (
            <button
              key={sc.label}
              type="button"
              onClick={() => {
                setSimulatedSkills(sc.skills);
                setScenarioPrompt(sc.label);
              }}
              className="px-3 py-1.5 text-xs font-medium text-indigo-200 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 rounded-lg cursor-pointer"
            >
              {sc.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
            placeholder="Add a hypothetical skill (e.g., Docker, PostgreSQL, Figma)..."
            className="flex-1 min-w-[220px] rounded-lg bg-[#070B14] border border-slate-700 px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddSkill}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Skill
          </button>
          <button
            type="button"
            disabled={loadingAI}
            onClick={handleRunAdvisor}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {loadingAI ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            Explain Impact
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400">Hypothetical additions:</span>
          {simulatedSkills.map((sk) => (
            <span
              key={sk}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-500/15 border border-blue-500/30 text-blue-200"
            >
              {sk}
              <button
                type="button"
                onClick={() => setSimulatedSkills((prev) => prev.filter((s) => s !== sk))}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {aiAdvice && (
        <div className="rounded-xl bg-[#0D1322] border border-indigo-500/35 p-5 space-y-2 text-xs">
          <p className="font-semibold text-indigo-300">Simulation Analysis</p>
          <p className="text-slate-200 leading-relaxed">{aiAdvice.summary}</p>
          <p className="text-blue-300">
            <strong>Suggested Next Action:</strong> {aiAdvice.suggestedNextAction}
          </p>
        </div>
      )}

      {/* Comparison Chart */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl bg-[#0D1322] border border-slate-800/80 p-5">
          <h3 className="text-sm font-semibold text-white mb-3">Current vs Projected Role Compatibility</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis
                  dataKey="roleTitle"
                  stroke="#94A3B8"
                  fontSize={10}
                  tickFormatter={(v: string) => v.replace(' Developer', '')}
                />
                <YAxis domain={[0, 100]} stroke="#64748B" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="current" name="Current %" fill="#475569" radius={[4, 4, 0, 0]} />
                <Bar dataKey="projected" name="Projected %" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white">Projected Role Shifts</h3>
          {newlyUnlocked.length > 0 && (
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 p-3 text-xs">
              <p className="font-semibold text-emerald-300">Newly Unlocked (&ge; 60% Threshold)</p>
              <p className="text-slate-200 mt-1">
                {newlyUnlocked.map((u) => u.roleTitle).join(', ')}
              </p>
            </div>
          )}
          <div className="space-y-2.5 text-xs">
            {comparison.map((row) => (
              <div
                key={row.roleId}
                className="flex items-center justify-between border-b border-slate-800/70 pb-2"
              >
                <div>
                  <p className="font-medium text-slate-100">{row.roleTitle}</p>
                  <p className="text-[11px] text-slate-400">
                    Remaining gaps: {row.remainingGaps.slice(0, 3).join(', ') || 'None'}
                  </p>
                </div>
                <div className="text-right font-mono-num shrink-0">
                  <span className="text-slate-400">{row.current}% → </span>
                  <span className="text-blue-400 font-bold">{row.projected}%</span>
                  {row.delta > 0 && (
                    <span className="text-emerald-400 ml-1">(+{row.delta})</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
