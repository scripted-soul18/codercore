import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Code2,
  ExternalLink,
  Lightbulb,
  Mail,
  MessageSquare,
  Search,
  User,
  X,
} from 'lucide-react';
import type { MatchedOrg, OrgYearProjects, OrgsProjectsMap } from '../types/gsoc';

interface OrgDetailModalProps {
  item: MatchedOrg | null;
  allYears: string[];
  projectsCache: OrgsProjectsMap | null;
  onLoadProjects: () => Promise<OrgsProjectsMap>;
  onClose: () => void;
  onAddSkill: (skill: string) => void;
  userSkills: string[];
}

export const OrgDetailModal: React.FC<OrgDetailModalProps> = ({
  item,
  allYears,
  projectsCache,
  onLoadProjects,
  onClose,
  onAddSkill,
  userSkills,
}) => {
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [projectSearch, setProjectSearch] = useState('');
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [orgYearsData, setOrgYearsData] = useState<Record<string, OrgYearProjects> | null>(
    null
  );

  useEffect(() => {
    if (!item) return;
    const latest = item.org.stats.years[item.org.stats.years.length - 1] || '';
    setSelectedYear(latest);
    setProjectSearch('');

    if (projectsCache && projectsCache[item.org.id]) {
      setOrgYearsData(projectsCache[item.org.id]);
      return;
    }

    setLoadingProjects(true);
    onLoadProjects()
      .then((map) => {
        setOrgYearsData(map[item.org.id] || {});
      })
      .finally(() => setLoadingProjects(false));
  }, [item, projectsCache, onLoadProjects]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (item) {
      window.addEventListener('keydown', onKey);
    }
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  const userSkillSet = useMemo(() => new Set(userSkills), [userSkills]);

  if (!item) return null;

  const { org } = item;
  const { stats } = org;
  const yearsDesc = [...stats.years].reverse();
  const activeYearData = orgYearsData?.[selectedYear];
  const filteredProjects = (activeYearData?.projects || []).filter((p) => {
    if (!projectSearch.trim()) return true;
    const q = projectSearch.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.short_description.toLowerCase().includes(q) ||
      (p.student_name && p.student_name.toLowerCase().includes(q))
    );
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-in relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-800 bg-[#0d141d] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-800 bg-[#0d141d]/95 px-6 py-4 backdrop-blur">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className="w-12 h-12 rounded-xl shrink-0 flex items-center justify-center overflow-hidden border border-slate-700 p-1.5"
              style={{ backgroundColor: org.image_background_color || '#ffffff' }}
            >
              {org.image_url ? (
                <img src={org.image_url} alt={org.name} className="w-full h-full object-contain" />
              ) : (
                <span className="text-sm font-bold text-slate-900">
                  {org.name.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-white truncate">{org.name}</h2>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-400">
                <span className="rounded bg-[#111923] border border-slate-800 px-2 py-0.5 text-slate-200">
                  {org.category}
                </span>
                <span>
                  <strong className="text-[#5ee8b6]">{stats.consecutiveRecentYears} consecutive yrs</strong> ({stats.yearsCount} total)
                </span>
                <span>•</span>
                <span>{stats.totalProjects} projects</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-sm leading-relaxed text-slate-300">{org.description}</p>

          <div className="flex flex-wrap gap-2">
            {org.url && (
              <a
                href={org.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111923] hover:border-slate-600 px-3.5 py-2 text-xs font-medium text-slate-100"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#5ee8b6]" />
                Website
              </a>
            )}
            {org.ideas_url && (
              <a
                href={org.ideas_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#5ee8b6] hover:bg-[#75f0c4] px-3.5 py-2 text-xs font-bold text-[#071512]"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                GSoC Ideas Page
              </a>
            )}
            {org.guide_url && (
              <a
                href={org.guide_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#245949] bg-[#102721] hover:bg-[#15352d] px-3.5 py-2 text-xs font-medium text-[#6ee7b7]"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Contributor Guide
              </a>
            )}
            {org.irc_channel && (
              <a
                href={org.irc_channel}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111923] px-3.5 py-2 text-xs font-medium text-slate-200"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Chat
              </a>
            )}
            {org.mailing_list && (
              <a
                href={org.mailing_list}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111923] px-3.5 py-2 text-xs font-medium text-slate-200"
              >
                <Mail className="w-3.5 h-3.5" />
                Mailing List
              </a>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0b1017] p-4">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2.5">
              Technologies ({org.technologies.length})
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {org.technologies.map((tech) => {
                const matched = userSkillSet.has(tech);
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => !matched && onAddSkill(tech)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      matched
                        ? 'border border-[#2b6b57] bg-[#112d25] text-[#6ee7b7]'
                        : 'border border-slate-800 bg-[#111923] text-slate-300 hover:border-[#5ee8b6]/50 hover:text-[#5ee8b6] cursor-pointer'
                    }`}
                  >
                    {matched ? `✓ ${tech}` : `+ ${tech}`}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0b1017] p-4">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
              Accepted Projects by Year
            </h4>
            <div className="grid grid-cols-11 gap-2 items-end h-24">
              {allYears.map((y) => {
                const count = stats.projectsByYear[y];
                const participated = count !== undefined;
                const maxP = Math.max(...Object.values(stats.projectsByYear), 1);
                const pct = participated ? Math.max(16, Math.round((count / maxP) * 100)) : 8;
                const isSelected = selectedYear === y;

                return (
                  <button
                    key={y}
                    type="button"
                    disabled={!participated}
                    onClick={() => participated && setSelectedYear(y)}
                    className={`flex flex-col items-center justify-end h-full gap-1 ${
                      participated ? 'cursor-pointer' : 'opacity-35 cursor-default'
                    }`}
                  >
                    <span className="text-[10px] font-mono text-slate-300">
                      {participated ? count : '—'}
                    </span>
                    <div
                      style={{ height: `${pct}%` }}
                      className={`w-full rounded-t transition-all animate-bar-grow ${
                        !participated
                          ? 'bg-slate-800'
                          : isSelected
                          ? 'bg-[#5ee8b6]'
                          : 'bg-[#266956] hover:bg-[#3aa385]'
                      }`}
                    />
                    <span
                      className={`text-[10px] font-mono ${
                        isSelected ? 'text-[#5ee8b6] font-bold' : 'text-slate-500'
                      }`}
                    >
                      {y.slice(2)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {yearsDesc.map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setSelectedYear(y)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-mono font-semibold transition-colors cursor-pointer ${
                      selectedYear === y
                        ? 'bg-[#5ee8b6] text-[#071512]'
                        : 'bg-[#111923] border border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {y} ({stats.projectsByYear[y]})
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  placeholder={`Search ${selectedYear} projects...`}
                  className="rounded-lg border border-slate-800 bg-[#0b1017] pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#5ee8b6]/60"
                />
              </div>
            </div>

            {loadingProjects ? (
              <div className="rounded-xl border border-slate-800 bg-[#0b1017] p-8 text-center text-sm text-slate-400">
                Loading historical projects...
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredProjects.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-[#0b1017] p-6 text-center text-xs text-slate-400">
                    No projects match your filter for {selectedYear}.
                  </div>
                ) : (
                  filteredProjects.map((proj, idx) => (
                    <div
                      key={`${proj.title}-${idx}`}
                      className="rounded-xl border border-slate-800 bg-[#0b1017] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h5 className="text-sm font-semibold text-white">{proj.title}</h5>
                        <div className="flex items-center gap-2 shrink-0">
                          {proj.code_url && (
                            <a
                              href={proj.code_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded bg-[#102721] border border-[#245949] px-2 py-0.5 text-[11px] text-[#5ee8b6]"
                            >
                              <Code2 className="w-3 h-3" />
                              Code
                            </a>
                          )}
                          {proj.project_url && (
                            <a
                              href={proj.project_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded bg-[#111923] border border-slate-700 px-2 py-0.5 text-[11px] text-slate-200"
                            >
                              <ExternalLink className="w-3 h-3" />
                              GSoC
                            </a>
                          )}
                        </div>
                      </div>

                      {proj.short_description && (
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                          {proj.short_description}
                        </p>
                      )}

                      {proj.student_name && (
                        <div className="mt-2 inline-flex items-center gap-1 text-[11px] text-slate-500">
                          <User className="w-3 h-3 text-[#5ee8b6]" />
                          {proj.student_name}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
