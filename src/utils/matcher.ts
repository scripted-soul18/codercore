import type { GsocOrg, MatchMode, MatchedOrg, RecencyFilter, SortMode } from '../types/gsoc';

export const SKILL_ALIASES: Record<string, string> = {
  js: 'javascript',
  ecmascript: 'javascript',
  es6: 'javascript',
  ts: 'typescript',
  py: 'python',
  python3: 'python',
  cpp: 'c++',
  cplusplus: 'c++',
  cxx: 'c++',
  csharp: 'c#',
  dotnet: '.net',
  golang: 'go',
  reactjs: 'react',
  'react.js': 'react',
  nextjs: 'next.js',
  vuejs: 'vue',
  'vue.js': 'vue',
  angularjs: 'angular',
  node: 'node.js',
  nodejs: 'node.js',
  expressjs: 'express',
  postgres: 'postgresql',
  psql: 'postgresql',
  mongo: 'mongodb',
  k8s: 'kubernetes',
  ml: 'machine learning',
  dl: 'deep learning',
  cv: 'computer vision',
  nlp: 'natural language processing',
  tf: 'tensorflow',
  sklearn: 'scikit-learn',
  wasm: 'webassembly',
  gl: 'opengl',
  ror: 'ruby on rails',
  rails: 'ruby on rails',
  tailwind: 'tailwindcss',
  'tailwind css': 'tailwindcss',
  html5: 'html',
  css3: 'css',
  bash: 'shell',
  sh: 'shell',
  zsh: 'shell',
  androidsdk: 'android',
  ios: 'swift',
  qt5: 'qt',
  qt6: 'qt',
};

export interface SkillPreset {
  id: string;
  label: string;
  description: string;
  skills: string[];
}

export const SKILL_PRESETS: SkillPreset[] = [
  {
    id: 'fullstack',
    label: 'Full-Stack Web',
    description: 'TypeScript, React, Node.js, PostgreSQL',
    skills: ['typescript', 'react', 'node.js', 'postgresql'],
  },
  {
    id: 'aiml',
    label: 'AI & Machine Learning',
    description: 'Python, PyTorch, Machine Learning, Deep Learning',
    skills: ['python', 'pytorch', 'machine learning', 'deep learning'],
  },
  {
    id: 'systems',
    label: 'Systems & Compilers',
    description: 'C++, Rust, C, Linux, LLVM',
    skills: ['c++', 'rust', 'c', 'linux'],
  },
  {
    id: 'cloud',
    label: 'Cloud & DevOps',
    description: 'Go, Docker, Kubernetes, Linux',
    skills: ['go', 'docker', 'kubernetes', 'linux'],
  },
  {
    id: 'mobile',
    label: 'Mobile Apps',
    description: 'Kotlin, Android, Flutter, Swift',
    skills: ['kotlin', 'android', 'flutter', 'swift'],
  },
  {
    id: 'datascience',
    label: 'Science & Data',
    description: 'Python, NumPy, Jupyter, R',
    skills: ['python', 'numpy', 'jupyter', 'r'],
  },
];

export function normalizeSkill(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  return SKILL_ALIASES[cleaned] ?? cleaned;
}

export function parseSkillInput(rawInput: string): string[] {
  return rawInput
    .split(/[,;\n]+/)
    .map(normalizeSkill)
    .filter(Boolean);
}

/**
 * Computes normalized historical track record score (0..100) based on
 * participation count, total accepted projects, recent 3-year activity, and active streak.
 */
export function computeHistoryScore(org: GsocOrg, maxYearsInDataset: number): number {
  const { yearsCount, totalProjects, recentProjects, activeInLatestEdition, consecutiveRecentYears } =
    org.stats;

  // Longevity (0..40)
  const longevity = Math.min(yearsCount / Math.max(maxYearsInDataset, 1), 1) * 40;

  // Volume using log scaling so mega-orgs (e.g. PSF/CERN) don't completely crush solid mid-size orgs (0..25)
  const volume = Math.min(Math.log10(totalProjects + 1) / Math.log10(220), 1) * 25;

  // Recent 3-year activity (0..20)
  const recent = Math.min(Math.log10(recentProjects + 1) / Math.log10(50), 1) * 20;

  // Latest edition participation + streak bonus (0..15)
  const recencyBonus = activeInLatestEdition ? 10 + Math.min(consecutiveRecentYears, 5) : 0;

  return Math.round(Math.min(100, longevity + volume + recent + recencyBonus));
}

function matchSingleSkill(
  skill: string,
  orgTechs: Set<string>,
  orgInferred: Set<string>,
  orgTopics: Set<string>,
  orgDescLower: string
): 'exact' | 'inferred' | 'topic' | null {
  if (orgTechs.has(skill)) return 'exact';

  // Partial tech tag check for multi-word / variant tags (e.g. "react" matching "react native" only as secondary if exact missing)
  for (const t of orgTechs) {
    if (t === skill) return 'exact';
    if (skill.length >= 3 && (t.includes(skill) || (t.length >= 3 && skill.includes(t)))) {
      return 'inferred';
    }
  }

  if (orgInferred.has(skill)) return 'inferred';
  if (orgTopics.has(skill)) return 'topic';

  // Safe word-boundary description check for longer terms
  if (skill.length >= 4 && orgDescLower.includes(skill)) {
    return 'topic';
  }
  return null;
}

