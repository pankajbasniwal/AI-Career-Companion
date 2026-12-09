import React from 'react';
import { BookOpen, Clock, ExternalLink } from 'lucide-react';
import { CAREER_ROLES } from '../data/careerRoles';
import { getResourceForSkill } from '../data/learningResources';
import { ExtractedResume, NavSection } from '../types/career';
import { computeSkillGapsForRole } from '../utils/careerEngine';

interface LearningRecommendationsPageProps {
  resume: ExtractedResume | null;
  selectedRoleId: string;
  onSelectRole: (roleId: string) => void;
  onNavigate: (section: NavSection) => void;
}

export const LearningRecommendationsPage: React.FC<LearningRecommendationsPageProps> = ({
  resume,
  selectedRoleId,
  onSelectRole,
  onNavigate,
}) => {
  const role = CAREER_ROLES.find((r) => r.id === selectedRoleId) || CAREER_ROLES[0];
  const gaps = computeSkillGapsForRole(resume, selectedRoleId);
  const missingOrPartial = gaps.filter((g) => g.status !== 'Matched');
  const displaySkills = missingOrPartial.length > 0 ? missingOrPartial : gaps.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white font-display">
            Personalized Learning Recommendations
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Curated free official docs, freeCodeCamp, MDN, Google Developers, Microsoft Learn, and
            GeeksforGeeks guides ordered by skill gap priority.
          </p>
        </div>

        <select
          value={selectedRoleId}
          onChange={(e) => onSelectRole(e.target.value)}
          aria-label="Target role for learning recommendations"
          className="rounded-lg bg-[#0D1322] border border-slate-700 px-3.5 py-2 text-xs font-medium text-white focus:border-blue-500 focus:outline-none"
        >
          {CAREER_ROLES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.title}
            </option>
          ))}
        </select>
      </div>

      {!resume && (
        <div className="rounded-lg bg-blue-500/10 border border-blue-500/25 px-4 py-3 text-xs text-blue-200 flex items-center justify-between gap-3">
          <span>
            Showing foundational learning paths for {role.title}. Analyze a resume to filter out
            skills you already know.
          </span>
          <button
            type="button"
            onClick={() => onNavigate('resume-analyzer')}
            className="underline font-medium whitespace-nowrap cursor-pointer"
          >
            Upload Resume
          </button>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        {displaySkills.map((gap, index) => {
          const res = getResourceForSkill(gap.skill);
          return (
            <div
              key={gap.skill}
              className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-blue-400 font-medium">
                      Order #{index + 1} · {gap.importance} Priority · {gap.status}
                    </p>
                    <h3 className="text-lg font-bold text-white mt-0.5">{res.skill}</h3>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono-num text-slate-400 shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                    {res.estimatedHours}
                  </span>
                </div>

                <div className="text-xs space-y-2">
                  <p className="text-slate-300 leading-relaxed">
                    <strong className="text-slate-100">Why it matters:</strong> {res.whyItMatters}
                  </p>
                  <p className="text-slate-400 leading-relaxed">
                    <strong className="text-slate-200">In plain terms:</strong>{' '}
                    {res.beginnerExplanation}
                  </p>
                </div>

                <div className="rounded-lg bg-[#080D18] border border-slate-800/80 p-3 text-xs">
                  <p className="font-medium text-indigo-300 mb-1.5">Hands-On Practice Exercises</p>
                  <ul className="space-y-1 text-slate-300">
                    {res.practiceExercises.map((ex, idx) => (
                      <li key={idx}>• {ex}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                <div className="text-xs min-w-0">
                  <p className="text-slate-400 truncate">{res.provider}</p>
                  <p className="text-slate-200 font-medium truncate">{res.resourceName}</p>
                </div>
                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Open Guide
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
