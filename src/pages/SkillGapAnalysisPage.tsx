import React, { useState } from 'react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { ArrowRight } from 'lucide-react';
import { CAREER_ROLES } from '../data/careerRoles';
import { ExtractedResume, NavSection } from '../types/career';
import { computeSkillGapsForRole } from '../utils/careerEngine';

interface SkillGapAnalysisPageProps {
  resume: ExtractedResume | null;
  selectedRoleId: string;
  onSelectRole: (roleId: string) => void;
  onNavigate: (section: NavSection) => void;
}

type SkillFilter = 'all' | 'matched' | 'missing' | 'high-priority';

export const SkillGapAnalysisPage: React.FC<SkillGapAnalysisPageProps> = ({
  resume,
  selectedRoleId,
  onSelectRole,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<SkillFilter>('all');

  if (!resume) {
    return (
      <div className="rounded-xl bg-[#0D1322] border border-slate-800 p-8 text-center max-w-xl mx-auto mt-8">
        <h2 className="text-lg font-bold text-white font-display">Interactive Skill Gap Analysis</h2>
        <p className="text-sm text-slate-400 mt-2">
          Upload or analyze your resume first to compare your current proficiency against target
          career roles.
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

  const allGaps = computeSkillGapsForRole(resume, selectedRoleId);
  const filteredGaps = allGaps.filter((g) => {
    if (filter === 'matched') return g.status === 'Matched';
    if (filter === 'missing') return g.status === 'Missing' || g.status === 'Partial';
    if (filter === 'high-priority') return g.importance === 'Critical' && g.status !== 'Matched';
    return true;
  });

  const radarData = allGaps.slice(0, 7).map((g) => ({
    skill: g.skill,
    Current: g.currentScore,
    Target: g.targetScore,
  }));

  const barData = filteredGaps.slice(0, 10).map((g) => ({
    skill: g.skill,
    Current: g.currentScore,
    Target: g.targetScore,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white font-display">Skill Gap Analysis</h2>
          <p className="text-sm text-slate-400 mt-1">
            Compare current vs target proficiency across Beginner, Intermediate, and Advanced levels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedRoleId}
            onChange={(e) => onSelectRole(e.target.value)}
            aria-label="Target career role"
            className="rounded-lg bg-[#0D1322] border border-slate-700 px-3.5 py-2 text-xs font-medium text-white focus:border-blue-500 focus:outline-none"
          >
            {CAREER_ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onNavigate('career-roadmap')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg whitespace-nowrap cursor-pointer"
          >
            Build Career Roadmap
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#0B1120] border border-slate-800 rounded-lg w-fit">
        {(
          [
            ['all', `All Skills (${allGaps.length})`],
            ['matched', `Matched (${allGaps.filter((g) => g.status === 'Matched').length})`],
            ['missing', `Missing / Partial (${allGaps.filter((g) => g.status !== 'Matched').length})`],
            ['high-priority', 'High-Priority Gaps'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              filter === key
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5">
          <h3 className="text-sm font-semibold text-white mb-3">Proficiency Radar (Current vs Target)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#1E293B" />
                <PolarAngleAxis dataKey="skill" stroke="#94A3B8" fontSize={11} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Current"
                  dataKey="Current"
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.35}
                />
                <Radar
                  name="Target"
                  dataKey="Target"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.15}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5">
          <h3 className="text-sm font-semibold text-white mb-3">Skill Gap Comparison Bar Chart</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="skill" stroke="#94A3B8" fontSize={10} />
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
                <Bar dataKey="Current" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Target" fill="#475569" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Skill Gap Table */}
      <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#080D18] text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 font-medium">Skill</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Importance</th>
                <th className="py-3 px-4 font-medium">Current Level</th>
                <th className="py-3 px-4 font-medium">Target Level</th>
                <th className="py-3 px-4 font-medium w-44">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredGaps.map((g) => (
                <tr key={g.skill} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-semibold text-slate-100">{g.skill}</td>
                  <td className="py-3 px-4">
                    <span
                      className={
                        g.status === 'Matched'
                          ? 'text-emerald-400 font-medium'
                          : g.status === 'Partial'
                            ? 'text-indigo-300 font-medium'
                            : 'text-amber-400 font-medium'
                      }
                    >
                      {g.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-300">{g.importance}</td>
                  <td className="py-3 px-4 text-slate-300">{g.currentProficiency}</td>
                  <td className="py-3 px-4 text-slate-300">{g.targetProficiency}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            g.status === 'Matched'
                              ? 'bg-emerald-500'
                              : g.status === 'Partial'
                                ? 'bg-indigo-400'
                                : 'bg-amber-500'
                          }`}
                          style={{ width: `${Math.round((g.currentScore / g.targetScore) * 100)}%` }}
                        />
                      </div>
                      <span className="font-mono-num text-[11px] text-slate-400 w-9 text-right">
                        {g.currentScore}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredGaps.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    No skills match the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
