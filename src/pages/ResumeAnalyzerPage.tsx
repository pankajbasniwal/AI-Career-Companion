import React, { useRef, useState } from 'react';
import {
  Edit3,
  FileText,
  Loader2,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  UserCheck,
} from 'lucide-react';
import { ExtractedResume } from '../types/career';
import { extractTextFromPDF } from '../services/pdfService';
import { apiClient } from '../services/apiClient';
import { SAMPLE_RESUME_TEXT } from '../data/sampleCandidate';
import { SkeletonCard } from '../components/ui/SkeletonCard';

interface ResumeAnalyzerPageProps {
  resume: ExtractedResume | null;
  onResumeSaved: (resume: ExtractedResume, source: 'ai' | 'fallback' | 'sample', warning?: string) => void;
  onClearResume: () => void;
  onLoadSample: () => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, desc?: string) => void;
}

export const ResumeAnalyzerPage: React.FC<ResumeAnalyzerPageProps> = ({
  resume,
  onResumeSaved,
  onClearResume,
  onLoadSample,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [rawInputText, setRawInputText] = useState<string>(resume?.rawText || '');
  const [fileName, setFileName] = useState<string>(resume?.fileName || '');
  const [dragActive, setDragActive] = useState(false);
  const [extractingPdf, setExtractingPdf] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [showRawPreview, setShowRawPreview] = useState(false);

  // Edit mode for extracted profile fields
  const [editing, setEditing] = useState(false);
  const [editDraft, setEditDraft] = useState<ExtractedResume | null>(resume);
  const [newSkillText, setNewSkillText] = useState('');

  const handleFile = async (file: File) => {
    setExtractingPdf(true);
    try {
      const text = await extractTextFromPDF(file);
      setRawInputText(text);
      setFileName(file.name);
      setShowRawPreview(true);
      onNotify('success', 'PDF extracted successfully', `Extracted ${text.length} characters from ${file.name}`);
    } catch (err) {
      onNotify('error', 'PDF upload error', err instanceof Error ? err.message : 'Unable to parse PDF.');
    } finally {
      setExtractingPdf(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const handleAnalyze = async () => {
    if (rawInputText.trim().length < 30) {
      onNotify('error', 'Insufficient resume text', 'Upload a PDF or paste at least 30 characters of resume text.');
      return;
    }
    setAnalyzing(true);
    try {
      const res = await apiClient.analyzeResume(rawInputText.trim(), fileName || undefined);
      setEditDraft(res.resume);
      setEditing(false);
      onResumeSaved(res.resume, res.source, res.warning);
    } catch (err) {
      onNotify('error', 'Analysis failed', err instanceof Error ? err.message : 'Unexpected server error.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveEdits = () => {
    if (!editDraft) return;
    onResumeSaved(editDraft, editDraft.analysisSource);
    setEditing(false);
    onNotify('success', 'Resume profile updated', 'Your manual corrections are saved.');
  };

  const handleAddExplicitSkill = () => {
    if (!editDraft || !newSkillText.trim()) return;
    const skill = newSkillText.trim();
    if (!editDraft.explicitSkills.includes(skill)) {
      setEditDraft({
        ...editDraft,
        explicitSkills: [...editDraft.explicitSkills, skill],
        technicalSkills: {
          ...editDraft.technicalSkills,
          otherTech: [...editDraft.technicalSkills.otherTech, skill],
        },
      });
    }
    setNewSkillText('');
  };

  const displayResume = editing && editDraft ? editDraft : resume;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white font-display">Resume Upload & AI Analyzer</h2>
          <p className="text-sm text-slate-400 mt-1">
            Extract structured skills, education, internships, and projects without fabricating credentials.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setRawInputText(SAMPLE_RESUME_TEXT);
              setFileName('Aarav_Sharma_Sample_Resume.pdf');
              onLoadSample();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 rounded-lg whitespace-nowrap cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5" />
            Load Sample Candidate
          </button>
          {resume && (
            <button
              type="button"
              onClick={() => {
                setRawInputText('');
                setFileName('');
                setEditDraft(null);
                onClearResume();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-lg whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove Resume
            </button>
          )}
        </div>
      </div>

      {/* Upload & Paste Panel */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">1. Upload PDF Resume</h3>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                dragActive
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-slate-700 hover:border-slate-600 bg-[#080D18]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFile(f);
                  e.target.value = '';
                }}
              />
              {extractingPdf ? (
                <div className="flex flex-col items-center gap-2 py-3">
                  <Loader2 className="w-6 h-6 text-blue-400 animate-spin" />
                  <p className="text-xs text-slate-300">Extracting text from PDF...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 py-2">
                  <UploadCloud className="w-7 h-7 text-blue-400" />
                  <p className="text-sm font-medium text-slate-200">
                    Drag & drop PDF here or click to browse
                  </p>
                  <p className="text-xs text-slate-500">PDF only · Maximum 5 MB · Parsed locally first</p>
                </div>
              )}
            </div>

            {fileName && (
              <div className="mt-3 flex items-center justify-between rounded-lg bg-[#080D18] border border-slate-800 px-3 py-2 text-xs">
                <span className="flex items-center gap-2 text-slate-200 truncate">
                  <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="truncate">{fileName}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowRawPreview((s) => !s)}
                  className="text-blue-400 hover:text-blue-300 whitespace-nowrap ml-2 cursor-pointer"
                >
                  {showRawPreview ? 'Hide preview' : 'Preview text'}
                </button>
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800/80 text-xs text-slate-400">
            Security note: Uploaded resume text is sanitized and isolated as passive data—never
            executed as instructions.
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-white">
              2. Paste or Review Extracted Resume Text
            </h3>
            <span className="font-mono-num text-xs text-slate-500">
              {rawInputText.length} chars
            </span>
          </div>
          <textarea
            rows={9}
            value={rawInputText}
            onChange={(e) => setRawInputText(e.target.value)}
            placeholder="Paste your full resume text here (or upload a PDF on the left to auto-populate)..."
            className="w-full flex-1 rounded-lg bg-[#070B14] border border-slate-800 p-3.5 text-xs sm:text-sm text-slate-200 font-mono leading-relaxed focus:border-blue-500 focus:outline-none"
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setRawInputText(SAMPLE_RESUME_TEXT)}
              className="text-xs text-slate-400 hover:text-slate-200 underline underline-offset-4 cursor-pointer"
            >
              Insert sample resume text
            </button>
            <button
              type="button"
              disabled={analyzing}
              onClick={handleAnalyze}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing Resume...
                </>
              ) : (
                'Analyze Resume'
              )}
            </button>
          </div>
        </div>
      </div>

      {showRawPreview && rawInputText && (
        <div className="rounded-xl bg-[#0B1120] border border-slate-800 p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-slate-300">Extracted Text Preview</p>
            <button
              type="button"
              onClick={() => setShowRawPreview(false)}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>
          <pre className="text-xs text-slate-400 whitespace-pre-wrap max-h-48 overflow-y-auto font-mono">
            {rawInputText}
          </pre>
        </div>
      )}

      {/* Extracted Candidate Cards */}
      {analyzing ? (
        <div className="grid md:grid-cols-2 gap-5">
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} />
        </div>
      ) : displayResume ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
            <div>
              <h3 className="text-lg font-bold text-white font-display">
                Extracted Candidate Profile
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Source: {displayResume.analysisSource === 'ai' ? 'Gemini AI Structured Extraction' : displayResume.analysisSource === 'sample' ? 'Sample Candidate Dataset' : 'Deterministic Parser'} · Last updated {new Date(displayResume.analyzedAt).toLocaleTimeString()}
              </p>
            </div>
            {editing ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditDraft(resume);
                    setEditing(false);
                  }}
                  className="px-3.5 py-2 text-xs font-medium text-slate-300 bg-slate-800 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdits}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Corrections
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEditDraft(JSON.parse(JSON.stringify(displayResume)));
                  setEditing(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Extracted Info
              </button>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {/* Personal Information */}
            <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 space-y-3">
              <h4 className="text-sm font-semibold text-white">A. Personal Information</h4>
              {editing && editDraft ? (
                <div className="grid grid-cols-2 gap-3 text-xs">
                  {(
                    [
                      ['name', 'Name'],
                      ['email', 'Email'],
                      ['phone', 'Phone'],
                      ['location', 'Location'],
                      ['githubUrl', 'GitHub URL'],
                      ['linkedinUrl', 'LinkedIn URL'],
                      ['portfolioUrl', 'Portfolio URL'],
                    ] as const
                  ).map(([field, label]) => (
                    <div key={field} className={field === 'portfolioUrl' ? 'col-span-2' : ''}>
                      <label className="block text-slate-400 mb-1">{label}</label>
                      <input
                        type="text"
                        value={editDraft.personal[field]}
                        onChange={(e) =>
                          setEditDraft({
                            ...editDraft,
                            personal: { ...editDraft.personal, [field]: e.target.value },
                          })
                        }
                        className="w-full rounded bg-[#070B14] border border-slate-700 px-2.5 py-1.5 text-slate-100"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <dl className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
                  <div>
                    <dt className="text-slate-500">Name</dt>
                    <dd className="text-slate-100 font-medium mt-0.5">
                      {displayResume.personal.name || 'Not found'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Email</dt>
                    <dd className="text-slate-100 mt-0.5 truncate">
                      {displayResume.personal.email || 'Not listed'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Phone</dt>
                    <dd className="text-slate-100 mt-0.5">
                      {displayResume.personal.phone || 'Not listed'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Location</dt>
                    <dd className="text-slate-100 mt-0.5">
                      {displayResume.personal.location || 'Not listed'}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-slate-500">Links</dt>
                    <dd className="text-blue-400 mt-0.5 space-x-3 break-all">
                      {displayResume.personal.githubUrl && <span>GitHub: {displayResume.personal.githubUrl}</span>}
                      {displayResume.personal.linkedinUrl && <span>LinkedIn: {displayResume.personal.linkedinUrl}</span>}
                      {displayResume.personal.portfolioUrl && <span>Portfolio: {displayResume.personal.portfolioUrl}</span>}
                      {!displayResume.personal.githubUrl &&
                        !displayResume.personal.linkedinUrl &&
                        !displayResume.personal.portfolioUrl && (
                          <span className="text-slate-500">No URLs detected</span>
                        )}
                    </dd>
                  </div>
                </dl>
              )}
            </div>

            {/* Education */}
            <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 space-y-3">
              <h4 className="text-sm font-semibold text-white">B. Education</h4>
              {displayResume.education.length > 0 ? (
                <div className="space-y-3">
                  {displayResume.education.map((edu, idx) => (
                    <div key={idx} className="text-xs space-y-1">
                      <p className="font-semibold text-slate-100">{edu.degree}</p>
                      <p className="text-slate-400">
                        {edu.institution || 'Institution not specified'}
                        {edu.graduationYear ? ` · Class of ${edu.graduationYear}` : ''}
                      </p>
                      {edu.coursework.length > 0 && (
                        <p className="text-slate-400">
                          Coursework: <span className="text-slate-300">{edu.coursework.join(', ')}</span>
                        </p>
                      )}
                      {edu.achievements.length > 0 && (
                        <p className="text-emerald-400">
                          Achievements: {edu.achievements.join(' · ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No education entries extracted.</p>
              )}
            </div>

            {/* Technical Skills — Explicit vs Inferred */}
            <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-white">C. Technical Skills</h4>
                <span className="text-[11px] text-slate-400">Explicit vs AI-Inferred</span>
              </div>

              {editing && editDraft && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSkillText}
                    onChange={(e) => setNewSkillText(e.target.value)}
                    placeholder="Add missing skill (e.g., Docker)"
                    className="flex-1 rounded bg-[#070B14] border border-slate-700 px-3 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddExplicitSkill}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-xs rounded cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              )}

              <div className="space-y-2.5 text-xs">
                <div>
                  <p className="text-slate-400 mb-1">Explicitly Mentioned on Resume:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {displayResume.explicitSkills.length > 0 ? (
                      displayResume.explicitSkills.map((sk) => (
                        <span
                          key={sk}
                          className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/25 text-blue-200 font-medium"
                        >
                          {sk}
                          {editing && editDraft && (
                            <button
                              type="button"
                              onClick={() =>
                                setEditDraft({
                                  ...editDraft,
                                  explicitSkills: editDraft.explicitSkills.filter((s) => s !== sk),
                                })
                              }
                              className="ml-1.5 text-rose-400 hover:text-rose-200 cursor-pointer"
                            >
                              ×
                            </button>
                          )}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500">None extracted</span>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/70">
                  <p className="text-slate-400 mb-1">
                    Inferred Context Skills (derived from stack, unverified):
                  </p>
                  <p className="text-indigo-300">
                    {displayResume.inferredSkills.length > 0
                      ? displayResume.inferredSkills.join(' · ')
                      : 'None inferred'}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800/70 grid grid-cols-2 gap-2 text-[11px] text-slate-400">
                  <p>
                    <strong className="text-slate-300">Languages:</strong>{' '}
                    {displayResume.technicalSkills.languages.join(', ') || '—'}
                  </p>
                  <p>
                    <strong className="text-slate-300">Frameworks:</strong>{' '}
                    {displayResume.technicalSkills.frameworks.join(', ') || '—'}
                  </p>
                  <p>
                    <strong className="text-slate-300">Databases:</strong>{' '}
                    {displayResume.technicalSkills.databases.join(', ') || '—'}
                  </p>
                  <p>
                    <strong className="text-slate-300">Tools/Cloud:</strong>{' '}
                    {[...displayResume.technicalSkills.tools, ...displayResume.technicalSkills.cloud].join(', ') || '—'}
                  </p>
                </div>
              </div>
            </div>

            {/* Professional Experience & Projects */}
            <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 space-y-3">
              <h4 className="text-sm font-semibold text-white">D. Experience, Internships & Projects</h4>
              <div className="space-y-3 text-xs">
                {displayResume.professional.internships.map((intern, idx) => (
                  <div key={`int-${idx}`} className="pb-2 border-b border-slate-800/70">
                    <p className="font-semibold text-slate-100">
                      {intern.role} · <span className="text-blue-400">{intern.company}</span>
                    </p>
                    {intern.duration && <p className="text-slate-500">{intern.duration}</p>}
                    <ul className="mt-1 space-y-1 text-slate-300 list-disc list-inside">
                      {intern.highlights.map((h, hIdx) => (
                        <li key={hIdx}>{h}</li>
                      ))}
                    </ul>
                  </div>
                ))}

                {displayResume.professional.workExperience.map((work, idx) => (
                  <div key={`wrk-${idx}`} className="pb-2 border-b border-slate-800/70">
                    <p className="font-semibold text-slate-100">
                      {work.role} · <span className="text-blue-400">{work.company}</span>
                    </p>
                    {work.duration && <p className="text-slate-500">{work.duration}</p>}
                    <ul className="mt-1 space-y-1 text-slate-300 list-disc list-inside">
                      {work.highlights.map((h, hIdx) => (
                        <li key={hIdx}>{h}</li>
                      ))}
                    </ul>
                  </div>
                ))}

                {displayResume.professional.projects.map((proj, idx) => (
                  <div key={`prj-${idx}`} className="pb-2 border-b border-slate-800/70 last:border-b-0">
                    <p className="font-semibold text-slate-100">{proj.title}</p>
                    <p className="text-indigo-300 mt-0.5">{proj.technologies.join(' · ')}</p>
                    <p className="text-slate-300 mt-1">{proj.description}</p>
                  </div>
                ))}

                {displayResume.professional.internships.length === 0 &&
                  displayResume.professional.workExperience.length === 0 &&
                  displayResume.professional.projects.length === 0 && (
                    <p className="text-slate-500">No internships or projects extracted yet.</p>
                  )}
              </div>
            </div>

            {/* Additional Info */}
            <div className="md:col-span-2 rounded-xl bg-[#0D1322] border border-slate-800/80 p-5">
              <h4 className="text-sm font-semibold text-white mb-2">
                E. Additional Context & Certifications
              </h4>
              <div className="grid sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="text-slate-500">Detected Domain & Level</p>
                  <p className="text-slate-200 mt-1">
                    {displayResume.additional.careerDomain} · {displayResume.additional.experienceLevel}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Soft Skills</p>
                  <p className="text-slate-200 mt-1">
                    {displayResume.additional.softSkills.join(', ') || 'None explicitly listed'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Certifications</p>
                  <p className="text-slate-200 mt-1">
                    {displayResume.professional.certifications.join(', ') || 'None listed'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-[#0B1120] border border-dashed border-slate-800 p-8 text-center">
          <p className="text-sm font-medium text-slate-200">No Resume Analyzed Yet</p>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Upload a PDF resume, paste your resume text above, or load our sample Computer Science
            student to test every CareerIQ module.
          </p>
        </div>
      )}
    </div>
  );
};
