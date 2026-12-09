import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Loader2,
  Play,
  RotateCcw,
  Send,
} from 'lucide-react';
import { CAREER_ROLES } from '../data/careerRoles';
import {
  ExtractedResume,
  InterviewAnswerEvaluation,
  InterviewQuestion,
  InterviewSessionSummary,
} from '../types/career';
import { computeSkillGapsForRole } from '../utils/careerEngine';
import { apiClient } from '../services/apiClient';

interface MockInterviewPageProps {
  resume: ExtractedResume | null;
  selectedRoleId: string;
  interviewHistory: InterviewSessionSummary[];
  onCompleteSession: (summary: InterviewSessionSummary) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, desc?: string) => void;
}

export const MockInterviewPage: React.FC<MockInterviewPageProps> = ({
  resume,
  selectedRoleId,
  interviewHistory,
  onCompleteSession,
  onNotify,
}) => {
  const [roleId, setRoleId] = useState(selectedRoleId);
  const [interviewType, setInterviewType] = useState<InterviewSessionSummary['interviewType']>('Mixed');
  const [difficulty, setDifficulty] = useState<InterviewSessionSummary['difficulty']>('Intermediate');
  const [mode, setMode] = useState<InterviewSessionSummary['mode']>('Practice');

  const [stage, setStage] = useState<'setup' | 'active' | 'summary'>('setup');
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);

  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answerText, setAnswerText] = useState('');
  const [evaluations, setEvaluations] = useState<InterviewAnswerEvaluation[]>([]);
  const [currentFeedback, setCurrentFeedback] = useState<InterviewAnswerEvaluation | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [completedSummary, setCompletedSummary] = useState<InterviewSessionSummary | null>(null);

  const role = CAREER_ROLES.find((r) => r.id === roleId) || CAREER_ROLES[0];

  useEffect(() => {
    if (stage !== 'active' || mode !== 'Timed' || currentFeedback) return;
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [stage, mode, secondsLeft, currentFeedback]);

  const handleStart = async () => {
    setLoading(true);
    try {
      const weakSkills = computeSkillGapsForRole(resume, roleId)
        .filter((g) => g.status !== 'Matched')
        .map((g) => g.skill);
      const resumeProjects = (resume?.professional.projects || []).map((p) => p.title);

      const res = await apiClient.generateInterviewQuestions(
        role.title,
        interviewType,
        difficulty,
        weakSkills,
        resumeProjects
      );
      setWelcomeMessage(res.welcomeMessage);
      setQuestions(res.questions);
      setCurrentIdx(0);
      setEvaluations([]);
      setCurrentFeedback(null);
      setAnswerText('');
      setSecondsLeft(120);
      setStage('active');
    } catch (err) {
      onNotify('error', 'Could not start interview', err instanceof Error ? err.message : 'Error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answerText.trim()) {
      onNotify('error', 'Answer required', 'Please enter a written response before submitting.');
      return;
    }
    const q = questions[currentIdx];
    setEvaluating(true);
    try {
      const res = await apiClient.evaluateInterviewAnswer(
        role.title,
        q,
        answerText.trim(),
        difficulty
      );
      setCurrentFeedback(res.evaluation);
      setEvaluations((prev) => [...prev, res.evaluation]);
    } catch (err) {
      onNotify('error', 'Evaluation failed', err instanceof Error ? err.message : 'Error');
    } finally {
      setEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setAnswerText('');
      setCurrentFeedback(null);
      setSecondsLeft(120);
    } else {
      const overallScore =
        evaluations.length > 0
          ? Math.round(
              evaluations.reduce((sum, e) => sum + e.overallQuestionScore, 0) /
                evaluations.length
            )
          : 0;
      const strongAreas = evaluations
        .filter((e) => e.overallQuestionScore >= 70)
        .map((e) => questions.find((q) => q.id === e.questionId)?.focusSkill || 'Core Clarity');
      const weakAreas = evaluations
        .filter((e) => e.overallQuestionScore < 70)
        .map((e) => questions.find((q) => q.id === e.questionId)?.focusSkill || 'Technical Depth');
      const recommendedTopics = Array.from(
        new Set(evaluations.flatMap((e) => e.revisionTopics))
      ).slice(0, 5);

      const summary: InterviewSessionSummary = {
        id: `int-${Date.now()}`,
        roleTitle: role.title,
        interviewType,
        difficulty,
        mode,
        overallScore,
        evaluations,
        strongAreas: strongAreas.length > 0 ? strongAreas : ['Written Effort & Structure'],
        weakAreas: weakAreas.length > 0 ? weakAreas : ['Add deeper technical trade-offs'],
        recommendedTopics,
        completedAt: new Date().toISOString(),
      };
      setCompletedSummary(summary);
      onCompleteSession(summary);
      setStage('summary');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white font-display">AI Mock Interviewer</h2>
          <p className="text-sm text-slate-400 mt-1">
            Written interview simulation tailored to your target role and skill gaps. Evaluates
            written technical accuracy, clarity, relevance, and completeness.
          </p>
        </div>
        {stage !== 'setup' && (
          <button
            type="button"
            onClick={() => setStage('setup')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New Session
          </button>
        )}
      </div>

      {stage === 'setup' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-xl bg-[#0D1322] border border-slate-800/80 p-6 space-y-5">
            <h3 className="text-base font-semibold text-white">Configure Interview Session</h3>

            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1.5">Target Role</label>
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
                <label className="block text-slate-400 mb-1.5">Interview Type</label>
                <select
                  value={interviewType}
                  onChange={(e) =>
                    setInterviewType(e.target.value as InterviewSessionSummary['interviewType'])
                  }
                  className="w-full rounded-lg bg-[#070B14] border border-slate-700 px-3 py-2 text-white"
                >
                  {(['Mixed', 'Technical', 'Project-based', 'Behavioral', 'HR'] as const).map(
                    (t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5">Difficulty</label>
                <div className="flex gap-1.5 p-1 bg-[#070B14] border border-slate-800 rounded-lg">
                  {(['Beginner', 'Intermediate', 'Advanced'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={`flex-1 py-1.5 rounded text-xs font-medium cursor-pointer ${
                        difficulty === d ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5">Session Mode</label>
                <div className="flex gap-1.5 p-1 bg-[#070B14] border border-slate-800 rounded-lg">
                  {(['Practice', 'Timed'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMode(m)}
                      className={`flex-1 py-1.5 rounded text-xs font-medium cursor-pointer ${
                        mode === m ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {m === 'Timed' ? 'Timed (2m/q)' : 'Practice'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handleStart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              {loading ? 'Preparing Questions...' : 'Start Mock Interview'}
            </button>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-[#0D1322] border border-slate-800/80 p-6 space-y-3">
            <h3 className="text-sm font-semibold text-white">Recent Completed Sessions</h3>
            {interviewHistory.length > 0 ? (
              <div className="space-y-2.5">
                {interviewHistory.slice(0, 5).map((s) => (
                  <div
                    key={s.id}
                    className="rounded-lg bg-[#080D18] border border-slate-800 p-3 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-medium text-slate-200">
                        {s.roleTitle} · {s.interviewType}
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        {s.difficulty} · {new Date(s.completedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="font-mono-num text-base font-bold text-blue-400">
                      {s.overallScore}%
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                No sessions completed yet. Start a Practice or Timed session to establish your
                interview readiness score.
              </p>
            )}
          </div>
        </div>
      )}

      {stage === 'active' && questions[currentIdx] && (
        <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div>
              <p className="text-xs text-blue-400 font-medium">
                Question {currentIdx + 1} of {questions.length} · {questions[currentIdx].type} · Focus:{' '}
                {questions[currentIdx].focusSkill}
              </p>
              <p className="text-xs text-slate-400 mt-1">{welcomeMessage}</p>
            </div>
            {mode === 'Timed' && (
              <span
                className={`inline-flex items-center gap-1.5 font-mono-num text-sm font-semibold px-3 py-1 rounded-lg border ${
                  secondsLeft <= 20
                    ? 'text-rose-300 border-rose-500/40 bg-rose-500/10'
                    : 'text-slate-200 border-slate-700 bg-slate-900'
                }`}
              >
                <Clock className="w-4 h-4" />
                {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
              </span>
            )}
          </div>

          <div className="rounded-xl bg-[#080D18] border border-slate-800 p-5">
            <h3 className="text-base sm:text-lg font-semibold text-white leading-relaxed">
              {questions[currentIdx].question}
            </h3>
          </div>

          {!currentFeedback ? (
            <div className="space-y-3">
              <textarea
                rows={6}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Type your structured answer here (explain your reasoning, concrete steps, and trade-offs)..."
                className="w-full rounded-lg bg-[#070B14] border border-slate-700 p-4 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={evaluating}
                  onClick={handleSubmitAnswer}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {evaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {evaluating ? 'Evaluating Response...' : 'Submit Answer'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {(
                  [
                    ['Technical Accuracy', currentFeedback.scores.technicalAccuracy],
                    ['Clarity', currentFeedback.scores.clarity],
                    ['Relevance', currentFeedback.scores.relevance],
                    ['Completeness', currentFeedback.scores.completeness],
                    ['Written Comm.', currentFeedback.scores.communicationQuality],
                  ] as const
                ).map(([lbl, val]) => (
                  <div key={lbl} className="rounded-lg bg-[#080D18] border border-slate-800 p-3">
                    <p className="text-[11px] text-slate-400">{lbl}</p>
                    <p className="font-mono-num text-lg font-bold text-blue-400 mt-0.5">{val}/100</p>
                  </div>
                ))}
              </div>

              <div className="rounded-lg bg-[#080D18] border border-slate-800 p-4 space-y-2 text-xs">
                <p className="font-semibold text-white">Constructive Feedback</p>
                <p className="text-slate-300 leading-relaxed">{currentFeedback.feedback}</p>
              </div>

              <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/25 p-4 space-y-1.5 text-xs">
                <p className="font-semibold text-emerald-300">Suggested Model Answer</p>
                <p className="text-slate-200 leading-relaxed">{currentFeedback.modelAnswer}</p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg cursor-pointer"
                >
                  {currentIdx + 1 < questions.length ? 'Next Question' : 'View Final Summary'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {stage === 'summary' && completedSummary && (
        <div className="space-y-5">
          <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-blue-400 font-medium">
                Interview Complete · {completedSummary.roleTitle}
              </p>
              <h3 className="text-2xl font-bold text-white font-display mt-1">
                Overall Score: <span className="font-mono-num text-blue-400">{completedSummary.overallScore}/100</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Recommended revision topics: {completedSummary.recommendedTopics.join(', ')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStage('setup')}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg whitespace-nowrap cursor-pointer"
            >
              Start Another Session
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5">
              <h4 className="text-sm font-semibold text-emerald-400 mb-2">Strong Areas</h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {completedSummary.strongAreas.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5">
              <h4 className="text-sm font-semibold text-amber-400 mb-2">Areas to Improve</h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {completedSummary.weakAreas.map((w, i) => (
                  <li key={i}>• {w}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-3">
            {completedSummary.evaluations.map((ev, idx) => (
              <div key={ev.questionId} className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-4 text-xs space-y-2">
                <div className="flex justify-between gap-2">
                  <p className="font-semibold text-white">
                    Q{idx + 1}. {ev.question}
                  </p>
                  <span className="font-mono-num text-blue-400 font-bold shrink-0">
                    {ev.overallQuestionScore}%
                  </span>
                </div>
                <p className="text-slate-400">Your answer: {ev.userAnswer}</p>
                <p className="text-slate-300">Feedback: {ev.feedback}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
