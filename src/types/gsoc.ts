export interface OrgStats {
  years: string[];
  yearsCount: number;
  firstYear: number;
  latestYear: number;
  totalProjects: number;
  avgProjectsPerYear: number;
  recentProjects: number;
  latestYearProjects: number;
  activeInLatestEdition: boolean;
  consecutiveRecentYears: number;
  projectsByYear: Record<string, number>;
}

export interface GsocOrg {
  id: string;
  name: string;
  url: string | null;
  image_url: string | null;
  image_background_color: string;
  description: string;
  category: string;
  topics: string[];
  technologies: string[];
  inferredTechs: string[];
  ideas_url: string | null;
  guide_url: string | null;
  irc_channel: string | null;
  contact_email: string | null;
  mailing_list: string | null;
  blog_url: string | null;
  twitter_url: string | null;
  stats: OrgStats;
}

export interface GsocProject {
  title: string;
  short_description: string;
  student_name: string | null;
  code_url: string | null;
  project_url: string | null;
}

export interface OrgYearProjects {
  projects_url: string | null;
  num_projects: number;
  projects: GsocProject[];
}

export type OrgsProjectsMap = Record<string, Record<string, OrgYearProjects>>;

export interface NamedCount {
  name: string;
  count: number;
}

export interface GsocMeta {
  generatedAt: string;
  sourceUrl: string;
  minYear: number;
  maxYear: number;
  allYears: string[];
  totalOrgs: number;
  totalProjects: number;
  categories: NamedCount[];
  technologies: NamedCount[];
  topTopics: NamedCount[];
}

export type MatchMode = 'any' | 'all';

export type SortMode =
  | 'recommended'
  | 'years'
  | 'projects'
  | 'recent'
  | 'avg_slots'
  | 'skill_coverage';

export type RecencyFilter = 'all' | 'latest' | 'recent3';

export interface MatchedOrg {
  org: GsocOrg;
  matchedSkills: string[];
  inferredMatches: string[];
  topicMatches: string[];
  matchRatio: number; // 0..1
  skillScore: number; // 0..100
  historyScore: number; // 0..100
  compositeScore: number; // 0..100
}
