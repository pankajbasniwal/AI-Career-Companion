import React from 'react';

export const SkeletonCard: React.FC<{ lines?: number }> = ({ lines = 3 }) => {
  return (
    <div className="rounded-xl bg-[#0D1322] border border-slate-800/80 p-5 animate-pulse">
      <div className="h-4 w-1/3 bg-slate-800 rounded mb-4" />
      <div className="space-y-2.5">
        {Array.from({ length: lines }).map((_, idx) => (
          <div
            key={idx}
            className={`h-3 bg-slate-800/80 rounded ${idx === lines - 1 ? 'w-2/3' : 'w-full'}`}
          />
        ))}
      </div>
    </div>
  );
};
