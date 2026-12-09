import React, { useState } from 'react';
import { ExternalLink, MapPin, Search } from 'lucide-react';
import { SAMPLE_OPPORTUNITIES } from '../data/sampleOpportunities';
import { ExtractedResume } from '../types/career';
import { computeOpportunityMatch } from '../utils/careerEngine';

interface JobOpportunityMatcherPageProps {
  resume: ExtractedResume | null;
}

export const JobOpportunityMatcherPage: React.FC<JobOpportunityMatcherPageProps> = ({
  resume,
}) => {
  const [jobTypeFilter, setJobTypeFilter] = useState<string>('All');
  const [workModeFilter, setWorkModeFilter] = useState<string>('All');
  const [query, setQuery] = useState('');

  const enriched = SAMPLE_OPPORTUNITIES.map((opp) => ({
    ...opp,
    matchPercentage: computeOpportunityMatch(resume, opp),
  }))
    .filter((opp) => {
      if (jobTypeFilter !== 'All' && opp.jobType !== jobTypeFilter) return false;
      if (workModeFilter !== 'All' && opp.workMode !== workModeFilter) return false;
      if (
        query.trim() &&
        !`${opp.title} ${opp.company} ${opp.requiredSkills.join(' ')}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white font-display">Job Opportunity Matcher</h2>
        <p className="text-sm text-slate-400 mt-1">
          Curated sample entry-level opportunities matched deterministically against your resume
          skills, paired with verified external job search links.
        </p>
      </div>

      <p className="text-xs text-slate-400 bg-[#0B1120] border border-slate-800/80 rounded-lg px-4 py-2.5">
        Dataset transparency: Listings below are clearly labeled sample opportunities for
        demonstration. Applying opens verified LinkedIn job search queries rather than claiming
        live ATS database access.
      </p>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by role, company, or skill..."
            className="w-full rounded-lg bg-[#0D1322] border border-slate-800 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1120] border border-slate-800 rounded-lg">
          {['All', 'Internship', 'Fresher', 'Full-time', 'Part-time'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setJobTypeFilter(t)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                jobTypeFilter === t ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1120] border border-slate-800 rounded-lg">
          {['All', 'Remote', 'On-site', 'Hybrid'].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWorkModeFilter(w)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                workModeFilter === w ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      <div className="grid md:grid-cols-2 gap-5">
        {enriched.map((opp) => (
          <div
            key={opp.id}
            className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-400">
                    {opp.postedLabel} · {opp.jobType} · {opp.workMode}
                  </p>
                  <h3 className="text-base font-bold text-white mt-0.5">{opp.title}</h3>
                  <p className="text-xs text-blue-400 mt-0.5">{opp.company}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono-num text-xl font-bold text-emerald-400">
                    {resume ? `${opp.matchPercentage}%` : '—'}
                  </span>
                  <p className="text-[11px] text-slate-500">Match</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {opp.location}
                </span>
                <span>·</span>
                <span>{opp.experienceLevel}</span>
              </div>

              <div className="text-xs pt-1">
                <p className="text-slate-400 mb-1">Required Skills</p>
                <p className="text-slate-200">{opp.requiredSkills.join(' · ')}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 truncate">{opp.sourceNote}</span>
              <a
                href={opp.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg whitespace-nowrap shrink-0"
              >
                Explore Openings
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
        {enriched.length === 0 && (
          <div className="md:col-span-2 rounded-xl bg-[#0B1120] border border-dashed border-slate-800 p-8 text-center text-xs text-slate-400">
            No sample opportunities match your selected filters.
          </div>
        )}
      </div>
    </div>
  );
};
