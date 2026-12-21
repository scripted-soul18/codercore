import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'public', 'data');

const SOURCE_URL = 'https://api.gsocorganizations.dev/organizations.json';

function slugify(name, used) {
  let base = name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!base) base = 'org';
  let slug = base;
  let counter = 2;
  while (used.has(slug)) {
    slug = `${base}-${counter++}`;
  }
  used.add(slug);
  return slug;
}

// High-signal tech keywords to detect from project titles/topics if missing from technologies[]
const KEYWORD_PATTERNS = [
  ['python', /\bpython\b/i],
  ['typescript', /\btypescript\b/i],
  ['javascript', /\bjavascript\b/i],
  ['react', /\breact(?:\.?js)?\b/i],
  ['next.js', /\bnext\.?js\b/i],
  ['vue', /\bvue(?:\.?js)?\b/i],
  ['angular', /\bangular\b/i],
  ['node.js', /\bnode(?:\.?js)?\b/i],
  ['rust', /\brust\b/i],
  ['go', /\bgolang\b/i],
  ['c++', /\bc\+\+\b/i],
  ['java', /\bjava\b/i],
  ['kotlin', /\bkotlin\b/i],
  ['swift', /\bswift\b/i],
  ['flutter', /\bflutter\b/i],
  ['dart', /\bdart\b/i],
  ['docker', /\bdocker\b/i],
  ['kubernetes', /\bkubernetes|k8s\b/i],
  ['postgresql', /\bpostgres(?:ql)?\b/i],
  ['graphql', /\bgraphql\b/i],
  ['pytorch', /\bpytorch\b/i],
  ['tensorflow', /\btensorflow\b/i],
  ['llvm', /\bllvm\b/i],
  ['webassembly', /\bwebassembly|wasm\b/i],
  ['machine learning', /\bmachine learning\b/i],
  ['deep learning', /\bdeep learning\b/i],
  ['llm', /\b(?:llm|large language model|rag|mcp)\b/i],
];