export interface FilterOptions {
  skills: string[];
  matchMode: MatchMode;
  sortMode: SortMode;
  category: string;
  recency: RecencyFilter;
  minYears: number;
  minConsecutiveYears?: number;
  searchQuery: string;
  maxDatasetYear: number;
  totalYearsSpan: number;
}

export function matchAndRankOrganizations(
  orgs: GsocOrg[],
  opts: FilterOptions
): MatchedOrg[] {
  const {
    skills,
    matchMode,
    sortMode,
    category,
    recency,
    minYears,
    minConsecutiveYears = 0,
    searchQuery,
    maxDatasetYear,
    totalYearsSpan,
  } = opts;

  const query = searchQuery.trim().toLowerCase();
  const hasSkills = skills.length > 0;
  const results: MatchedOrg[] = [];

  for (const org of orgs) {
    if (category !== 'all' && org.category !== category) continue;
    if (org.stats.yearsCount < minYears) continue;
    if (org.stats.consecutiveRecentYears < minConsecutiveYears) continue;

    if (recency === 'latest' && org.stats.latestYear !== maxDatasetYear) continue;
    if (recency === 'recent3' && org.stats.latestYear < maxDatasetYear - 2) continue;

    if (query) {
      const hay = `${org.name} ${org.description} ${org.category} ${org.topics.join(' ')} ${org.technologies.join(' ')}`.toLowerCase();
      if (!hay.includes(query)) continue;
    }

    const historyScore = computeHistoryScore(org, totalYearsSpan);

    if (!hasSkills) {
      results.push({
        org,
        matchedSkills: [],
        inferredMatches: [],
        topicMatches: [],
        matchRatio: 1,
        skillScore: 0,
        historyScore,
        compositeScore: historyScore,
      });
      continue;
    }

    const techSet = new Set(org.technologies);
    const inferredSet = new Set(org.inferredTechs || []);
    const topicSet = new Set(org.topics || []);
    const descLower = org.description.toLowerCase();

    const matchedSkills: string[] = [];
    const inferredMatches: string[] = [];
    const topicMatches: string[] = [];

    let weightedHits = 0;

    for (const skill of skills) {
      const kind = matchSingleSkill(skill, techSet, inferredSet, topicSet, descLower);
      if (kind === 'exact') {
        matchedSkills.push(skill);
        weightedHits += 1.0;
      } else if (kind === 'inferred') {
        inferredMatches.push(skill);
        weightedHits += 0.72;
      } else if (kind === 'topic') {
        topicMatches.push(skill);
        weightedHits += 0.55;
      }
    }

    const totalMatchedCount =
      matchedSkills.length + inferredMatches.length + topicMatches.length;

    if (totalMatchedCount === 0) continue;
    if (matchMode === 'all' && totalMatchedCount < skills.length) continue;

    const matchRatio = totalMatchedCount / skills.length;
    const skillScore = Math.round(Math.min(100, (weightedHits / skills.length) * 100));

    // Composite blends skill relevance (60%) with proven GSoC historical track record (40%)
    const compositeScore = Math.round(skillScore * 0.6 + historyScore * 0.4);

    results.push({
      org,
      matchedSkills,
      inferredMatches,
      topicMatches,
      matchRatio,
      skillScore,
      historyScore,
      compositeScore,
    });
  }

  results.sort((a, b) => {
    switch (sortMode) {
      case 'years':
        return (
          b.org.stats.yearsCount - a.org.stats.yearsCount ||
          b.org.stats.totalProjects - a.org.stats.totalProjects ||
          b.skillScore - a.skillScore
        );
      case 'projects':
        return (
          b.org.stats.totalProjects - a.org.stats.totalProjects ||
          b.org.stats.yearsCount - a.org.stats.yearsCount ||
          b.skillScore - a.skillScore
        );
      case 'recent':
        return (
          b.org.stats.recentProjects - a.org.stats.recentProjects ||
          b.org.stats.consecutiveRecentYears - a.org.stats.consecutiveRecentYears ||
          b.skillScore - a.skillScore
        );
      case 'avg_slots':
        return (
          b.org.stats.avgProjectsPerYear - a.org.stats.avgProjectsPerYear ||
          b.org.stats.yearsCount - a.org.stats.yearsCount ||
          b.skillScore - a.skillScore
        );
      case 'skill_coverage':
        return (
          b.skillScore - a.skillScore ||
          b.matchedSkills.length - a.matchedSkills.length ||
          b.historyScore - a.historyScore
        );
      case 'recommended':
      default:
        return (
          b.compositeScore - a.compositeScore ||
          b.org.stats.consecutiveRecentYears - a.org.stats.consecutiveRecentYears ||
          b.skillScore - a.skillScore ||
          b.org.stats.yearsCount - a.org.stats.yearsCount ||
          b.org.stats.totalProjects - a.org.stats.totalProjects
        );
    }
  });

  return results;
}
