import React, { useState } from 'react';
import { Bookmark, BookmarkCheck, Loader2, Sparkles } from 'lucide-react';
import { CAREER_ROLES } from '../data/careerRoles';
import { ExtractedResume, ProjectRecommendation } from '../types/career';
import { computeSkillGapsForRole } from '../utils/careerEngine';
import { apiClient } from '../services/apiClient';
import { SkeletonCard } from '../components/ui/SkeletonCard';

interface ProjectRecommenderPageProps {
  resume: ExtractedResume | null;
  selectedRoleId: string;
  experienceLevel: string;
  projects: ProjectRecommendation[];
  onSaveProjects: (projects: ProjectRecommendation[]) => void;
  onToggleBookmark: (projectId: string) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, desc?: string) => void;
}

export const ProjectRecommenderPage: React.FC<ProjectRecommenderPageProps> = ({
  resume,
  selectedRoleId,
  experienceLevel,
  projects,
  onSaveProjects,
  onToggleBookmark,
  onNotify,
}) => {
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [loading, setLoading] = useState(false);

  const role = CAREER_ROLES.find((r) => r.id === selectedRoleId) || CAREER_ROLES[0];
  const missingSkills = computeSkillGapsForRole(resume, selectedRoleId)
    .filter((g) => g.status !== 'Matched')
    .map((g) => g.skill);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await apiClient.generateProjects(
        resume,
        role.title,
        missingSkills,
        experienceLevel
      );
      onSaveProjects(res.projects);
      onNotify(
        'success',
        'Projects generated',
        res.warning || `Created ${res.projects.length} tailored project ideas for ${role.title}.`
      );
    } catch (err) {
      onNotify('error', 'Failed to generate projects', err instanceof Error ? err.message : 'Error');
    } finally {
      setLoading(false);
    }
  };

  const filtered = projects.filter(
    (p) => difficultyFilter === 'All' || p.difficulty === difficultyFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white font-display">AI Project Recommender</h2>
          <p className="text-sm text-slate-400 mt-1">
            Portfolio projects crafted around your existing stack and missing skills for{' '}
            <span className="text-slate-200 font-medium">{role.title}</span>.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGenerate}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg whitespace-nowrap cursor-pointer"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          {projects.length > 0 ? 'Regenerate 5 Projects' : 'Generate 5 Personalized Projects'}
        </button>
      </div>

      {/* Difficulty Filter */}
      <div className="flex items-center gap-1.5 p-1 bg-[#0B1120] border border-slate-800 rounded-lg w-fit">
        {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setDifficultyFilter(lvl)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              difficultyFilter === lvl ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-5">
          <SkeletonCard lines={5} />
          <SkeletonCard lines={5} />
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((proj) => (
            <div
              key={proj.id}
              className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-indigo-300">
                      {proj.difficulty} · {proj.targetRole}
                    </p>
                    <h3 className="text-base font-bold text-white mt-0.5">{proj.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(proj.id)}
                    aria-label={proj.saved ? 'Remove bookmark' : 'Save project'}
                    className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                      proj.saved
                        ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {proj.saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  </button>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{proj.description}</p>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-slate-500">Technologies</p>
                    <p className="text-slate-200 mt-0.5">{proj.technologiesRequired.join(', ')}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Skills Developed</p>
                    <p className="text-emerald-300 mt-0.5">{proj.skillsDeveloped.join(', ')}</p>
                  </div>
                </div>

                <div className="rounded-lg bg-[#080D18] border border-slate-800/80 p-3 text-xs space-y-1.5">
                  <p className="font-medium text-slate-200">Implementation Stages</p>
                  <ol className="list-decimal list-inside space-y-1 text-slate-400">
                    {proj.implementationStages.map((st, idx) => (
                      <li key={idx}>{st}</li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 text-xs space-y-1">
                <p className="text-slate-400">
                  <strong className="text-slate-200">Expected Outcome:</strong> {proj.expectedOutcome}
                </p>
                <p className="text-blue-300">
                  <strong className="text-blue-200">Resume Impact:</strong> {proj.resumeImpact}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl bg-[#0B1120] border border-dashed border-slate-800 p-8 text-center">
          <p className="text-sm font-semibold text-white">No Projects Generated Yet</p>
          <p className="text-xs text-slate-400 mt-1.5 max-w-md mx-auto">
            Click &quot;Generate 5 Personalized Projects&quot; to get Beginner, Intermediate, and
            Advanced project blueprints tailored to bridge {missingSkills.slice(0, 3).join(', ') || 'your target gaps'}.
          </p>
        </div>
      )}
    </div>
  );
};