async function loadRawData() {
  const localFlagIndex = process.argv.indexOf('--input');
  if (localFlagIndex !== -1 && process.argv[localFlagIndex + 1]) {
    const inputPath = path.resolve(process.argv[localFlagIndex + 1]);
    console.log(`Reading local GSoC dataset from ${inputPath}...`);
    return JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  }

  console.log(`Fetching live GSoC dataset from ${SOURCE_URL}...`);
  const res = await fetch(SOURCE_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${SOURCE_URL}: HTTP ${res.status}`);
  }
  return await res.json();
}

async function main() {
  const rawOrgs = await loadRawData();
  if (!Array.isArray(rawOrgs)) {
    throw new Error('Expected an array of organizations from source.');
  }

  // Determine global year bounds
  const allYearsSet = new Set();
  for (const org of rawOrgs) {
    for (const y of Object.keys(org.years || {})) {
      allYearsSet.add(y);
    }
  }
  const allYears = [...allYearsSet].sort();
  const maxYear = Number(allYears[allYears.length - 1]);
  const minYear = Number(allYears[0]);
  const recentThreshold = maxYear - 2; // last 3 editions (e.g. 2024, 2025, 2026)

  const usedSlugs = new Set();
  const techCounts = new Map();
  const categoryCounts = new Map();
  const topicCounts = new Map();

  const orgsIndex = [];
  const orgsProjects = {};
  let globalTotalProjects = 0;

  for (const raw of rawOrgs) {
    const id = slugify(raw.name || 'organization', usedSlugs);
    const technologies = [...new Set((raw.technologies || []).map((t) => String(t).trim().toLowerCase()).filter(Boolean))];
    const topics = [...new Set((raw.topics || []).map((t) => String(t).trim().toLowerCase()).filter(Boolean))];
    const category = raw.category ? String(raw.category).trim() : 'Other';

    categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1);
    for (const tech of technologies) {
      techCounts.set(tech, (techCounts.get(tech) || 0) + 1);
    }
    for (const topic of topics) {
      topicCounts.set(topic, (topicCounts.get(topic) || 0) + 1);
    }

    const yearsObj = raw.years || {};
    const orgYears = Object.keys(yearsObj).sort();
    const projectsByYear = {};
    let totalProjects = 0;
    let recentProjects = 0;
    const textCorpusParts = [raw.description || '', ...topics];
    const cleanYearsData = {};

    for (const y of orgYears) {
      const yData = yearsObj[y] || {};
      const list = Array.isArray(yData.projects) ? yData.projects : [];
      const num = typeof yData.num_projects === 'number' ? yData.num_projects : list.length;
      projectsByYear[y] = num;
      totalProjects += num;
      if (Number(y) >= recentThreshold) {
        recentProjects += num;
      }

      cleanYearsData[y] = {
        projects_url: yData.projects_url || null,
        num_projects: num,
        projects: list.map((p) => {
          if (Number(y) >= recentThreshold - 1) {
            textCorpusParts.push(p.title || '', p.short_description || '');
          }
          return {
            title: p.title || 'Untitled Project',
            short_description: p.short_description || p.description || '',
            student_name: p.student_name || null,
            code_url: p.code_url || null,
            project_url: p.project_url || null,
          };
        }),
      };
    }

    globalTotalProjects += totalProjects;

    const latestYear = orgYears.length ? Number(orgYears[orgYears.length - 1]) : 0;
    const firstYear = orgYears.length ? Number(orgYears[0]) : 0;
    const yearsCount = orgYears.length;
    const avgProjectsPerYear = yearsCount > 0 ? Number((totalProjects / yearsCount).toFixed(1)) : 0;
    const latestYearProjects = latestYear ? projectsByYear[String(latestYear)] || 0 : 0;

    // Consecutive years streak up to maxYear (or from latestYear)
    let consecutiveRecentYears = 0;
    if (latestYear === maxYear) {
      for (let y = maxYear; y >= minYear; y--) {
        if (projectsByYear[String(y)] !== undefined) {
          consecutiveRecentYears++;
        } else {
          break;
        }
      }
    }

    // Detect secondary inferred technologies from recent project text & topics
    const corpus = textCorpusParts.join(' ');
    const techSet = new Set(technologies);
    const inferredTechs = [];
    for (const [techName, pattern] of KEYWORD_PATTERNS) {
      if (!techSet.has(techName) && pattern.test(corpus)) {
        inferredTechs.push(techName);
      }
    }

    orgsIndex.push({
      id,
      name: raw.name,
      url: raw.url || null,
      image_url: raw.image_url || null,
      image_background_color: raw.image_background_color || '#ffffff',
      description: raw.description || '',
      category,
      topics,
      technologies,
      inferredTechs,
      ideas_url: raw.ideas_url || null,
      guide_url: raw.guide_url || null,
      irc_channel: raw.irc_channel || null,
      contact_email: raw.contact_email || null,
      mailing_list: raw.mailing_list || null,
      blog_url: raw.blog_url || null,
      twitter_url: raw.twitter_url || null,
      stats: {
        years: orgYears,
        yearsCount,
        firstYear,
        latestYear,
        totalProjects,
        avgProjectsPerYear,
        recentProjects,
        latestYearProjects,
        activeInLatestEdition: latestYear === maxYear,
        consecutiveRecentYears,
        projectsByYear,
      },
    });

    orgsProjects[id] = cleanYearsData;
  }

  // Sort default index by yearsCount desc, totalProjects desc
  orgsIndex.sort(
    (a, b) =>
      b.stats.yearsCount - a.stats.yearsCount ||
      b.stats.totalProjects - a.stats.totalProjects ||
      a.name.localeCompare(b.name)
  );

  const technologiesList = [...techCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const categoriesList = [...categoryCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const topicsList = [...topicCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 80);

  const meta = {
    generatedAt: new Date().toISOString(),
    sourceUrl: SOURCE_URL,
    minYear,
    maxYear,
    allYears,
    totalOrgs: orgsIndex.length,
    totalProjects: globalTotalProjects,
    categories: categoriesList,
    technologies: technologiesList,
    topTopics: topicsList,
  };

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'orgs-index.json'), JSON.stringify(orgsIndex));
  fs.writeFileSync(path.join(outDir, 'orgs-projects.json'), JSON.stringify(orgsProjects));
  fs.writeFileSync(path.join(outDir, 'meta.json'), JSON.stringify(meta, null, 2));

  const indexSizeKb = (fs.statSync(path.join(outDir, 'orgs-index.json')).size / 1024).toFixed(1);
  const projSizeKb = (fs.statSync(path.join(outDir, 'orgs-projects.json')).size / 1024).toFixed(1);
  console.log(
    `Generated data for ${orgsIndex.length} orgs (${globalTotalProjects} projects, ${allYears[0]}-${maxYear}).\n` +
      `  orgs-index.json: ${indexSizeKb} KB\n` +
      `  orgs-projects.json: ${projSizeKb} KB\n` +
      `  unique technologies: ${technologiesList.length}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
