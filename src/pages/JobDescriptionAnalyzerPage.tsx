import React, { useState } from 'react';
import { Loader2, SearchCheck, Sparkles, MessageSquareCode } from 'lucide-react';
import { ExtractedResume, JobDescriptionAnalysis, NavSection } from '../types/career';
import { apiClient } from '../services/apiClient';
import { ScoreGauge } from '../components/ui/ScoreGauge';

interface JobDescriptionAnalyzerPageProps {
  resume: ExtractedResume | null;
  lastAnalysis: JobDescriptionAnalysis | null;
  onSaveAnalysis: (analysis: JobDescriptionAnalysis) => void;
  onNavigate: (section: NavSection) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, desc?: string) => void;
}

const SAMPLE_JD = `Junior Full Stack Software Engineer
Location: Bengaluru (Hybrid) · Experience: 0–1 Years (Freshers Welcome)

Responsibilities:
- Build responsive React and TypeScript web applications paired with Node.js / Python REST APIs.
- Design relational database schemas and write optimized SQL queries in PostgreSQL.
- Collaborate using Git pull requests, unit tests, and Dockerized local environments.

Required Skills:
JavaScript, TypeScript, React, Node.js, SQL, PostgreSQL, REST APIs, Git

Preferred Skills:
Docker, Tailwind CSS, Unit Testing, CI/CD`;

export const JobDescriptionAnalyzerPage: React.FC<JobDescriptionAnalyzerPageProps> = ({
  resume,
  lastAnalysis,
  onSaveAnalysis,
  onNavigate,
  onNotify,
}) => {
  const [jdText, setJdText] = useState(lastAnalysis?.rawJobDescription || '');
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (jdText.trim().length < 40) {
      onNotify('error', 'Job description too short', 'Paste at least 40 characters of a job description.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.analyzeJobDescription(resume, jdText.trim());
      onSaveAnalysis(res.analysis);
      onNotify('success', 'Job description analyzed', res.warning || `Compatibility evaluated for ${res.analysis.jobTitle}.`);
    } catch (err) {
      onNotify('error', 'Analysis failed', err instanceof Error ? err.message : 'Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white font-display">Job Description vs Resume Analyzer</h2>
        <p className="text-sm text-slate-400 mt-1">
          Paste any job posting to extract requirements, calculate compatibility, and uncover missing keywords.
        </p>
      </div>

      <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-200">Paste Job Description</label>
          <button
            type="button"
            onClick={() => setJdText(SAMPLE_JD)}
            className="text-xs text-indigo-300 hover:text-indigo-200 underline cursor-pointer"
          >
            Insert Sample Full Stack JD
          </button>
        </div>
        <textarea
          rows={7}
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder="Paste the full job description, responsibilities, and qualifications here..."
          className="w-full rounded-lg bg-[#070B14] border border-slate-800 p-3.5 text-xs sm:text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
        />

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            disabled={loading}
            onClick={handleAnalyze}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <SearchCheck className="w-3.5 h-3.5" />}
            Analyze This Job
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ats-score')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Improve My Resume for This Job
          </button>
          <button
            type="button"
            onClick={() => onNavigate('mock-interview')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
          >
            <MessageSquareCode className="w-3.5 h-3.5 text-blue-400" />
            Prepare Me for This Interview
          </button>
        </div>
      </div>

      {lastAnalysis && (
        <div className="space-y-5">
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 rounded-xl bg-[#0D1322] border border-slate-800/80 p-6 flex flex-col items-center justify-center">
              <ScoreGauge
                score={lastAnalysis.compatibilityPercentage}
                label="JD Compatibility"
                sublabel={lastAnalysis.jobTitle}
                size={156}
              />
            </div>

            <div className="lg:col-span-8 rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 space-y-4 text-xs">
              <div>
                <h3 className="text-base font-bold text-white">{lastAnalysis.jobTitle}</h3>
                <p className="text-slate-400 mt-1">
                  Experience: {lastAnalysis.experienceRequirements} · Education: {lastAnalysis.educationRequirements}
                </p>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <p className="text-emerald-400 font-semibold mb-1">Matching Skills</p>
                  <p className="text-slate-200">
                    {lastAnalysis.matchingSkills.join(', ') || 'None matched yet'}
                  </p>
                </div>
                <div>
                  <p className="text-amber-400 font-semibold mb-1">Missing Skills</p>
                  <p className="text-slate-200">
                    {lastAnalysis.missingSkills.join(', ') || 'No core gaps'}
                  </p>
                </div>
                <div>
                  <p className="text-indigo-300 font-semibold mb-1">Missing Keywords</p>
                  <p className="text-slate-200">
                    {lastAnalysis.missingKeywords.join(', ') || 'Keywords well covered'}
                  </p>
                </div>
              </div>

              {lastAnalysis.partiallyMatchedSkills.length > 0 && (
                <p className="text-slate-300">
                  <strong className="text-slate-200">Partially matched:</strong>{' '}
                  {lastAnalysis.partiallyMatchedSkills.join(', ')}
                </p>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5 text-xs">
            <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 space-y-2.5">
              <h4 className="text-sm font-semibold text-white">Qualification Gaps & Suggested Resume Improvements</h4>
              <ul className="space-y-1.5 text-slate-300">
                {lastAnalysis.qualificationGaps.map((g, i) => (
                  <li key={`gap-${i}`}>• {g}</li>
                ))}
                {lastAnalysis.suggestedResumeImprovements.map((s, i) => (
                  <li key={`sug-${i}`} className="text-blue-200">• {s}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 space-y-2.5">
              <h4 className="text-sm font-semibold text-white">Targeted Interview Questions for This Job</h4>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                {lastAnalysis.interviewQuestions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
