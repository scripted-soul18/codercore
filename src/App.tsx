import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Calendar, Layers, Loader2 } from 'lucide-react';
import type {
  GsocMeta,
  GsocOrg,
  MatchMode,
  MatchedOrg,
  OrgsProjectsMap,
} from './types/gsoc';
import { matchAndRankOrganizations, normalizeSkill, parseSkillInput } from './utils/matcher';
import { HeroFlowDiagram } from './components/HeroFlowDiagram';
import { SkillInputBar } from './components/SkillInputBar';
import { OrgCard } from './components/OrgCard';
import { OrgDetailModal } from './components/OrgDetailModal';
import { AnimatedNumber } from './components/AnimatedNumber';

const PAGE_SIZE = 18;

function getInitialSkillsFromUrl(): string[] {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('skills');
    if (!raw) return [];
    return [...new Set(parseSkillInput(raw))];
  } catch {
    return [];
  }
}

export function App() {
  const [orgs, setOrgs] = useState<GsocOrg[]>([]);
  const [meta, setMeta] = useState<GsocMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [skills, setSkills] = useState<string[]>(getInitialSkillsFromUrl);
  const [searchText, setSearchText] = useState<string>('');
  const [matchMode, setMatchMode] = useState<MatchMode>('any');
  const [minConsecutiveYears, setMinConsecutiveYears] = useState<number>(3);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const [selectedOrg, setSelectedOrg] = useState<MatchedOrg | null>(null);
  const projectsCacheRef = useRef<OrgsProjectsMap | null>(null);
  const projectsPromiseRef = useRef<Promise<OrgsProjectsMap> | null>(null);

  const directoryRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/data/orgs-index.json').then((r) => {
        if (!r.ok) throw new Error(`Failed to load organizations (${r.status})`);
        return r.json() as Promise<GsocOrg[]>;
      }),
      fetch('/data/meta.json').then((r) => {
        if (!r.ok) throw new Error(`Failed to load metadata (${r.status})`);
        return r.json() as Promise<GsocMeta>;
      }),
    ])
      .then(([orgsData, metaData]) => {
        if (cancelled) return;
        setOrgs(orgsData);
        setMeta(metaData);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load GSoC dataset');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (skills.length > 0) {
        url.searchParams.set('skills', skills.join(','));
      } else {
        url.searchParams.delete('skills');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history errors
    }
  }, [skills]);

  const loadProjects = useCallback((): Promise<OrgsProjectsMap> => {
    if (projectsCacheRef.current) {
      return Promise.resolve(projectsCacheRef.current);
    }
    if (!projectsPromiseRef.current) {
      projectsPromiseRef.current = fetch('/data/orgs-projects.json')
        .then((r) => {
          if (!r.ok) throw new Error('Failed to load historical projects');
          return r.json() as Promise<OrgsProjectsMap>;
        })
        .then((data) => {
          projectsCacheRef.current = data;
          return data;
        });
    }
    return projectsPromiseRef.current;
  }, []);

  const handleAddSkills = useCallback((incoming: string[]) => {
    setSkills((prev) => {
      const set = new Set(prev);
      for (const s of incoming) {
        const norm = normalizeSkill(s);
        if (norm) set.add(norm);
      }
      return [...set];
    });
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleRemoveSkill = useCallback((skill: string) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleClearSkills = useCallback(() => {
    setSkills([]);
    setSearchText('');
    setVisibleCount(PAGE_SIZE);
  }, []);

  const scrollToDirectory = () => {
    directoryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => searchInputRef.current?.focus(), 350);
  };

  const matchedResults = useMemo(() => {
    if (!meta) return [];
    return matchAndRankOrganizations(orgs, {
      skills,
      matchMode,
      sortMode: 'recommended',
      category: 'all',
      recency: 'latest',
      minYears: 1,
      minConsecutiveYears,
      searchQuery: searchText,
      maxDatasetYear: meta.maxYear,
      totalYearsSpan: meta.allYears.length,
    });
  }, [orgs, meta, skills, matchMode, minConsecutiveYears, searchText]);

  const visibleResults = useMemo(
    () => matchedResults.slice(0, visibleCount),
    [matchedResults, visibleCount]
  );

  // For the Hero diagram: show top 3 matched consistent orgs (or top 3 overall consistent orgs when empty)
  const diagramOrgs = useMemo(() => {
    if (matchedResults.length > 0) return matchedResults.slice(0, 3);
    if (!meta) return [];
    return matchAndRankOrganizations(orgs, {
      skills: [],
      matchMode: 'any',
      sortMode: 'recommended',
      category: 'all',
      recency: 'latest',
      minYears: 1,
      minConsecutiveYears: 5,
      searchQuery: '',
      maxDatasetYear: meta.maxYear,
      totalYearsSpan: meta.allYears.length,
    }).slice(0, 3);
  }, [matchedResults, orgs, meta]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#0b1017] text-slate-300">
        <Loader2 className="w-8 h-8 animate-spin text-[#5ee8b6]" />
        <p className="text-sm">Loading GSoC organizations...</p>
      </div>
    );
  }

  if (error || !meta) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b1017] p-6">
        <div className="max-w-md rounded-2xl border border-rose-500/30 bg-rose-950/20 p-6 text-center">
          <h1 className="text-lg font-bold text-rose-200">Unable to load dataset</h1>
          <p className="mt-2 text-sm text-rose-300/80">{error || 'Unknown error'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1017] text-slate-100">
      {/* Hero Section (Figma top block) */}
      <section className="border-b border-slate-800/80 bg-[#0a0f16]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] items-center gap-10 lg:gap-8">
            {/* Left Copy */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#1f4d3f] bg-[#102620] px-3.5 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-[#5ee8b6]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5ee8b6]" />
                Google Summer of Code
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-white leading-[1.06]">
                Find your open
                <br />
                source <span className="text-[#5ee8b6]">match.</span>
              </h1>

              <p className="max-w-md text-base text-slate-400 leading-relaxed">
                Explore GSoC organizations by the languages you know, the tools you love, and their
                consecutive past participation.
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <button
                  type="button"
                  onClick={scrollToDirectory}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#5ee8b6] hover:bg-[#76f0c5] px-5 py-3 text-sm font-bold text-[#071512] transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  Explore organizations
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href="https://summerofcode.withgoogle.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  About GSoC
                  <ArrowUpRight className="w-4 h-4 text-slate-400" />
                </a>
              </div>
            </div>

            {/* Right Interactive Diagram */}
            <HeroFlowDiagram
              userSkills={skills}
              topMatchedOrgs={diagramOrgs}
              onPickSkill={(skill) => {
                handleAddSkills([skill]);
                scrollToDirectory();
              }}
              onSelectOrg={setSelectedOrg}
            />
          </div>
        </div>
      </section>

      {/* Organization Directory Section (Figma bottom block) */}
      <section ref={directoryRef} id="directory" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.16em] text-[#5ee8b6]">
              <Layers className="w-3.5 h-3.5" />
              Organization Directory
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Explore organizations
            </h2>
            <p className="text-sm text-slate-400">
              Find consistent consecutive GSoC projects that fit your skills and interests.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#111923] px-3.5 py-2 text-xs font-mono text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-[#5ee8b6]" />
            <span>
              Editions: {meta.minYear}–{meta.maxYear}
            </span>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <SkillInputBar
          skills={skills}
          searchText={searchText}
          allTechnologies={meta.technologies}
          minConsecutiveYears={minConsecutiveYears}
          matchMode={matchMode}
          inputRef={searchInputRef}
          onSearchTextChange={(t) => {
            setSearchText(t);
            setVisibleCount(PAGE_SIZE);
          }}
          onChangeConsecutiveYears={(y) => {
            setMinConsecutiveYears(y);
            setVisibleCount(PAGE_SIZE);
          }}
          onToggleMatchMode={() => setMatchMode((m) => (m === 'any' ? 'all' : 'any'))}
          onAddSkills={handleAddSkills}
          onRemoveSkill={handleRemoveSkill}
          onClearSkills={handleClearSkills}
        />

        {/* Results Status */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            Showing{' '}
            <strong className="text-white font-semibold">
              <AnimatedNumber value={matchedResults.length} />
            </strong>{' '}
            consistent {matchedResults.length === 1 ? 'organization' : 'organizations'} ({minConsecutiveYears}+ consecutive years up to {meta.maxYear})
          </span>
          {skills.length === 0 && (
            <span className="text-slate-500">
              Tip: Type a skill above (e.g. <code className="text-[#5ee8b6]">react</code>) and press Enter
            </span>
          )}
        </div>

        {/* Organizations Grid */}
        {matchedResults.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-[#111923] p-10 text-center space-y-3">
            <h3 className="text-base font-bold text-white">
              No consecutive organizations matched those filters
            </h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Try switching to <strong className="text-[#5ee8b6]">3+ consecutive yrs</strong> or{' '}
              <strong className="text-[#5ee8b6]">Match: Any skill</strong>.
            </p>
            <div className="flex justify-center gap-2 pt-1">
              {matchMode === 'all' && (
                <button
                  type="button"
                  onClick={() => setMatchMode('any')}
                  className="rounded-lg bg-[#5ee8b6] text-[#071512] font-bold text-xs px-4 py-2 cursor-pointer"
                >
                  Match Any Skill
                </button>
              )}
              <button
                type="button"
                onClick={handleClearSkills}
                className="rounded-lg border border-slate-700 bg-[#0b1017] text-slate-200 text-xs font-semibold px-4 py-2 cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleResults.map((item, idx) => (
                <OrgCard
                  key={item.org.id}
                  item={item}
                  rank={idx + 1}
                  allYears={meta.allYears}
                  hasUserSkills={skills.length > 0}
                  totalUserSkills={skills.length}
                  onSelectOrg={setSelectedOrg}
                  onAddSkill={(s) => handleAddSkills([s])}
                />
              ))}
            </div>

            {visibleCount < matchedResults.length && (
              <div className="flex justify-center pt-4">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="rounded-lg border border-[#245949] bg-[#102721] hover:bg-[#15352d] px-5 py-2.5 text-sm font-semibold text-[#5ee8b6] transition-colors cursor-pointer"
                >
                  Load {Math.min(PAGE_SIZE, matchedResults.length - visibleCount)} More (
                  {matchedResults.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <OrgDetailModal
        item={selectedOrg}
        allYears={meta.allYears}
        projectsCache={projectsCacheRef.current}
        onLoadProjects={loadProjects}
        onClose={() => setSelectedOrg(null)}
        onAddSkill={(s) => handleAddSkills([s])}
        userSkills={skills}
      />
    </div>
  );
}

export default App;
