import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkCheck,
  Bot,
  Check,
  Clock,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { CAREER_ROLES } from '../data/careerRoles';
import {
  CareerRoadmap,
  ExtractedResume,
  NavSection,
  RoadmapPersonalization,
} from '../types/career';
import {
  computeSkillGapsForRole,
  generateDeterministicRoadmap,
} from '../utils/careerEngine';
import { apiClient } from '../services/apiClient';

interface CareerRoadmapPageProps {
  resume: ExtractedResume | null;
  selectedRoleId: string;
  roadmap: CareerRoadmap | null;
  onSelectRole: (roleId: string) => void;
  onSaveRoadmap: (roadmap: CareerRoadmap) => void;
  onToggleTask: (weekNumber: number, taskId: string) => void;
  onNavigate: (section: NavSection) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, desc?: string) => void;
}

const HOUR_OPTIONS = [4, 6, 8, 10, 12];

export const CareerRoadmapPage: React.FC<CareerRoadmapPageProps> = ({
  resume,
  selectedRoleId,
  roadmap,
  onSelectRole,
  onSaveRoadmap,
  onToggleTask,
  onNavigate,
  onNotify,
}) => {
  const [loadingAI, setLoadingAI] = useState(false);

  // Ensure a deterministic roadmap exists for the active role
  const activeRoadmap = useMemo(() => {
    if (roadmap && roadmap.roleId === selectedRoleId) {
      return roadmap;
    }
    return generateDeterministicRoadmap(
      resume,
      selectedRoleId,
      roadmap?.durationDays || 30,
      roadmap?.hoursPerWeek || 6
    );
  }, [roadmap, resume, selectedRoleId]);

  // Persist initial auto-generated roadmap so task toggles work cleanly
  useEffect(() => {
    if (!roadmap || roadmap.roleId !== selectedRoleId) {
      onSaveRoadmap(activeRoadmap);
    }
  }, [activeRoadmap, roadmap, selectedRoleId, onSaveRoadmap]);

  const totalTasks = activeRoadmap.weeks.reduce((sum, w) => sum + w.tasks.length, 0);
  const completedTasks = activeRoadmap.weeks.reduce(
    (sum, w) => sum + w.tasks.filter((t) => t.completed).length,
    0
  );
  const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const planXpEarned = activeRoadmap.weeks.reduce(
    (sum, w) => sum + w.tasks.filter((t) => t.completed).reduce((s, t) => s + t.xp, 0),
    0
  );

  const handleChangeRole = (nextRoleId: string) => {
    onSelectRole(nextRoleId);
    const fresh = generateDeterministicRoadmap(
      resume,
      nextRoleId,
      activeRoadmap.durationDays,
      activeRoadmap.hoursPerWeek
    );
    onSaveRoadmap(fresh);
  };

  const handleChangeDuration = (durationDays: 30 | 60 | 90) => {
    if (durationDays === activeRoadmap.durationDays) return;
    const fresh = generateDeterministicRoadmap(
      resume,
      selectedRoleId,
      durationDays,
      activeRoadmap.hoursPerWeek
    );
    onSaveRoadmap(fresh);
  };

  const handleChangeHours = (hoursPerWeek: number) => {
    const updated: CareerRoadmap = {
      ...activeRoadmap,
      hoursPerWeek,
      weeks: activeRoadmap.weeks.map((w) => ({ ...w, hours: hoursPerWeek })),
      updatedAt: new Date().toISOString(),
    };
    onSaveRoadmap(updated);
  };

  const handleRebuildFromGaps = () => {
    const fresh = generateDeterministicRoadmap(
      resume,
      selectedRoleId,
      activeRoadmap.durationDays,
      activeRoadmap.hoursPerWeek
    );
    onSaveRoadmap(fresh);
    onNotify(
      'info',
      'Roadmap refreshed',
      `Rebuilt ${activeRoadmap.durationDays}-day plan from your latest skill gaps.`
    );
  };

  const handleSaveProgress = () => {
    onSaveRoadmap({
      ...activeRoadmap,
      updatedAt: new Date().toISOString(),
    });
    onNotify(
      'success',
      'Progress saved',
      `${completedTasks} of ${totalTasks} tasks saved in your local workspace.`
    );
  };

  const handlePersonalizeWithGemini = async () => {
    setLoadingAI(true);
    try {
      const gaps = computeSkillGapsForRole(resume, selectedRoleId);
      const missingSkills = gaps
        .filter((g) => g.status !== 'Matched')
        .map((g) => g.skill);

      const res = await apiClient.personalizeRoadmap(
        resume,
        activeRoadmap.roleTitle,
        activeRoadmap.durationDays,
        activeRoadmap.hoursPerWeek,
        missingSkills
      );

      const personalization: RoadmapPersonalization = res.personalization;
      onSaveRoadmap({
        ...activeRoadmap,
        personalization,
        updatedAt: new Date().toISOString(),
      });

      onNotify(
        res.warning ? 'info' : 'success',
        res.source === 'ai' ? 'Personalized with Gemini' : 'Guided roadmap generated',
        res.warning || `Tailored ${activeRoadmap.durationDays}-day guidance for ${activeRoadmap.roleTitle}.`
      );
    } catch (err) {
      onNotify(
        'error',
        'Could not personalize roadmap',
        err instanceof Error ? err.message : 'Please try again.'
      );
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-display tracking-tight">
            Your Career Roadmap
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Big ambitions, broken down into small, achievable steps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRebuildFromGaps}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync Skill Gaps
          </button>
          <button
            type="button"
            onClick={handleSaveProgress}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <BookmarkCheck className="w-3.5 h-3.5" />
            Save progress
          </button>
        </div>
      </div>

      {/* Controls & Plan Summary */}
      <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="grid sm:grid-cols-2 gap-4 flex-1 max-w-xl">
            <div>
              <label
                htmlFor="roadmap-target-role"
                className="block text-xs font-medium text-slate-400 mb-1.5"
              >
                Target role
              </label>
              <select
                id="roadmap-target-role"
                value={selectedRoleId}
                onChange={(e) => handleChangeRole(e.target.value)}
                className="w-full rounded-lg bg-[#070B14] border border-slate-700 px-3.5 py-2.5 text-sm font-medium text-white focus:border-blue-500 focus:outline-none"
              >
                {CAREER_ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="roadmap-hours-week"
                className="block text-xs font-medium text-slate-400 mb-1.5"
              >
                Weekly commitment
              </label>
              <select
                id="roadmap-hours-week"
                value={activeRoadmap.hoursPerWeek}
                onChange={(e) => handleChangeHours(Number(e.target.value))}
                className="w-full rounded-lg bg-[#070B14] border border-slate-700 px-3.5 py-2.5 text-sm font-medium text-white focus:border-blue-500 focus:outline-none"
              >
                {HOUR_OPTIONS.map((hrs) => (
                  <option key={hrs} value={hrs}>
                    {hrs} hours / week
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 30 / 60 / 90-Day Segmented Tabs */}
          <div
            role="tablist"
            aria-label="Roadmap plan duration"
            className="inline-flex items-center gap-1 p-1 bg-[#070B14] border border-slate-800 rounded-lg w-fit shrink-0"
          >
            {([30, 60, 90] as const).map((days) => {
              const active = activeRoadmap.durationDays === days;
              return (
                <button
                  key={days}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleChangeDuration(days)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {days}-day plan
                </button>
              );
            })}
          </div>
        </div>

        {/* Progress Bar & Summary Metrics */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="font-mono-num font-bold text-white">
                {completedTasks} / {totalTasks} tasks complete
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="font-mono-num font-bold text-blue-400">{completionPct}%</span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-200 font-medium">{activeRoadmap.roleTitle}</span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-slate-300 font-mono-num">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {activeRoadmap.hoursPerWeek} hours / week
              </span>
            </div>

            <span className="font-mono-num text-sm font-semibold text-emerald-400">
              {planXpEarned} XP earned in this plan
            </span>
          </div>

          <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-500 transition-transform duration-200"
              style={{ width: `${completionPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <p>
              Plan topics come from your actual missing skills. Mark only genuine completed work.
              Progress saves locally in your workspace.
            </p>
            {!resume && (
              <button
                type="button"
                onClick={() => onNavigate('resume-analyzer')}
                className="text-blue-400 hover:text-blue-300 underline font-medium cursor-pointer shrink-0"
              >
                Analyze resume to customize skill gaps
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Weekly Roadmap Cards */}
      <div className="space-y-4">
        {activeRoadmap.weeks.map((week) => {
          const weekCompleted = week.tasks.filter((t) => t.completed).length;
          return (
            <section
              key={week.weekNumber}
              className="rounded-xl bg-[#0D1322] border border-slate-800/80 overflow-hidden"
            >
              {/* Week Header */}
              <div className="px-5 py-4 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs text-blue-400 font-medium">
                    <span>Week {week.weekNumber}</span>
                    <span className="text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-400">
                      Focus: {week.focusSkill} · {week.hours} hours
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-0.5">{week.phaseTitle}</h3>
                </div>

                <span className="font-mono-num text-xs text-slate-400 shrink-0">
                  {weekCompleted} / {week.tasks.length} done
                </span>
              </div>

              {/* Tasks */}
              <div className="divide-y divide-slate-800/70">
                {week.tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onToggleTask(week.weekNumber, task.id)}
                    aria-pressed={task.completed}
                    className="w-full px-5 py-3.5 min-h-[48px] flex items-center justify-between gap-4 text-left hover:bg-slate-800/35 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          task.completed
                            ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                            : 'bg-[#070B14] border-slate-600 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                      <span
                        className={`text-sm leading-snug ${
                          task.completed ? 'text-slate-400 line-through' : 'text-slate-100'
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>

                    <span
                      className={`font-mono-num text-xs font-medium shrink-0 ${
                        task.completed ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      +{task.xp} XP
                    </span>
                  </button>
                ))}
              </div>

              {/* Week Footer: Resource + Milestone */}
              <div className="px-5 py-3.5 bg-[#090E1B] border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <a
                  href={week.resourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 font-medium w-fit"
                >
                  <span>{week.resourceLabel}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <p className="text-slate-400">{week.milestone}</p>
              </div>
            </section>
          );
        })}
      </div>

      {/* Personalize with Gemini Guidance Panel */}
      <section className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white font-display">
              Want a little more direction?
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Generate tailored weekly milestones grounded in your analyzed resume and missing skills
              for {activeRoadmap.roleTitle}.
            </p>
          </div>

          <button
            type="button"
            disabled={loadingAI}
            onClick={handlePersonalizeWithGemini}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bot className="w-3.5 h-3.5" />
            {loadingAI ? 'Personalizing with Gemini...' : 'Personalize with Gemini'}
          </button>
        </div>

        {loadingAI && (
          <div className="space-y-3 pt-2 animate-pulse">
            <div className="h-4 bg-slate-800 rounded w-3/4" />
            <div className="h-4 bg-slate-800 rounded w-5/6" />
            <div className="h-16 bg-slate-800/70 rounded" />
            <div className="h-16 bg-slate-800/70 rounded" />
          </div>
        )}

        {!loadingAI && activeRoadmap.personalization && (
          <div className="pt-4 border-t border-slate-800/80 space-y-4">
            <div className="flex items-center gap-2 text-xs font-medium text-indigo-300">
              <span>
                {activeRoadmap.personalization.source === 'ai'
                  ? 'Gemini · Live AI'
                  : 'CareerIQ · Guided Plan'}
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-400">
                {activeRoadmap.roleTitle} · {activeRoadmap.durationDays}-day brief
              </span>
            </div>

            <p className="text-sm text-slate-200 leading-relaxed">
              {activeRoadmap.personalization.summary}
            </p>

            <div className="divide-y divide-slate-800/80 border-t border-slate-800/80">
              {activeRoadmap.personalization.weeklyGuidance.map((item) => (
                <div key={item.weekNumber} className="py-3.5 space-y-1.5 text-sm">
                  <p className="font-semibold text-white">
                    Week {item.weekNumber} ({item.theme}):{' '}
                    <span className="font-normal text-slate-300">{item.guidance}</span>
                  </p>
                  <p className="text-xs text-blue-300">
                    Milestone: <span className="text-slate-300">{item.milestone}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Quiet Footer */}
      <footer className="pt-2 pb-4 text-center text-xs text-slate-500">
        © 2026 CareerIQ. A clearer path to your potential.
      </footer>
    </div>
  );
};
