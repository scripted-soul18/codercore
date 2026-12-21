import React, { useMemo } from 'react';
import { BarChart3, Plus, Sparkles, TrendingUp } from 'lucide-react';
import type { MatchedOrg } from '../types/gsoc';
import { AnimatedNumber } from './AnimatedNumber';

interface InsightsPanelProps {
  results: MatchedOrg[];
  userSkills: string[];
  onAddSkill: (skill: string) => void;
}

const CAT_COLORS = [
  'bg-cyan-400',
  'bg-emerald-400',
  'bg-amber-400',
  'bg-violet-400',
];

export const InsightsPanel: React.FC<InsightsPanelProps> = ({
  results,
  userSkills,
  onAddSkill,
}) => {
  const { topCoOccurring, topCategories, totalProjectsAcrossResults, avgYears } = useMemo(() => {
    const userSet = new Set(userSkills);
    const techFreq = new Map<string, number>();
    const catFreq = new Map<string, number>();
    let sumProjects = 0;
    let sumYears = 0;

    for (const r of results) {
      sumProjects += r.org.stats.totalProjects;
      sumYears += r.org.stats.yearsCount;
      catFreq.set(r.org.category, (catFreq.get(r.org.category) || 0) + 1);
      for (const t of r.org.technologies) {
        if (!userSet.has(t)) {
          techFreq.set(t, (techFreq.get(t) || 0) + 1);
        }
      }
    }

    const topTech = [...techFreq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    const topCats = [...catFreq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);

    return {
      topCoOccurring: topTech,
      topCategories: topCats,
      totalProjectsAcrossResults: sumProjects,
      avgYears: results.length ? (sumYears / results.length).toFixed(1) : '0',
    };
  }, [results, userSkills]);

  if (results.length === 0) return null;

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {/* Co-occurring skills */}
      <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-slate-900/90 to-emerald-950/20 p-4 shadow-lg">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-200 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            {userSkills.length > 0
              ? 'Skills Often Paired With Yours'
              : 'Most In-Demand GSoC Skills'}
          </h3>
          <span className="text-[11px] text-emerald-300/70 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            Click to add
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {topCoOccurring.map(([tech, count]) => (
            <button
              key={tech}
              type="button"
              onClick={() => onAddSkill(tech)}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-slate-950/70 hover:border-emerald-300 hover:bg-emerald-500/15 hover:text-white px-3 py-1 text-xs text-slate-200 transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Plus className="w-3 h-3 text-emerald-400" />
              <span>{tech}</span>
              <span className="text-[10px] font-mono text-emerald-300/70">{count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Summary & Categories */}
      <div className="rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-slate-900/90 to-indigo-950/25 p-4 flex flex-col justify-between shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-200 flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
            Where These Orgs Focus
          </h3>
          <span className="text-xs font-mono text-cyan-200">
            Avg {avgYears} yrs • <AnimatedNumber value={totalProjectsAcrossResults} /> past projects
          </span>
        </div>

        {/* Stacked proportional bar */}
        <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden flex mb-3">
          {topCategories.map(([cat, count], idx) => {
            const pct = Math.max(4, Math.round((count / results.length) * 100));
            return (
              <div
                key={cat}
                style={{ width: `${pct}%` }}
                title={`${cat}: ${count} orgs (${pct}%)`}
                className={`${CAT_COLORS[idx % CAT_COLORS.length]} transition-all duration-500`}
              />
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {topCategories.map(([cat, count], idx) => {
            const pct = Math.round((count / results.length) * 100);
            return (
              <div
                key={cat}
                className="rounded-xl border border-slate-800/90 bg-[#060918]/75 px-2.5 py-2"
              >
                <div className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full shrink-0 ${CAT_COLORS[idx % CAT_COLORS.length]}`} />
                  <span className="text-[11px] text-slate-300 truncate font-medium">{cat}</span>
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-xs font-mono font-bold text-white">{count} orgs</span>
                  <span className="text-[10px] font-mono text-slate-400">{pct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
