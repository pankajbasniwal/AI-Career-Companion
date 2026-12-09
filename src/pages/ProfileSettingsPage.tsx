import React, { useState } from 'react';
import { Download, FileJson, Save, Trash2, UserCheck } from 'lucide-react';
import { CAREER_ROLES } from '../data/careerRoles';
import {
  AIStatusMode,
  AppPreferences,
  CandidateOnboarding,
  CareerIQState,
  CareerRoleMatch,
  NavSection,
  ReadinessBreakdown,
} from '../types/career';
import { downloadCareerReportPDF } from '../services/pdfService';

interface ProfileSettingsPageProps {
  state: CareerIQState;
  roleMatches: CareerRoleMatch[];
  readiness: ReadinessBreakdown;
  aiStatus: AIStatusMode;
  onUpdateProfile: (onboarding: CandidateOnboarding, preferences: AppPreferences, selectedRoleId: string) => void;
  onLoadSample: () => void;
  onClearAllData: () => void;
  onNavigate: (section: NavSection) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, desc?: string) => void;
}

export const ProfileSettingsPage: React.FC<ProfileSettingsPageProps> = ({
  state,
  roleMatches,
  readiness,
  aiStatus,
  onUpdateProfile,
  onLoadSample,
  onClearAllData,
  onNavigate,
  onNotify,
}) => {
  const [onboarding, setOnboarding] = useState<CandidateOnboarding>(state.onboarding);
  const [prefs, setPrefs] = useState<AppPreferences>(state.preferences);
  const [roleId, setRoleId] = useState<string>(state.selectedRoleId);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(
      { ...onboarding, completed: true },
      { ...prefs, targetRoleId: roleId },
      roleId
    );
    onNotify('success', 'Settings saved', 'Profile and learning preferences updated locally.');
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'CareerIQ_Profile_Export.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('success', 'JSON exported', 'Downloaded CareerIQ profile data.');
  };

  const handleExportPDF = () => {
    downloadCareerReportPDF(state, roleMatches, readiness);
    onNotify('success', 'Report exported', 'Downloaded CareerIQ_Profile_Report.pdf.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white font-display">Profile and Settings</h2>
          <p className="text-sm text-slate-400 mt-1">
            Manage candidate metadata, target career role, learning preferences, and local storage
            data controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportPDF}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export PDF Report
          </button>
          <button
            type="button"
            onClick={handleExportJSON}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5" />
            Export JSON
          </button>
        </div>
      </div>

      {/* Profile Header Card */}
      <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src="/src/assets/images/avatar_sample_candidate_1796802037539.jpg"
            alt="Candidate profile avatar"
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-xl object-cover border border-slate-700 shrink-0"
          />
          <div>
            <p className="text-base font-bold text-white">
              {onboarding.fullName || state.resume?.personal.name || 'Guest Candidate'}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {onboarding.degreeSpecialization || onboarding.educationLevel} ·{' '}
              {onboarding.experienceLevel} · AI Mode:{' '}
              <span className="text-blue-400">{aiStatus}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 rounded-lg cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5" />
            Load Sample Candidate
          </button>
          <button
            type="button"
            onClick={() => onNavigate('resume-analyzer')}
            className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
          >
            Manage Resume
          </button>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSave}
        className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-6 space-y-5"
      >
        <h3 className="text-sm font-semibold text-white">Candidate Details & Learning Preferences</h3>

        <div className="grid sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Full Name</label>
            <input
              type="text"
              value={onboarding.fullName}
              onChange={(e) => setOnboarding({ ...onboarding, fullName: e.target.value })}
              className="w-full rounded-lg bg-[#070B14] border border-slate-700 px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Email</label>
            <input
              type="email"
              value={onboarding.email}
              onChange={(e) => setOnboarding({ ...onboarding, email: e.target.value })}
              className="w-full rounded-lg bg-[#070B14] border border-slate-700 px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Institution</label>
            <input
              type="text"
              value={onboarding.institution}
              onChange={(e) => setOnboarding({ ...onboarding, institution: e.target.value })}
              className="w-full rounded-lg bg-[#070B14] border border-slate-700 px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Degree & Specialization</label>
            <input
              type="text"
              value={onboarding.degreeSpecialization}
              onChange={(e) =>
                setOnboarding({ ...onboarding, degreeSpecialization: e.target.value })
              }
              className="w-full rounded-lg bg-[#070B14] border border-slate-700 px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Active Target Career Role</label>
            <select
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
              className="w-full rounded-lg bg-[#070B14] border border-slate-700 px-3 py-2 text-white"
            >
              {CAREER_ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Preferred Learning Style</label>
            <select
              value={prefs.preferredLearningStyle}
              onChange={(e) =>
                setPrefs({
                  ...prefs,
                  preferredLearningStyle: e.target.value as AppPreferences['preferredLearningStyle'],
                })
              }
              className="w-full rounded-lg bg-[#070B14] border border-slate-700 px-3 py-2 text-white"
            >
              <option value="Hands-on Projects">Hands-on Projects</option>
              <option value="Documentation & Reading">Documentation & Reading</option>
              <option value="Structured Courses">Structured Courses</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Daily Study Commitment (minutes)</label>
            <input
              type="number"
              min={15}
              max={480}
              value={prefs.dailyStudyMinutes}
              onChange={(e) =>
                setPrefs({ ...prefs, dailyStudyMinutes: Number(e.target.value) || 60 })
              }
              className="w-full rounded-lg bg-[#070B14] border border-slate-700 px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Experience Level</label>
            <select
              value={onboarding.experienceLevel}
              onChange={(e) =>
                setOnboarding({
                  ...onboarding,
                  experienceLevel: e.target.value as CandidateOnboarding['experienceLevel'],
                })
              }
              className="w-full rounded-lg bg-[#070B14] border border-slate-700 px-3 py-2 text-white"
            >
              <option value="Student">Student</option>
              <option value="Fresher">Fresher</option>
              <option value="Junior (0-2 yrs)">Junior (0-2 yrs)</option>
              <option value="Intermediate (2+ yrs)">Intermediate (2+ yrs)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <p className="text-xs text-slate-400">
            Data persistence: Browser localStorage (modularized for Firebase Firestore upgrade).
          </p>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Save Profile & Preferences
          </button>
        </div>
      </form>

      {/* Danger / Data Clear Zone */}
      <div className="rounded-xl bg-[#0D1322] border border-rose-500/25 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-rose-300">Clear Saved Local Data</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Removes your resume, roadmap progress, project blueprints, interview history, and profile
            from browser storage.
          </p>
        </div>

        {confirmReset ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-2 text-xs text-slate-300 bg-slate-800 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onClearAllData();
                setConfirmReset(false);
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg cursor-pointer"
            >
              Confirm Clear Data
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-lg cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Saved Data
          </button>
        )}
      </div>
    </div>
  );
};
