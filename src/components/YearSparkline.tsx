import React, { useState } from 'react';

interface YearSparklineProps {
  allYears: string[];
  projectsByYear: Record<string, number>;
  compact?: boolean;
}

export const YearSparkline: React.FC<YearSparklineProps> = ({
  allYears,
  projectsByYear,
  compact = false,
}) => {
  const [hoveredYear, setHoveredYear] = useState<string | null>(null);
  const counts = allYears.map((y) => projectsByYear[y] ?? 0);
  const maxVal = Math.max(...counts, 1);
  const latestYear = allYears[allYears.length - 1];

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-[11px] min-h-[16px]">
        <span className="text-slate-500 font-mono text-[10px] uppercase tracking-wider">
          {allYears[0]}–{latestYear} Participation
        </span>
        {hoveredYear && (
          <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#142923] text-[#5ee8b6] animate-pop-in">
            {hoveredYear}:{' '}
            {projectsByYear[hoveredYear] !== undefined
              ? `${projectsByYear[hoveredYear]} proj`
              : '—'}
          </span>
        )}
      </div>

      <div
        className={`flex items-end gap-[3px] ${compact ? 'h-5' : 'h-8'}`}
        aria-label="GSoC participation history by year"
        onMouseLeave={() => setHoveredYear(null)}
      >
        {allYears.map((year, idx) => {
          const count = projectsByYear[year];
          const participated = count !== undefined;
          const heightPct = participated ? Math.max(22, Math.round((count / maxVal) * 100)) : 14;
          const isHovered = hoveredYear === year;

          return (
            <div
              key={year}
              onMouseEnter={() => setHoveredYear(year)}
              className="relative flex-1 flex items-end h-full min-w-[6px] cursor-pointer"
            >
              <div
                style={{
                  height: `${heightPct}%`,
                  animationDelay: `${idx * 22}ms`,
                }}
                className={`w-full rounded-t-[2px] transition-all duration-150 animate-bar-grow ${
                  participated
                    ? year === latestYear
                      ? isHovered
                        ? 'bg-[#86f7cf]'
                        : 'bg-[#5ee8b6]'
                      : isHovered
                      ? 'bg-[#5ee8b6]'
                      : 'bg-[#2b7a64]'
                    : isHovered
                    ? 'bg-slate-700'
                    : 'bg-slate-800/80'
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
