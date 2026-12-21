import React from 'react';
import { ExternalLink, History } from 'lucide-react';
import type { MatchedOrg } from '../types/gsoc';
import { YearSparkline } from './YearSparkline';

interface OrgTableProps {
  items: MatchedOrg[];
  allYears: string[];
  maxDatasetYear: number;
  hasUserSkills: boolean;
  onSelectOrg: (item: MatchedOrg) => void;
}

export const OrgTable: React.FC<OrgTableProps> = ({
  items,
  allYears,
  maxDatasetYear,
  hasUserSkills,
  onSelectOrg,
}) => {
  return (
    <div className="animate-card-in overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/85 shadow-2xl">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-800 bg-[#060918]/90 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <th className="py-3.5 px-4 w-12">#</th>
            <th className="py-3.5 px-4">Organization</th>
            {hasUserSkills && <th className="py-3.5 px-3">Skill Match</th>}
            <th className="py-3.5 px-3 text-right">Years</th>
            <th className="py-3.5 px-3 text-right">Projects</th>
            <th className="py-3.5 px-3 text-right">Slots/Yr</th>
            <th className="py-3.5 px-3 text-right">2024–{maxDatasetYear}</th>
            <th className="py-3.5 px-4 w-48">Activity ({allYears[0]}–{maxDatasetYear})</th>
            <th className="py-3.5 px-4 text-right">Details</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/70 text-sm">
          {items.map((item, idx) => {
            const { org, matchedSkills, inferredMatches, skillScore } = item;
            const { stats } = org;
            return (
              <tr
                key={org.id}
                className="hover:bg-cyan-500/5 transition-colors"
              >
                <td className="py-3 px-4 font-mono text-xs font-bold text-slate-400">
                  {idx + 1}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center overflow-hidden border border-slate-700 p-1"
                      style={{ backgroundColor: org.image_background_color || '#ffffff' }}
                    >
                      {org.image_url ? (
                        <img
                          src={org.image_url}
                          alt={org.name}
                          loading="lazy"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span className="text-[10px] font-bold text-slate-900">
                          {org.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onSelectOrg(item)}
                        className="font-semibold text-slate-100 hover:text-cyan-300 text-left truncate block max-w-[240px] transition-colors cursor-pointer"
                      >
                        {org.name}
                      </button>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span>{org.category}</span>
                        {stats.activeInLatestEdition && (
                          <span className="text-emerald-400 font-medium">
                            • Active {maxDatasetYear}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                {hasUserSkills && (
                  <td className="py-3 px-3">
                    <div className="flex flex-wrap items-center gap-1 max-w-[230px]">
                      <span className="font-mono text-xs font-bold text-emerald-400 mr-1">
                        {skillScore}%
                      </span>
                      {matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-emerald-500/20 border border-emerald-400/40 px-1.5 py-0.5 text-[11px] text-emerald-200"
                        >
                          {s}
                        </span>
                      ))}
                      {inferredMatches.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-sky-500/15 border border-sky-400/30 px-1.5 py-0.5 text-[11px] text-sky-300"
                        >
                          ~{s}
                        </span>
                      ))}
                    </div>
                  </td>
                )}

                <td className="py-3 px-3 text-right font-mono text-xs font-bold text-amber-300">
                  {stats.yearsCount}
                </td>
                <td className="py-3 px-3 text-right font-mono text-xs font-bold text-emerald-300">
                  {stats.totalProjects}
                </td>
                <td className="py-3 px-3 text-right font-mono text-xs text-cyan-200">
                  ~{stats.avgProjectsPerYear}
                </td>
                <td className="py-3 px-3 text-right font-mono text-xs text-violet-200">
                  {stats.recentProjects}
                </td>
                <td className="py-3 px-4">
                  <YearSparkline
                    allYears={allYears}
                    projectsByYear={stats.projectsByYear}
                    compact
                  />
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    {org.url && (
                      <a
                        href={org.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        title="Website"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => onSelectOrg(item)}
                      className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 border border-cyan-400/35 hover:bg-cyan-400 hover:text-slate-950 px-2.5 py-1 text-xs font-semibold text-cyan-200 transition-colors cursor-pointer"
                    >
                      <History className="w-3.5 h-3.5" />
                      Explore
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
