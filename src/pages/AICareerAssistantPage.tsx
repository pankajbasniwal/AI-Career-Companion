import React, { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, Send, Trash2, User } from 'lucide-react';
import { CAREER_ROLES } from '../data/careerRoles';
import { CareerIQState, CareerRoleMatch, ChatMessage } from '../types/career';
import { apiClient } from '../services/apiClient';

interface AICareerAssistantPageProps {
  state: CareerIQState;
  roleMatches: CareerRoleMatch[];
  onSaveHistory: (history: ChatMessage[]) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, desc?: string) => void;
}

const SUGGESTED_QUESTIONS = [
  'Which career suits me best?',
  'What should I learn next?',
  'Why is my backend developer score low?',
  'How can I improve my resume?',
  'What projects should I build?',
  'Give me five interview questions on Python.',
];

export const AICareerAssistantPage: React.FC<AICareerAssistantPageProps> = ({
  state,
  roleMatches,
  onSaveHistory,
  onNotify,
}) => {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.chatHistory.length]);

  const targetRoleTitle =
    CAREER_ROLES.find((r) => r.id === state.selectedRoleId)?.title || 'Full Stack Developer';

  const handleSend = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || sending) return;

    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...state.chatHistory, userMsg];
    onSaveHistory(nextHistory);
    if (!promptText) setInput('');
    setSending(true);

    try {
      const res = await apiClient.sendChat(text, nextHistory, {
        candidateName: state.onboarding.fullName || state.resume?.personal.name || 'Candidate',
        targetRoleTitle,
        topMatches: roleMatches.slice(0, 5).map((m) => ({
          roleTitle: m.roleTitle,
          matchPercentage: m.matchPercentage,
          missingCritical: m.missingCritical,
        })),
        explicitSkills: state.resume?.explicitSkills || [],
        atsScore: state.atsAnalysis?.overallScore ?? null,
        experienceLevel: state.onboarding.experienceLevel,
      });

      const assistantMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        timestamp: new Date().toISOString(),
        source: res.source,
      };
      onSaveHistory([...nextHistory, assistantMsg]);
    } catch (err) {
      onNotify('error', 'Chat error', err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[540px] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white font-display">AI Career Assistant</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Grounded in your analyzed resume ({state.resume?.explicitSkills.length || 0} skills) and
            active target ({targetRoleTitle}).
          </p>
        </div>

        {state.chatHistory.length > 0 && (
          <button
            type="button"
            onClick={() => onSaveHistory([])}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Chat
          </button>
        )}
      </div>

      {/* Suggested Question Chips */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={sending}
            onClick={() => void handleSend(q)}
            className="px-3 py-1.5 text-xs font-medium text-blue-200 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/25 rounded-lg transition-colors cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Message Stream */}
      <div className="flex-1 rounded-xl bg-[#0D1322] border border-slate-800/80 p-4 sm:p-5 overflow-y-auto space-y-4">
        {state.chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto py-8">
            <Bot className="w-9 h-9 text-blue-400 mb-3" />
            <p className="text-sm font-semibold text-white">Ask CareerIQ Anything About Your Career Plan</p>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              Click a suggested prompt above or ask a specific question about your resume, skill gaps,
              projects, or placement interview prep.
            </p>
          </div>
        ) : (
          state.chatHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-blue-400" />
                </div>
              )}
              <div
                className={`max-w-[82%] rounded-xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#080D18] border border-slate-800 text-slate-200'
                }`}
              >
                {msg.content}
                {msg.role === 'assistant' && msg.source === 'fallback' && (
                  <p className="text-[10px] text-slate-500 mt-2">
                    Generated via local profile engine
                  </p>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4 text-slate-300" />
                </div>
              )}
            </div>
          ))
        )}
        {sending && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
            CareerIQ is analyzing your profile context...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSend();
        }}
        className="flex gap-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your role match, resume improvements, or interview prep..."
          className="flex-1 rounded-xl bg-[#0D1322] border border-slate-800 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
          Send
        </button>
      </form>
    </div>
  );
};
