import React from 'react';

interface ScoreGaugeProps {
  score: number | null;
  label: string;
  sublabel?: string;
  size?: number;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score,
  label,
  sublabel,
  size = 152,
}) => {
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const normalized = score !== null ? Math.max(0, Math.min(100, score)) : 0;
  const offset = circumference - (normalized / 100) * circumference;

  const strokeColor =
    score === null
      ? '#334155'
      : score >= 75
        ? '#3B82F6'
        : score >= 55
          ? '#6366F1'
          : '#F59E0B';

  const statusText =
    score === null
      ? 'Not assessed'
      : score >= 80
        ? 'Strong'
        : score >= 60
          ? 'Competitive'
          : 'Needs work';

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#1E293B"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
          <span className="font-mono-num text-3xl font-bold text-slate-50">
            {score !== null ? score : '—'}
          </span>
          <span className="text-[11px] font-medium text-slate-400 mt-0.5">{statusText}</span>
        </div>
      </div>
      <p className="text-sm font-semibold text-slate-200 mt-2.5 text-center">{label}</p>
      {sublabel && <p className="text-xs text-slate-400 mt-0.5 text-center">{sublabel}</p>}
    </div>
  );
};
