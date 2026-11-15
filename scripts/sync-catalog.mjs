import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';

// Only public metadata is stored. Lesson bodies stay with their authors.
const cache = resolve('tmp/catalog-source');
await fs.mkdir(cache, { recursive: true });
const refresh = process.argv.includes('--refresh');
const clean = (s = '') =>
  s
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
async function cached(name, url, json = true) {
  const path = resolve(cache, name);
  if (!refresh) {
    try {
      const value = await fs.readFile(path, 'utf8');
      return json ? JSON.parse(value) : value;
    } catch {}
  }
  let error;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      const text = await response.text();
      const result = json ? JSON.parse(text) : text;
      await fs.writeFile(path, text);
      return result;
    } catch (e) {
      error = e;
    }
  }
  throw error;
}
const [pe, ps, me, ms, ue, us, fcc] = await Promise.all([
  cached(
    'paths-en.json',
    'https://learn.microsoft.com/api/catalog/?type=learningPaths&locale=en-us',
  ),
  cached(
    'paths-es.json',
    'https://learn.microsoft.com/api/catalog/?type=learningPaths&locale=es-es',
  ),
  cached('modules-en.json', 'https://learn.microsoft.com/api/catalog/?type=modules&locale=en-us'),
  cached('modules-es.json', 'https://learn.microsoft.com/api/catalog/?type=modules&locale=es-es'),
  cached('units-en.json', 'https://learn.microsoft.com/api/catalog/?type=units&locale=en-us'),
  cached('units-es.json', 'https://learn.microsoft.com/api/catalog/?type=units&locale=es-es'),
  cached(
    'fcc-blocks.json',
    'https://curriculum-db.freecodecamp.org/graphql?query=' +
      encodeURIComponent(
        '{blocks{name dashedName helpCategory blockLabel isUpcomingChange superblocks{name dashedName} challengeOrder{id title}}}',
      ),
  ),
]);
const paths = pe.learningPaths;
const pathES = new Map(ps.learningPaths.map((x) => [x.uid, x]));
const modules = new Map(me.modules.map((x) => [x.uid, x]));
const moduleES = new Map(ms.modules.map((x) => [x.uid, x]));
const units = new Map(ue.units.map((x) => [x.uid, x]));
const unitES = new Map(us.units.map((x) => [x.uid, x]));
const { COURSES: original } = await import('../src/app/data/courses.ts');
const courses = structuredClone(original);
const used = new Set();
const coverNames = {
  Frontend: 'frontend',
  Backend: 'backend',
  Lenguajes: 'languages',
  DevOps: 'devops',
  Datos: 'data',
  'Inteligencia artificial': 'ai',
  Cloud: 'cloud',
  Seguridad: 'security',
};
const count = (area) => courses.filter((c) => c.category === area).length;
const categories = Object.keys(coverNames);
const report = {
  generatedAt: new Date().toISOString(),
  sources: ['https://learn.microsoft.com/training/', 'https://www.freecodecamp.org/learn/'],
  rejected: [],
  courses: [],
};
const baseCourse = (id, title, category, provider, url) => ({
  id,
  slug: id,
  title,
  titleEn: title,
  category,
  thumbnail: '',
  cover: coverNames[category],
  description: `Ruta de ${provider}: ${title}. Sigue el temario y aplica cada concepto en la plataforma original.`,
  descriptionEn: `A ${provider} learning path: ${title}. Follow the curriculum and apply each concept on the original platform.`,
  level: 'Principiante',
  levelEn: 'Beginner',
  totalDuration: 0,
  modules: [],
  instructor: provider,
  rating: 0,
  students: 0,
  provider,
  sourceUrl: url,
  contentLanguage: 'en',
});

