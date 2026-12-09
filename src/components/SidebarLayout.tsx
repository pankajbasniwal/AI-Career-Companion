import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Bot,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileCheck2,
  FileSearch,
  FolderGit2,
  GitCompare,
  LayoutDashboard,
  Map,
  Menu,
  MessageSquareCode,
  SearchCheck,
  Settings,
  SlidersHorizontal,
  UserCheck,
  X,
} from 'lucide-react';
import { AIStatusMode, NavSection } from '../types/career';

export interface NavItemConfig {
  id: NavSection;
  label: string;
  group: 'Core' | 'Planning' | 'Practice & Market' | 'Account';
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Overview Dashboard', group: 'Core', icon: LayoutDashboard },
  { id: 'resume-analyzer', label: 'Resume Analyzer', group: 'Core', icon: FileSearch },
  { id: 'ats-score', label: 'ATS Resume Score', group: 'Core', icon: FileCheck2 },
  { id: 'career-recommendations', label: 'Career Recommendations', group: 'Core', icon: Compass },
  { id: 'skill-gap', label: 'Skill Gap Analysis', group: 'Core', icon: GitCompare },
  { id: 'career-roadmap', label: 'Career Roadmap', group: 'Planning', icon: Map },
  { id: 'learning-recommendations', label: 'Learning Recommendations', group: 'Planning', icon: BookOpen },
  { id: 'project-recommender', label: 'AI Project Recommender', group: 'Planning', icon: FolderGit2 },
  { id: 'mock-interview', label: 'AI Mock Interview', group: 'Practice & Market', icon: MessageSquareCode },
  { id: 'job-analyzer', label: 'Job Description Analyzer', group: 'Practice & Market', icon: SearchCheck },
  { id: 'job-matcher', label: 'Job Opportunity Matcher', group: 'Practice & Market', icon: Briefcase },
  { id: 'what-if-simulator', label: 'What-If Career Simulator', group: 'Practice & Market', icon: SlidersHorizontal },
  { id: 'ai-assistant', label: 'AI Career Assistant', group: 'Practice & Market', icon: Bot },
  { id: 'readiness-index', label: 'Career Readiness Index', group: 'Account', icon: Award },
  { id: 'profile-settings', label: 'Profile and Settings', group: 'Account', icon: Settings },
];

interface SidebarLayoutProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  candidateName: string;
  aiStatus: AIStatusMode;
  xp: number;
  streakDays: number;
  onLoadSample: () => void;
  onBackToLanding: () => void;
  children: React.ReactNode;
}

export const SidebarLayout: React.FC<SidebarLayoutProps> = ({
  activeSection,
  onNavigate,
  candidateName,
  aiStatus,
  xp,
  streakDays,
  onLoadSample,
  onBackToLanding,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeSection) || NAV_ITEMS[0];

  const statusLabel =
    aiStatus === 'connected'
      ? 'AI Connected'
      : aiStatus === 'demo'
        ? 'Demo Mode'
        : 'AI Temporarily Unavailable';

  const statusTextColor =
    aiStatus === 'connected'
      ? 'text-emerald-400'
      : aiStatus === 'demo'
        ? 'text-indigo-300'
        : 'text-amber-300';

  const renderNavList = (isMobile: boolean) => {
    const groups: NavItemConfig['group'][] = ['Core', 'Planning', 'Practice & Market', 'Account'];
    return (
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {groups.map((group) => (
          <div key={group}>
            {(!collapsed || isMobile) && (
              <p className="px-3 mb-1.5 text-[11px] font-medium text-slate-500">{group}</p>
            )}
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((i) => i.group === group).map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={collapsed && !isMobile ? item.label : undefined}
                    onClick={() => {
                      onNavigate(item.id);
                      if (isMobile) setMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-600/15 text-blue-300 border border-blue-500/25'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-400' : 'text-slate-400'}`} />
                    {(!collapsed || isMobile) && (
                      <span className="truncate text-left">{item.label}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    );
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[#0A0F1C] border-r border-slate-800/80 transition-all duration-200 ${
          collapsed ? 'w-[74px]' : 'w-[264px]'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80">
          <button
            type="button"
            onClick={onBackToLanding}
            className="text-lg font-bold tracking-tight text-white font-display whitespace-nowrap shrink-0 cursor-pointer hover:text-blue-300 transition-colors"
          >
            {collapsed ? 'IQ' : 'CareerIQ'}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {renderNavList(false)}

        {!collapsed && (
          <div className="p-3 border-t border-slate-800/80">
            <button
              type="button"
              onClick={onLoadSample}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Load Sample Candidate
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] bg-[#0A0F1C] border-r border-slate-800 flex flex-col h-full">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800">
              <button
                type="button"
                onClick={onBackToLanding}
                className="text-lg font-bold text-white font-display"
              >
                CareerIQ
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavList(true)}
            <div className="p-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  onLoadSample();
                  setMobileOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-indigo-300 bg-indigo-500/10 border border-indigo-500/25 rounded-lg"
              >
                <UserCheck className="w-3.5 h-3.5" />
                Load Sample Candidate
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 sticky top-0 z-20 bg-[#070B14]/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500">Workspace</span>
              <span className="hidden sm:inline text-slate-600">/</span>
              <h1 className="font-semibold text-white truncate">{currentNav.label}</h1>
            </div>
          </div>

          <div className="flex items-center gap-5 shrink-0 text-xs">
            <span className={`font-medium whitespace-nowrap ${statusTextColor}`}>{statusLabel}</span>
            <span className="hidden sm:inline text-slate-600">·</span>
            <span className="hidden sm:inline font-mono-num text-slate-300 whitespace-nowrap">
              {xp} XP · {streakDays}d streak
            </span>
            <button
              type="button"
              onClick={() => onNavigate('profile-settings')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 transition-colors whitespace-nowrap cursor-pointer"
            >
              <span className="max-w-[120px] truncate font-medium">
                {candidateName || 'Guest Profile'}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1360px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
