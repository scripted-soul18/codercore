import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Code2, Plus, Search, X } from 'lucide-react';
import type { MatchMode, NamedCount } from '../types/gsoc';
import { SKILL_ALIASES, normalizeSkill, parseSkillInput } from '../utils/matcher';

interface SkillInputBarProps {
  skills: string[];
  searchText: string;
  allTechnologies: NamedCount[];
  minConsecutiveYears: number;
  matchMode: MatchMode;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onSearchTextChange: (text: string) => void;
  onChangeConsecutiveYears: (years: number) => void;
  onToggleMatchMode: () => void;
  onAddSkills: (newSkills: string[]) => void;
  onRemoveSkill: (skill: string) => void;
  onClearSkills: () => void;
}

export const SkillInputBar: React.FC<SkillInputBarProps> = ({
  skills,
  searchText,
  allTechnologies,
  minConsecutiveYears,
  matchMode,
  inputRef: externalRef,
  onSearchTextChange,
  onChangeConsecutiveYears,
  onToggleMatchMode,
  onAddSkills,
  onRemoveSkill,
  onClearSkills,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);
  const internalRef = useRef<HTMLInputElement>(null);
  const inputRef = externalRef ?? internalRef;

  const selectedSet = useMemo(() => new Set(skills), [skills]);

  // Press "/" anywhere outside inputs to focus search bar (matching Figma "/" hint)
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [inputRef]);

  const suggestions = useMemo(() => {
    const raw = searchText.trim().toLowerCase();
    const normalized = normalizeSkill(raw);

    if (!raw) {
      return allTechnologies.filter((t) => !selectedSet.has(t.name)).slice(0, 8);
    }

    const exactMatches: NamedCount[] = [];
    const prefixMatches: NamedCount[] = [];
    const substringMatches: NamedCount[] = [];

    for (const tech of allTechnologies) {
      if (selectedSet.has(tech.name)) continue;
      if (tech.name === raw || tech.name === normalized) {
        exactMatches.push(tech);
      } else if (tech.name.startsWith(raw) || tech.name.startsWith(normalized)) {
        prefixMatches.push(tech);
      } else if (tech.name.includes(raw) || tech.name.includes(normalized)) {
        substringMatches.push(tech);
      }
    }

    return [...exactMatches, ...prefixMatches, ...substringMatches].slice(0, 9);
  }, [searchText, allTechnologies, selectedSet]);

  const commitInput = (value: string) => {
    const parsed = parseSkillInput(value);
    if (parsed.length > 0) {
      onAddSkills(parsed);
      onSearchTextChange('');
      setHighlightIdx(0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (searchText.includes(',')) {
        commitInput(searchText);
      } else if (isOpen && suggestions.length > 0 && searchText.trim()) {
        const chosen = suggestions[highlightIdx] || suggestions[0];
        if (chosen && (chosen.name.startsWith(normalizeSkill(searchText)) || highlightIdx > 0)) {
          onAddSkills([chosen.name]);
          onSearchTextChange('');
          setHighlightIdx(0);
          return;
        }
        commitInput(searchText);
      } else if (searchText.trim()) {
        commitInput(searchText);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsOpen(true);
      setHighlightIdx((prev) => Math.min(prev + 1, Math.max(suggestions.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Backspace' && !searchText && skills.length > 0) {
      onRemoveSkill(skills[skills.length - 1]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (/[,;\n]/.test(pasted)) {
      e.preventDefault();
      commitInput(pasted);
    }
  };

  const aliasTarget = searchText.trim() ? SKILL_ALIASES[searchText.trim().toLowerCase()] : undefined;
  const topTechOptions = useMemo(() => allTechnologies.slice(0, 25), [allTechnologies]);

  return (
    <div className="space-y-3">
      {/* Figma-style unified search + dropdown row */}
      <div className="flex flex-col md:flex-row items-stretch gap-3">
        {/* Search / Skill Input */}
        <div className="relative flex-1">
          <div className="flex items-center rounded-xl border border-slate-800 bg-[#111923] px-3.5 py-2.5 focus-within:border-[#5ee8b6]/60 focus-within:ring-1 focus-within:ring-[#5ee8b6]/25 transition-all">
            <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2.5" />
            <input
              ref={inputRef}
              id="tech-stack-input"
              type="text"
              value={searchText}
              onFocus={() => setIsOpen(true)}
              onBlur={() => setTimeout(() => setIsOpen(false), 160)}
              onChange={(e) => {
                onSearchTextChange(e.target.value);
                setIsOpen(true);
                setHighlightIdx(0);
              }}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              placeholder="Search organizations or type skills (e.g. python, react, c++) and press Enter..."
              className="flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
            {searchText.trim() ? (
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  commitInput(searchText);
                }}
                className="ml-2 inline-flex items-center gap-1 rounded-md bg-[#5ee8b6] hover:bg-[#73f0c3] text-[#071512] font-semibold text-xs px-2.5 py-1 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add skill
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center justify-center rounded-md border border-slate-700/90 bg-[#0b1017] px-2 py-0.5 text-[11px] font-mono text-slate-400">
                /
              </kbd>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {isOpen && suggestions.length > 0 && (
            <div className="animate-pop-in absolute z-30 mt-2 w-full rounded-xl border border-slate-800 bg-[#111923] shadow-2xl shadow-black/70 overflow-hidden">
              {aliasTarget && (
                <div className="px-4 py-2 text-xs bg-[#102620] border-b border-slate-800 text-[#5ee8b6]">
                  Shortcut: <span className="font-mono">{searchText.trim()}</span> →{' '}
                  <strong>{aliasTarget}</strong>
                </div>
              )}
              <ul className="max-h-60 overflow-y-auto divide-y divide-slate-800/70">
                {suggestions.map((item, idx) => (
                  <li key={item.name}>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onAddSkills([item.name]);
                        onSearchTextChange('');
                        setHighlightIdx(0);
                      }}
                      className={`w-full px-4 py-2.5 flex items-center justify-between text-left text-sm transition-colors cursor-pointer ${
                        idx === highlightIdx
                          ? 'bg-[#152824] text-[#5ee8b6]'
                          : 'text-slate-200 hover:bg-slate-800/60'
                      }`}
                    >
                      <span className="font-medium flex items-center gap-2">
                        <Plus className="w-3.5 h-3.5 text-[#5ee8b6]" />
                        {item.name}
                      </span>
                      <span className="text-xs font-mono text-slate-400">{item.count} orgs</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Filter Dropdowns matching Figma bar */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          {/* Quick Tech Picker */}
          <div className="relative flex-1 sm:flex-initial">
            <Code2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  onAddSkills([e.target.value]);
                }
              }}
              aria-label="Add technology skill"
              className="w-full sm:w-44 rounded-xl border border-slate-800 bg-[#111923] pl-9 pr-3 py-2.5 text-sm font-medium text-slate-100 focus:outline-none focus:border-[#5ee8b6]/60 cursor-pointer"
            >
              <option value="">Add technology</option>
              {topTechOptions
                .filter((t) => !selectedSet.has(t.name))
                .map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name} ({t.count})
                  </option>
                ))}
            </select>
          </div>

          {/* Consecutive Years Selector */}
          <div className="relative flex-1 sm:flex-initial">
            <Calendar className="w-4 h-4 text-[#5ee8b6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={minConsecutiveYears}
              onChange={(e) => onChangeConsecutiveYears(Number(e.target.value))}
              aria-label="Consecutive participation years"
              className="w-full sm:w-52 rounded-xl border border-slate-800 bg-[#111923] pl-9 pr-3 py-2.5 text-sm font-medium text-slate-100 focus:outline-none focus:border-[#5ee8b6]/60 cursor-pointer"
            >
              <option value={3}>3+ consecutive yrs</option>
              <option value={5}>5+ consecutive yrs</option>
              <option value={11}>All 11 yrs (2016–2026)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Selected Skills Row */}
      {skills.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-mono uppercase tracking-wider text-slate-500 mr-1">
            Active stack:
          </span>
          {skills.map((skill) => (
            <span
              key={skill}
              className="animate-pop-in inline-flex items-center gap-1.5 rounded-lg border border-[#25594a] bg-[#102721] px-2.5 py-1 text-xs font-semibold text-[#6ee7b7]"
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => onRemoveSkill(skill)}
                aria-label={`Remove ${skill}`}
                className="rounded hover:bg-[#5ee8b6]/20 p-0.5 text-[#5ee8b6] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {skills.length > 1 && (
            <button
              type="button"
              onClick={onToggleMatchMode}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                matchMode === 'all'
                  ? 'border-[#5ee8b6]/50 bg-[#132c25] text-[#5ee8b6]'
                  : 'border-slate-800 bg-[#111923] text-slate-300 hover:border-slate-700'
              }`}
            >
              {matchMode === 'all' ? 'Match: All skills' : 'Match: Any skill'}
            </button>
          )}

          <button
            type="button"
            onClick={onClearSkills}
            className="text-xs text-slate-400 hover:text-slate-200 underline-offset-2 hover:underline ml-1 cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
};
