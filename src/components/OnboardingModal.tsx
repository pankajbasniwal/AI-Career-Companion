import React, { useState } from 'react';
import { X, ArrowRight, UserCheck } from 'lucide-react';
import { CandidateOnboarding } from '../types/career';

interface OnboardingModalProps {
  initialData: CandidateOnboarding;
  onComplete: (data: CandidateOnboarding) => void;
  onLoadSample: () => void;
  onClose: () => void;
}

const EXPERIENCE_LEVELS: CandidateOnboarding['experienceLevel'][] = [
  'Student',
  'Fresher',
  'Junior (0-2 yrs)',
  'Intermediate (2+ yrs)',
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  initialData,
  onComplete,
  onLoadSample,
  onClose,
}) => {
  const [form, setForm] = useState<CandidateOnboarding>(initialData);
  const [error, setError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      setError('Please enter your full name (or click Skip to continue in demo mode).');
      return;
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }
    setError('');
    onComplete({ ...form, fullName: form.fullName.trim(), completed: true });
  };

  const handleSkip = () => {
    onComplete({
      ...form,
      fullName: form.fullName.trim() || 'Guest Candidate',
      completed: true,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl bg-[#0D1322] border border-slate-800 shadow-2xl overflow-hidden my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-white font-display">Personalize Your CareerIQ Profile</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Optional details tailor recommendations. Skip anytime or load our sample student.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close onboarding"
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Full Name <span className="text-blue-400">*</span>
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g., Priya Nair"
                className="w-full rounded-lg bg-[#070B14] border border-slate-700/80 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Email Address (Optional)
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="priya@university.edu"
                className="w-full rounded-lg bg-[#070B14] border border-slate-700/80 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Education Level
              </label>
              <select
                value={form.educationLevel}
                onChange={(e) => setForm({ ...form, educationLevel: e.target.value })}
                className="w-full rounded-lg bg-[#070B14] border border-slate-700/80 px-3.5 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="Bachelor's Degree">Bachelor&apos;s Degree (B.Tech / B.E. / B.Sc)</option>
                <option value="Master's Degree">Master&apos;s Degree (M.Tech / MCA / M.Sc)</option>
                <option value="Diploma / Bootcamp">Diploma / Bootcamp</option>
                <option value="Self-Taught / Career Switcher">Self-Taught / Career Switcher</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                College or University
              </label>
              <input
                type="text"
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
                placeholder="e.g., State Institute of Technology"
                className="w-full rounded-lg bg-[#070B14] border border-slate-700/80 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Degree & Specialization
              </label>
              <input
                type="text"
                value={form.degreeSpecialization}
                onChange={(e) => setForm({ ...form, degreeSpecialization: e.target.value })}
                placeholder="e.g., B.Tech Computer Science"
                className="w-full rounded-lg bg-[#070B14] border border-slate-700/80 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Graduation Year
              </label>
              <input
                type="text"
                value={form.graduationYear}
                onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                placeholder="2026"
                className="w-full rounded-lg bg-[#070B14] border border-slate-700/80 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Preferred Career Domain
              </label>
              <input
                type="text"
                value={form.preferredDomain}
                onChange={(e) => setForm({ ...form, preferredDomain: e.target.value })}
                placeholder="e.g., Full Stack, Data Science, Cloud"
                className="w-full rounded-lg bg-[#070B14] border border-slate-700/80 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Current Experience Level
              </label>
              <select
                value={form.experienceLevel}
                onChange={(e) =>
                  setForm({
                    ...form,
                    experienceLevel: e.target.value as CandidateOnboarding['experienceLevel'],
                  })
                }
                className="w-full rounded-lg bg-[#070B14] border border-slate-700/80 px-3.5 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Career Goals (Optional)
            </label>
            <textarea
              rows={2}
              value={form.careerGoals}
              onChange={(e) => setForm({ ...form, careerGoals: e.target.value })}
              placeholder="e.g., Land an entry-level backend or AI engineer internship within 3 months."
              className="w-full rounded-lg bg-[#070B14] border border-slate-700/80 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onLoadSample}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5" />
                Load Sample Candidate
              </button>
              <button
                type="button"
                onClick={handleSkip}
                className="text-xs font-medium text-slate-400 hover:text-slate-200 px-2 py-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Skip Optional Info
              </button>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Continue to Workspace
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