// freeCodeCamp publishes ordered challenge IDs and titles through its own curriculum API.
const blocks = fcc.data.blocks.filter((x) => !x.isUpcomingChange && x.challengeOrder.length >= 20);
function addFCC(name, area) {
  const block = blocks.find((x) => x.dashedName === name);
  if (!block || used.has(name)) return;
  const parent = block.superblocks[0].dashedName;
  const parentUrl =
    {
      'responsive-web-design-22': '2022/responsive-web-design',
      'javascript-algorithms-and-data-structures-22':
        '2022/javascript-algorithms-and-data-structures',
    }[parent] || parent;
  const url = `https://www.freecodecamp.org/learn/${parentUrl}/${name}/`;
  const c = baseCourse('fcc-' + name, block.name, area, 'freeCodeCamp', url);
  c.modules = [
    {
      id: 'practice',
      title: 'Práctica guiada · ' + block.name,
      titleEn: 'Guided practice · ' + block.name,
      lessons: block.challengeOrder.map((x) => ({
        id: x.id,
        title: x.title,
        titleEn: x.title,
        youtubeId: '',
        duration: 0,
        url: url + slug(x.title.replace(/['’]/g, '')),
        kind: 'practice',
      })),
    },
  ];
  courses.push(c);
  used.add(name);
}
const front = [
  'basic-html-and-html5',
  'basic-css',
  'applied-visual-design',
  'applied-accessibility',
  'css-grid',
  'bootstrap',
  'react',
  'learn-html-by-building-a-cat-photo-app',
  'learn-basic-css-by-building-a-cafe-menu',
  'learn-css-colors-by-building-a-set-of-colored-markers',
  'learn-html-forms-by-building-a-registration-form',
  'learn-css-flexbox-by-building-a-photo-gallery',
  'learn-typography-by-building-a-nutrition-label',
  'learn-more-about-css-pseudo-selectors-by-building-a-balance-sheet',
  'learn-responsive-web-design-by-building-a-piano',
  'learn-css-variables-by-building-a-city-skyline',
  'learn-css-animation-by-building-a-ferris-wheel',
  'learn-css-transforms-by-building-a-penguin',
];
for (const name of front) if (count('Frontend') < 20) addFCC(name, 'Frontend');
for (const name of [
  'basic-javascript',
  'es6',
  'regular-expressions',
  'basic-data-structures',
  'object-oriented-programming',
  'functional-programming',
  'intermediate-algorithm-scripting',
  ...blocks
    .filter(
      (b) =>
        b.helpCategory === 'Python' &&
        b.superblocks[0].dashedName === 'scientific-computing-with-python',
    )
    .map((b) => b.dashedName),
])
  if (count('Lenguajes') < 20) addFCC(name, 'Lenguajes');
for (const name of ['quality-assurance-and-testing-with-chai', 'advanced-node-and-express'])
  addFCC(name, 'Backend');

async function moduleLessons(id) {
  const module = modules.get(id);
  if (!module) return null;
  const url = module.url.split('?')[0].replace(/\/?$/, '/');
  const name = 'toc-' + createHash('sha1').update(url).digest('hex') + '.html';
  const html = await cached(name, url, false);
  const links = new Map();
  for (const match of html.matchAll(
    /<li\b[^>]*data-(?:unit-)?uid="([^"]+)"[^>]*>([\s\S]*?)<\/li>/g,
  )) {
    const link = match[2].match(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    if (link) {
      const actual = new URL(link[1], url);
      if (
        actual.hostname === 'learn.microsoft.com' &&
        actual.pathname.includes('/training/modules/')
      )
        links.set(match[1], actual.href.split('?')[0]);
    }
  }
  return {
    id,
    title: clean(moduleES.get(id)?.title || module.title),
    titleEn: clean(module.title),
    lessons: module.units
      .filter((uid) => links.has(uid))
      .map((uid) => {
        const u = units.get(uid);
        return {
          id: uid,
          title: clean(unitES.get(uid)?.title || u?.title || uid),
          titleEn: clean(u?.title || uid),
          duration: (u?.duration_in_minutes || 0) * 60,
          youtubeId: '',
          url: links.get(uid),
          kind: 'reading',
        };
      }),
  };
}
const memo = new Map();
const getModule = (id) => {
  if (!memo.has(id)) memo.set(id, moduleLessons(id));
  return memo.get(id);
};
const filters = {
  Backend:
    /asp\.net|aspnet|api|microservices|java apps|java on|dataverse|application development|microsoft graph|app service/i,
  DevOps:
    /devops|github|source control|container|kubernetes|pipeline|bicep|terraform|platform engineering/i,
  Datos:
    /sql|database|data engineer|data analy|fabric|cosmos|postgres|spark|warehouse|data science/i,
  'Inteligencia artificial':
    /machine learning|AI models|AI concepts|AI solutions|AI apps|AI agents|AI capabilities|generative AI|language model|computer vision|natural language/i,
  Cloud: /azure|cloud/i,
  Seguridad: /security|secure|protect|defender|sentinel|identity|cyber|entra/i,
};
// Prioritize technical learning paths and avoid educator/accreditation marketing curricula.
const exclude =
  /prepare.to.teach|in the classroom|accreditation|educator|for trainers|for business|budgeting|special education|copilot\+ pc|windows 11 pro/i;
for (const area of [
  'Backend',
  'DevOps',
  'Datos',
  'Inteligencia artificial',
  'Seguridad',
  'Cloud',
]) {
  const candidates = paths.filter(
    (p) =>
      !used.has(p.uid) &&
      !exclude.test(p.title) &&
      filters[area].test(p.title) &&
      p.modules.reduce((n, id) => n + (modules.get(id)?.units.length || 0), 0) >= 22,
  );
  for (let offset = 0; count(area) < 20 && offset < candidates.length; offset += 4) {
    const results = await Promise.all(
      candidates.slice(offset, offset + 4).map(async (p) => {
        try {
          return { p, modules: (await Promise.all(p.modules.map(getModule))).filter(Boolean) };
        } catch (e) {
          report.rejected.push({ uid: p.uid, reason: String(e) });
          return null;
        }
      }),
    );
    for (const result of results) {
      if (!result || count(area) >= 20) continue;
      const { p, modules: sections } = result;
      if (sections.reduce((n, m) => n + m.lessons.length, 0) < 20) {
        report.rejected.push({ uid: p.uid, reason: 'Fewer than 20 accessible lessons' });
        continue;
      }
      const es = pathES.get(p.uid);
      const c = baseCourse(
        'ms-' + slug(p.uid),
        clean(es?.title || p.title),
        area,
        'Microsoft Learn',
        p.url.split('?')[0],
      );
      c.titleEn = clean(p.title);
      c.modules = sections;
      c.contentLanguage = es ? 'es/en' : 'en';
      const advanced = p.levels.includes('advanced'),
        intermediate = p.levels.includes('intermediate');
      c.level = advanced ? 'Avanzado' : intermediate ? 'Intermedio' : 'Principiante';
      c.levelEn = advanced ? 'Advanced' : intermediate ? 'Intermediate' : 'Beginner';
      c.totalDuration = sections.flatMap((m) => m.lessons).reduce((n, l) => n + l.duration, 0);
      courses.push(c);
      used.add(p.uid);
    }
    console.log(`${area}: ${count(area)}/20`);
  }
}

// Add a more varied backend selection using coherent groups of official modules.
// These are explicitly attributed as curated EduSphere routes, not publisher certifications.
const curatedBackend = [
  [
    'serverless-functions',
    'Backends serverless con Azure Functions',
    'Serverless backends with Azure Functions',
    /Azure Functions/i,
    /IoT|Power Platform|Business Central/i,
  ],
  [
    'api-management',
    'Diseño y seguridad de APIs',
    'API design and security',
    /API Management|OpenAPI|REST API/i,
    /Business Central/i,
  ],
  [
    'app-service',
    'Despliegue de aplicaciones web',
    'Deploying web applications',
    /App Service/i,
    /security controls/i,
  ],
  [
    'event-backends',
    'Backends orientados a eventos',
    'Event-driven backends',
    /Service Bus|Event Grid|event-driven|event messaging/i,
    /Power|Dynamics|IoT/i,
  ],
];
for (const [id, title, titleEn, include, exclude] of curatedBackend) {
  const selected = [...modules.values()]
    .filter((m) => include.test(m.title) && !exclude.test(m.title))
    .slice(0, 6);
  const sections = (await Promise.all(selected.map((m) => getModule(m.uid)))).filter(Boolean);
  if (sections.flatMap((m) => m.lessons).length < 20)
    throw new Error(`Not enough official lessons for ${id}`);
  const replacement = courses.findIndex(
    (c) => c.category === 'Backend' && /Dataverse|Business Central/i.test(c.titleEn),
  );
  const course = baseCourse(
    'curated-' + id,
    title,
    'Backend',
    'Microsoft Learn',
    selected[0].url.split('?')[0],
  );
  course.titleEn = titleEn;
  course.modules = sections;
  course.contentLanguage = 'es/en';
  course.level = 'Intermedio';
  course.levelEn = 'Intermediate';
  course.description = `Selección de EduSphere: ${title.toLowerCase()}. Tutoriales oficiales de Microsoft Learn organizados para avanzar paso a paso.`;
  course.descriptionEn = `Curated by EduSphere: ${titleEn.toLowerCase()}. Official Microsoft Learn tutorials organized into a step-by-step path.`;
  course.totalDuration = sections.flatMap((m) => m.lessons).reduce((n, l) => n + l.duration, 0);
  if (replacement < 0) throw new Error('Missing backend replacement');
  courses[replacement] = course;
}

// Retain original video lesson IDs. Add real documentation links from each publisher's navigation.
const official = {
  angular: [
    'https://angular.dev/guide/components',
    'https://angular.dev/guide/templates',
    'https://angular.dev/guide/directives',
    'https://angular.dev/guide/signals',
    'https://angular.dev/guide/di',
    'https://angular.dev/guide/routing',
    'https://angular.dev/guide/forms',
    'https://angular.dev/guide/http',
    'https://angular.dev/guide/testing',
  ],
  tailwind: [],
  typescript: [],
  rxjs: [],
  nodejs: [],
  docker: [],
};
for (const id of ['tailwind', 'typescript', 'nodejs', 'docker']) {
  const sourcePages = {
    tailwind: 'https://tailwindcss.com/docs',
    typescript: 'https://www.typescriptlang.org/docs/handbook/intro.html',
    nodejs: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs',
    docker: 'https://docs.docker.com/get-started/',
  };
  let html = await cached(id + '-official.txt', sourcePages[id], false);
  const roots = {
    tailwind: 'https://tailwindcss.com',
    typescript: 'https://www.typescriptlang.org',
    nodejs: 'https://nodejs.org',
    docker: 'https://docs.docker.com',
  };
  const prefixes = {
    tailwind: '/docs/',
    typescript: '/docs/handbook/',
    nodejs: '/learn/',
    docker: '/get-started/',
  };
  for (const match of html.matchAll(/href=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)) {
    try {
      const u = new URL(match[1] || match[2] || match[3], roots[id]);
      if (u.origin === roots[id] && u.pathname.startsWith(prefixes[id]) && !u.hash)
        official[id].push(u.href);
    } catch {}
  }
  official[id] = [...new Set(official[id])].filter(
    (u) =>
      !/\/assets\/|upgrade|sponsor|contribut|license|changelog|release|typescript-from|typescript-in|intro.html/.test(
        u,
      ),
  );
}
const nav = await cached('rxjs-navigation.json', 'https://rxjs.dev/generated/navigation.json');
const navTitles = new Map();
function collect(value) {
  if (!value || typeof value !== 'object') return;
  if (typeof value.url === 'string' && /^(guide\/|deprecations\/)/.test(value.url)) {
    official.rxjs.push('https://rxjs.dev/' + value.url);
    navTitles.set('https://rxjs.dev/' + value.url, value.title);
  }
  for (const child of Object.values(value)) {
    if (Array.isArray(child)) child.forEach(collect);
    else if (typeof child === 'object') collect(child);
  }
}
collect(nav);
// Angular's own tutorial directory provides ordered exercises.
const angular = await cached(
  'angular-tutorial-steps.json',
  'https://api.github.com/repos/angular/angular/contents/adev/src/content/tutorials/learn-angular/steps',
);
official.angular = angular
  .filter((x) => x.type === 'dir' && /^\d+-/.test(x.name))
  .sort((a, b) => parseInt(a.name) - parseInt(b.name))
  .map((x) => 'https://angular.dev/tutorials/learn-angular/' + x.name);
for (const c of courses.filter((c) => original.some((o) => o.id === c.id))) {
  const existing = c.modules.flatMap((m) => m.lessons).length;
  const urls = [...new Set(official[c.id])];
  const lessons = [];
  for (const url of urls) {
    if (lessons.length >= Math.max(20 - existing, 16)) break;
    try {
      const html = await cached(
        'doc-' + createHash('sha1').update(url).digest('hex') + '.html',
        url,
        false,
      );
      let title = clean(
        navTitles.get(url) ||
          html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ||
          url.split('/').filter(Boolean).at(-1).replaceAll('-', ' '),
      ).replace(/\s*[|·] (Angular|Tailwind CSS|TypeScript|Node.js|Docker).*$/i, '');
      if (/404|not found/i.test(title)) continue;
      lessons.push({
        id: 'doc-' + createHash('sha1').update(url).digest('hex').slice(0, 12),
        title,
        titleEn: title,
        youtubeId: '',
        duration: 0,
        url,
        kind: 'reading',
      });
    } catch (e) {
      report.rejected.push({ url, reason: String(e) });
    }
  }
  c.modules.push({
    id: 'official-guides',
    title: 'Profundiza · Guías oficiales',
    titleEn: 'Go deeper · Official guides',
    lessons,
  });
  c.provider = c.instructor;
  c.contentLanguage = 'es/en';
  c.sourceUrl = official[c.id][0];
  c.cover = c.id;
}
for (const area of categories)
  if (count(area) !== 20) throw new Error(`${area}: expected 20 courses, got ${count(area)}`);
for (const c of courses) {
  const lessons = c.modules.flatMap((m) => m.lessons);
  if (lessons.length < 20 || new Set(lessons.map((l) => l.id)).size !== lessons.length)
    throw new Error(`${c.id}: invalid lesson count/IDs (${lessons.length})`);
  report.courses.push({
    id: c.id,
    category: c.category,
    source: c.sourceUrl,
    lessons: lessons.length,
  });
}
await fs.mkdir('public/catalog', { recursive: true });
await fs.writeFile(
  'public/catalog/catalog.json',
  JSON.stringify({ version: 1, generatedAt: report.generatedAt, courses }),
);
await fs.writeFile('public/catalog/sources.json', JSON.stringify(report, null, 2));
console.log(
  JSON.stringify({
    courses: courses.length,
    lessons: courses.flatMap((c) => c.modules.flatMap((m) => m.lessons)).length,
    categories: Object.fromEntries(categories.map((c) => [c, count(c)])),
  }),
);
