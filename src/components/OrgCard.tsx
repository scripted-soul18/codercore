import React, { useState } from 'react';
import { BookOpen, Check, ExternalLink, History, Lightbulb } from 'lucide-react';
import type { MatchedOrg } from '../types/gsoc';
import { YearSparkline } from './YearSparkline';

interface OrgCardProps {
  item: MatchedOrg;
  rank: number;
  allYears: string[];
  hasUserSkills: boolean;
  totalUserSkills: number;
  onSelectOrg: (item: MatchedOrg) => void;
  onAddSkill: (skill: string) => void;
}

export const OrgCard: React.FC<OrgCardProps> = ({
  item,
  rank,
  allYears,
  hasUserSkills,
  totalUserSkills,
  onSelectOrg,
  onAddSkill,
}) => {
  const { org, matchedSkills, inferredMatches, topicMatches, skillScore } = item;
  const { stats } = org;
  const [imgError, setImgError] = useState(false);

  const matchedSet = new Set(matchedSkills);
  const orderedTechs = [
    ...org.technologies.filter((t) => matchedSet.has(t)),
    ...org.technologies.filter((t) => !matchedSet.has(t)),
  ];

  const totalMatchedHere = matchedSkills.length + inferredMatches.length + topicMatches.length;

  return (
    <article
      style={{ animationDelay: `${Math.min((rank - 1) % 12, 11) * 30}ms` }}
      className="animate-card-in group flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#111923] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5ee8b6]/45 hover:bg-[#131d29]"
    >
      <div>
        {/* Header */}
        <div className="flex items-start gap-3.5">
          <div
            className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center overflow-hidden border border-slate-700/70 p-1.5"
            style={{ backgroundColor: org.image_background_color || '#ffffff' }}
          >
            {org.image_url && !imgError ? (
              <img
                src={org.image_url}
                alt={org.name}
                loading="lazy"
                onError={() => setImgError(true)}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-xs font-bold text-slate-900">
                {org.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3
              onClick={() => onSelectOrg(item)}
              className="text-base font-bold text-white group-hover:text-[#5ee8b6] transition-colors truncate cursor-pointer"
              title={org.name}
            >
              {org.name}
            </h3>

            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-md border border-[#245949] bg-[#102721] px-2 py-0.5 text-[11px] font-semibold text-[#5ee8b6]">
                <Check className="w-3 h-3 stroke-[2.5]" />
                {stats.consecutiveRecentYears} consecutive yrs
              </span>
              <span className="rounded-md bg-[#0b1017] border border-slate-800 px-2 py-0.5 text-[11px] text-slate-400">
                {org.category}
              </span>
            </div>
          </div>
        </div>

        {/* Skill Match Bar */}
        {hasUserSkills && (
          <div className="mt-3.5">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400">
                Matches <strong className="text-slate-100">{totalMatchedHere}</strong>/{totalUserSkills}{' '}
                skills
              </span>
              <span className="font-mono font-semibold text-[#5ee8b6]">{skillScore}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#0b1017] overflow-hidden">
              <div
                style={{ width: `${Math.max(10, skillScore)}%` }}
                className="h-full rounded-full bg-[#5ee8b6] transition-all duration-500 ease-out"
              />
            </div>
          </div>
        )}

        {/* Description */}
        <p className="mt-3 text-xs leading-relaxed text-slate-400 line-clamp-2">
          {org.description}
        </p>

        {/* Tech Stack Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {orderedTechs.slice(0, 7).map((tech) => {
            const isMatched = matchedSet.has(tech);
            return (
              <button
                key={tech}
                type="button"
                onClick={() => !isMatched && onAddSkill(tech)}
                title={isMatched ? 'Matched your skill' : `Add "${tech}" to filter`}
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  isMatched
                    ? 'border border-[#2b6b57] bg-[#112d25] text-[#6ee7b7]'
                    : 'border border-slate-800 bg-[#0b1017] text-slate-300 hover:border-[#5ee8b6]/45 hover:text-[#5ee8b6] cursor-pointer'
                }`}
              >
                {isMatched ? `✓ ${tech}` : tech}
              </button>
            );
          })}
          {orderedTechs.length > 7 && (
            <button
              type="button"
              onClick={() => onSelectOrg(item)}
              className="rounded-md bg-[#0b1017] px-2 py-0.5 text-[11px] text-slate-500 hover:text-slate-300 cursor-pointer"
            >
              +{orderedTechs.length - 7}
            </button>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3.5 border-t border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>
            <strong className="text-slate-200">{stats.yearsCount}</strong> yrs ({stats.firstYear}–{stats.latestYear})
          </span>
          <span>
            <strong className="text-[#5ee8b6]">{stats.totalProjects}</strong> projects
          </span>
        </div>

        <YearSparkline allYears={allYears} projectsByYear={stats.projectsByYear} compact />

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-3 text-xs">
            {org.ideas_url && (
              <a
                href={org.ideas_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#5ee8b6] hover:underline"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Ideas
              </a>
            )}
            {org.guide_url && (
              <a
                href={org.guide_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Guide
              </a>
            )}
            {org.url && (
              <a
                href={org.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-slate-400 hover:text-white"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Site
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectOrg(item)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/90 bg-[#0b1017] hover:border-[#5ee8b6]/60 hover:text-[#5ee8b6] px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            Projects
          </button>
        </div>
      </div>
    </article>
  );
};
