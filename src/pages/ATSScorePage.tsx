import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import { ATSAnalysis, ExtractedResume, NavSection } from '../types/career';
import { ScoreGauge } from '../components/ui/ScoreGauge';
import { apiClient } from '../services/apiClient';
import { downloadImprovedResumePDF } from '../services/pdfService';
import { CAREER_ROLES } from '../data/careerRoles';

interface ATSScorePageProps {
  resume: ExtractedResume | null;
  atsAnalysis: ATSAnalysis | null;
  selectedRoleId: string;
  onUpdateATS: (ats: ATSAnalysis, source: 'ai' | 'fallback') => void;
  onNavigate: (section: NavSection) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, desc?: string) => void;
}

export const ATSScorePage: React.FC<ATSScorePageProps> = ({
  resume,
  atsAnalysis,
  selectedRoleId,
  onUpdateATS,
  onNavigate,
  onNotify,
}) => {
  const [improving, setImproving] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const targetRoleTitle =
    CAREER_ROLES.find((r) => r.id === selectedRoleId)?.title || 'Full Stack Developer';

  if (!resume || !atsAnalysis) {
    return (
      <div className="rounded-xl bg-[#0D1322] border border-slate-800 p-8 text-center max-w-xl mx-auto mt-8">
        <h2 className="text-lg font-bold text-white font-display">ATS Resume Score Analyzer</h2>
        <p className="text-sm text-slate-400 mt-2">
          Upload or analyze a resume first to inspect your ATS compatibility score, category
          breakdowns, and keyword gaps.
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

  const handleImprove = async () => {
    setImproving(true);
    try {
      const res = await apiClient.improveResume(resume, targetRoleTitle);
      onUpdateATS(res.atsAnalysis, res.source);
      onNotify(
        'success',
        'Improved resume suggestions ready',
        res.warning || `Generated tailored ATS rewrites for ${targetRoleTitle}.`
      );
    } catch (err) {
      onNotify('error', 'Improvement error', err instanceof Error ? err.message : 'Unable to generate rewrites.');
    } finally {
      setImproving(false);
    }
  };

  const handleDecision = (id: string, status: 'accepted' | 'rejected') => {
    const updated: ATSAnalysis = {
      ...atsAnalysis,
      rewrites: atsAnalysis.rewrites.map((r) => (r.id === id ? { ...r, status } : r)),
    };
    onUpdateATS(updated, updated.source === 'ai' ? 'ai' : 'fallback');
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDownloadPDF = () => {
    const acceptedOrPending = atsAnalysis.rewrites
      .filter((r) => r.status !== 'rejected')
      .map((r) => ({
        title: r.section,
        lines: [r.status === 'accepted' ? r.improved : r.improved],
      }));

    const sections =
      acceptedOrPending.length > 0
        ? acceptedOrPending
        : resume.professional.projects.map((p) => ({
            title: `Project: ${p.title}`,
            lines: [p.description, ...p.outcomes].filter(Boolean),
          }));

    const eduLines = resume.education.map(
      (e) => `${e.degree}${e.institution ? ` — ${e.institution}` : ''}${e.graduationYear ? ` (${e.graduationYear})` : ''}`
    );

    downloadImprovedResumePDF(
      resume.personal.name,
      resume.personal.email,
      resume.personal.phone,
      resume.personal.location,
      resume.explicitSkills,
      sections,
      eduLines
    );
    onNotify('success', 'PDF downloaded', 'Your improved resume PDF has been exported.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white font-display">ATS Compatibility Analyzer</h2>
          <p className="text-sm text-slate-400 mt-1">
            Evaluates structure, section completeness, keywords, and bullet impact for{' '}
            <span className="text-slate-200 font-medium">{targetRoleTitle}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={improving}
            onClick={handleImprove}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg whitespace-nowrap cursor-pointer"
          >
            {improving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Generating Rewrites...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                Improve My Resume
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Improved PDF
          </button>
        </div>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-slate-400 bg-[#0B1120] border border-slate-800/80 rounded-lg px-4 py-2.5">
        Transparency notice: An ATS compatibility score measures structural parsing clarity and
        keyword coverage—it does not guarantee interview selection by employers.
      </p>

      {/* Score Gauge & Category Bars */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 rounded-xl bg-[#0D1322] border border-slate-800/80 p-6 flex flex-col items-center justify-center">
          <ScoreGauge
            score={atsAnalysis.overallScore}
            label="Overall ATS Score"
            sublabel="Out of 100 points"
            size={172}
          />
        </div>

        <div className="lg:col-span-8 rounded-xl bg-[#0D1322] border border-slate-800/80 p-6 space-y-4">
          <h3 className="text-sm font-semibold text-white">Category Breakdown</h3>
          <div className="space-y-3.5">
            {atsAnalysis.categories.map((cat) => {
              const pct = Math.round((cat.score / cat.maxScore) * 100);
              return (
                <div key={cat.category}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-200">{cat.category}</span>
                    <span className="font-mono-num text-slate-300">
                      {cat.score} / {cat.maxScore}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{cat.feedback}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Strong Points, Weaknesses, Missing Keywords */}
      <div className="grid md:grid-cols-3 gap-5">
        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5">
          <h3 className="text-sm font-semibold text-emerald-400 mb-2.5">Strong Points</h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {atsAnalysis.strongPoints.map((pt, i) => (
              <li key={i}>• {pt}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5">
          <h3 className="text-sm font-semibold text-amber-400 mb-2.5">Weak Descriptions & Gaps</h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {atsAnalysis.weakDescriptions.length > 0 ? (
              atsAnalysis.weakDescriptions.map((w, i) => <li key={i}>• {w}</li>)
            ) : (
              <li className="text-slate-400">No major formatting or description issues flagged.</li>
            )}
            {atsAnalysis.improvementSuggestions.map((s, i) => (
              <li key={`sug-${i}`} className="text-slate-300">
                • {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5">
          <h3 className="text-sm font-semibold text-indigo-300 mb-2.5">Missing Role Keywords</h3>
          {atsAnalysis.missingKeywords.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {atsAnalysis.missingKeywords.map((kw) => (
                <span
                  key={kw}
                  className="px-2 py-1 rounded bg-slate-900 border border-slate-700/80 text-xs text-slate-200"
                >
                  {kw}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">Core target keywords are already present.</p>
          )}
        </div>
      </div>

      {/* Original vs Improved Comparison */}
      <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">
              Suggested Section Improvements (Original vs Improved)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Accept or reject each rewrite before exporting your improved PDF.
            </p>
          </div>
        </div>

        {atsAnalysis.rewrites.length > 0 ? (
          <div className="space-y-4">
            {atsAnalysis.rewrites.map((rw) => (
              <div
                key={rw.id}
                className="rounded-lg bg-[#080D18] border border-slate-800 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-blue-400">{rw.section}</span>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400">
                      Status:{' '}
                      <strong
                        className={
                          rw.status === 'accepted'
                            ? 'text-emerald-400'
                            : rw.status === 'rejected'
                              ? 'text-rose-400'
                              : 'text-slate-200'
                        }
                      >
                        {rw.status}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(rw.id, rw.improved)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                    >
                      {copiedId === rw.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copiedId === rw.id ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision(rw.id, 'accepted')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision(rw.id, 'rejected')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/30 text-rose-300 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      Reject
                    </button>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="text-slate-500 mb-1">Original</p>
                    <p className="text-slate-300 leading-relaxed bg-[#0D1322] p-3 rounded border border-slate-800/80">
                      {rw.original}
                    </p>
                  </div>
                  <div>
                    <p className="text-emerald-400 mb-1">Improved Version</p>
                    <p className="text-slate-100 leading-relaxed bg-[#0D1322] p-3 rounded border border-emerald-500/25">
                      {rw.improved}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">Rationale: {rw.rationale}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            Click &quot;Improve My Resume&quot; above to generate tailored rewrites for your projects
            and experience bullets.
          </p>
        )}
      </div>
    </div>
  );
};
