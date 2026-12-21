import React from 'react';
import { Check, Code2 } from 'lucide-react';
import type { MatchedOrg } from '../types/gsoc';

interface HeroFlowDiagramProps {
  userSkills: string[];
  topMatchedOrgs: MatchedOrg[];
  onPickSkill: (skill: string) => void;
  onSelectOrg: (item: MatchedOrg) => void;
}

const DEFAULT_STACK = [
  { name: 'python', label: 'Python', badge: 'Py', badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-400/30' },
  { name: 'c++', label: 'C++', badge: 'C', badgeClass: 'bg-violet-500/20 text-violet-300 border-violet-400/30' },
  { name: 'javascript', label: 'JavaScript', badge: 'JS', badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/30' },
];

function formatSkillBadge(skill: string) {
  const found = DEFAULT_STACK.find((d) => d.name === skill);
  if (found) return found;
  const clean = skill.trim();
  const short = clean.slice(0, 2).toUpperCase();
  const label = clean.charAt(0).toUpperCase() + clean.slice(1);
  return {
    name: skill,
    label,
    badge: short,
    badgeClass: 'bg-[#5ee8b6]/15 text-[#5ee8b6] border-[#5ee8b6]/30',
  };
}

export const HeroFlowDiagram: React.FC<HeroFlowDiagramProps> = ({
  userSkills,
  topMatchedOrgs,
  onPickSkill,
  onSelectOrg,
}) => {
  const leftNodes =
    userSkills.length > 0
      ? userSkills.slice(0, 3).map(formatSkillBadge)
      : DEFAULT_STACK;

  const rightNodes = topMatchedOrgs.slice(0, 3);

  return (
    <div className="relative flex items-center justify-center py-4 select-none">
      {/* Radial dotted mint aura behind center hub */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        aria-hidden="true"
      >
        <div
          className="h-72 w-72 rounded-full bg-dot-mint opacity-85"
          style={{
            WebkitMaskImage: 'radial-gradient(circle, black 25%, transparent 72%)',
            maskImage: 'radial-gradient(circle, black 25%, transparent 72%)',
          }}
        />
        <div className="absolute h-48 w-48 rounded-full bg-[#5ee8b6]/10 blur-3xl" />
      </div>

      {/* Main 3-column diagram */}
      <div className="relative w-full max-w-[540px] grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3">
        {/* Left column: YOUR STACK */}
        <div className="flex flex-col gap-5 z-10">
          <div className="text-[11px] font-mono font-medium uppercase tracking-[0.18em] text-slate-400 mb-0.5 pl-1">
            Your Stack
          </div>
          {leftNodes.map((item) => {
            const isActive = userSkills.includes(item.name);
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => onPickSkill(item.name)}
                title={isActive ? `${item.label} selected` : `Filter by ${item.label}`}
                className={`group relative flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'border-[#5ee8b6]/60 bg-[#122026] shadow-[0_0_20px_rgba(94,232,182,0.12)]'
                    : 'border-slate-800 bg-[#111923]/95 hover:border-[#5ee8b6]/45 hover:bg-[#141f2c]'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[10px] font-mono font-bold ${item.badgeClass}`}
                >
                  {item.badge}
                </span>
                <span className="text-xs sm:text-sm font-medium text-slate-100 truncate">
                  {item.label}
                </span>
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#5ee8b6]/70 group-hover:bg-[#5ee8b6] shrink-0" />
              </button>
            );
          })}
        </div>

        {/* Center SVG Connectors + </> Hub */}
        <div className="relative flex items-center justify-center w-24 sm:w-32 h-56">
          <svg
            viewBox="0 0 140 220"
            className="absolute inset-0 w-full h-full pointer-events-none"
            fill="none"
          >
            {/* Base static connector paths */}
            <path d="M 0 46 H 26 Q 36 46 36 56 V 100 Q 36 110 46 110 H 50" stroke="#23473f" strokeWidth="1.5" />
            <path d="M 0 110 H 50" stroke="#23473f" strokeWidth="1.5" />
            <path d="M 0 174 H 26 Q 36 174 36 164 V 120 Q 36 110 46 110 H 50" stroke="#23473f" strokeWidth="1.5" />

            <path d="M 90 110 H 94 Q 104 110 104 100 V 56 Q 104 46 114 46 H 140" stroke="#23473f" strokeWidth="1.5" />
            <path d="M 90 110 H 140" stroke="#23473f" strokeWidth="1.5" />
            <path d="M 90 110 H 94 Q 104 110 104 120 V 164 Q 104 174 114 174 H 140" stroke="#23473f" strokeWidth="1.5" />

            {/* Animated flowing pulse strokes */}
            <path d="M 0 46 H 26 Q 36 46 36 56 V 100 Q 36 110 46 110 H 50" stroke="#5ee8b6" strokeOpacity="0.6" strokeWidth="1.5" className="animate-flow-line" />
            <path d="M 0 110 H 50" stroke="#5ee8b6" strokeOpacity="0.6" strokeWidth="1.5" className="animate-flow-line" />
            <path d="M 0 174 H 26 Q 36 174 36 164 V 120 Q 36 110 46 110 H 50" stroke="#5ee8b6" strokeOpacity="0.6" strokeWidth="1.5" className="animate-flow-line" />

            <path d="M 90 110 H 94 Q 104 110 104 100 V 56 Q 104 46 114 46 H 140" stroke="#5ee8b6" strokeOpacity="0.6" strokeWidth="1.5" className="animate-flow-line" />
            <path d="M 90 110 H 140" stroke="#5ee8b6" strokeOpacity="0.6" strokeWidth="1.5" className="animate-flow-line" />
            <path d="M 90 110 H 94 Q 104 110 104 120 V 164 Q 104 174 114 174 H 140" stroke="#5ee8b6" strokeOpacity="0.6" strokeWidth="1.5" className="animate-flow-line" />
          </svg>

          {/* Center </> Hub */}
          <div className="animate-hub-pulse relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#5ee8b6]/55 bg-[#0e201d] text-[#5ee8b6]">
            <Code2 className="w-6 h-6" />
          </div>
        </div>

        {/* Right column: GSoC ORGS */}
        <div className="flex flex-col gap-5 z-10">
          <div className="text-[11px] font-mono font-medium uppercase tracking-[0.18em] text-slate-400 mb-0.5 pl-1">
            GSoC Orgs
          </div>
          {rightNodes.map((item) => (
            <button
              key={item.org.id}
              type="button"
              onClick={() => onSelectOrg(item)}
              title={`${item.org.name} — ${item.org.stats.consecutiveRecentYears} consecutive yrs`}
              className="group flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#111923]/95 hover:border-[#5ee8b6]/50 hover:bg-[#141f2c] px-3 py-2.5 text-left transition-all duration-200 cursor-pointer"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#5ee8b6]/70 group-hover:bg-[#5ee8b6] shrink-0" />
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#245949] bg-[#102922] text-[#5ee8b6]">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
              <span className="text-xs sm:text-sm font-medium text-slate-100 truncate">
                {item.org.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
