#!/usr/bin/env node
// Generates the static site in site/ from the built collection, the catalog, the
// docs and the brand kit: one HTML file per route, so every page works without a
// script and under any sub-path. No network, no model.
// `node tools/site.ts` writes site/, which is not committed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { groupOf } from './lib/groups.ts';
import { ID, walk } from './lib/project.ts';
import type { Issue } from './lib/project.ts';
import type { Drift } from './lib/sync.ts';
import { normalize, readText, targetFile } from './lib/text.ts';
import { parseTokens } from './site/contrast.ts';
import { deriveGuide } from './site/derive.ts';
import { renderGuide } from './site/guide.ts';
import type { Target, Targets } from './site/guide.ts';
import { markdownSource } from './site/highlight.ts';
import { crumbs, MOTTO, pager, placesOf, REPO, shell, SITE_NAME, SUMMARY, withSide } from './site/layout.ts';
import type { Page, Side, SideItem, Url } from './site/layout.ts';
import { esc, plain, renderMarkdown, stripFrontmatter } from './site/markdown.ts';
import type { Rendered, Resolve } from './site/markdown.ts';
import { articleData, crumbData, describer, faqData, fitTitle, llms, manifest, metaTags, projectData, robots, sitemap, skillText, useText } from './site/meta.ts';
import type { Thing } from './site/meta.ts';
import { docsIndex, entrySets, home, notFound, referencePage, refRoute, skillPage, skillRoute, skillsIndex, slugOf } from './site/pages.ts';
import type { Group, HomeCopy, Install, Reference, Skill } from './site/pages.ts';
import { searchIndex } from './site/search.ts';

export { REPO };

const BRAND = 'docs/brand';
/** Proves to Google Search Console who owns the site. Verification lapses if the file goes. It is not a page. */
export const OWNERSHIP = 'googlec83694e4ea9ea054.html';
const MODULE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'site');
/** 404.html is served at any depth, so it alone needs to know where the site lives. */
const DEFAULT_404_BASE = `/${REPO.split('/').pop()}/`;

/** The pages of docs/ the site publishes. Everything else in the repository is read on GitHub. */
const GUIDE = 'docs/guide';
/** The written guides of skills. A skill without one gets a guide from its own files. */
const GUIDES = 'shared/site/skills';
const PRIVATE = /^(\.git\/|\.btb|node_modules\/|dist\/|\.env|START-HERE|\.claude\/)/;

export type Outputs = Map<string, string | Buffer>;
export type Options = { /** Absolute URL path the site is served under. Default: relative links. */ base?: string };

type Index = { skills: { name: string; description: string; status: string; files: { path: string; tokens: number }[] }[]; version: string };
type Doc = { rel: string; route: string; page?: Rendered };

const isFile = (root: string, rel: string) => fs.statSync(path.join(root, ...rel.split('/')), { throwIfNoEntry: false })?.isFile() ?? false;
/** The path of a file the site takes in. A link could lead to a private file, so it is refused, and so is a folder on the way that is one. */
function real(root: string, rel: string): string {
  const issues: Issue[] = [];
  walk(root, rel, issues);
  if (issues.length) throw new Error(issues.map((i) => `${i.file}: ${i.message}`).join('\n'));
  return path.join(root, ...rel.split('/'));
}
const read = (root: string, rel: string) => normalize(readText(real(root, rel)));

/** Pages a visitor looks for get their own short address. */
const PLACED: Record<string, string> = {
  'docs/guide/install.md': 'install/',
  'docs/guide/how-skills-load.md': 'how/',
};

const docRoute = (rel: string) =>
  PLACED[rel] ??
  rel
    .slice('docs/'.length)
    .replace(/(^|\/)README\.md$/, '$1')
    .replace(/\.md$/, '/')
    .toLowerCase();

/** What the catalog says of a skill. `phrase`, `use` and `question` are for people. The scope stands in for the first two, and a skill can do without a question. */
type Entry = { scope: string; boundary: string; phrase?: string; use?: string; question?: string; stack?: boolean; group?: string };

/** The name of a skill in words: the title of its entry, or else its id. */
const labelOf = (id: string, entry: string) => plain(/^# (.+)$/m.exec(entry)?.[1] ?? id.replaceAll('-', ' ').replace(/^./, (c) => c.toUpperCase()));

const NUMBERS = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
/** Reads a file of copy. `{skills}`, `{disciplines}` and `{stack}` in it become today's counts in words, with a capital for `{Skills}`. */
const readCopy = (root: string, file: string, counts: Record<string, number>): unknown =>
  JSON.parse(read(root, file), (_, value: unknown) => {
    if (typeof value !== 'string') return value;
    return value.replace(/\{(\w+)\}/g, (_match, key: string) => {
      const n = counts[key.toLowerCase()];
      if (n === undefined) throw new Error(`${file}: "{${key}}" is not a count. Use one of: ${Object.keys(counts).join(', ')}`);
      const word = NUMBERS[n] ?? String(n);
      return /^[A-Z]/.test(key) ? word.replace(/^./, (c) => c.toUpperCase()) : word;
    });
  });

/** The command and the line a reader copies have one home, the install guide. */
function installTexts(guide: string): Install {
  const block = (title: string, lang: string, start: string) => {
    const text = new RegExp(`^## ${title}\\n(?:(?!## )[\\s\\S])*?\`\`\`${lang}\\n([^\\n]*)\\n\`\`\``, 'm').exec(guide)?.[1];
    if (!text?.startsWith(start)) throw new Error(`docs/guide/install.md: "## ${title}" needs a ${lang} block of one line${start && ` that starts with "${start.trim()}"`}`);
    return text;
  };
  return { command: block('One command', 'sh', 'npx skills add '), line: block('Tell your agent to use them', 'text', '') };
}

/** The site publishes what the index lists, so a name in it may lead nowhere but to a file of that skill. */
function readIndex(root: string): Index {
  const index = JSON.parse(read(root, 'skills/index.json')) as Index;
  for (const { name, files } of index.skills) {
    const odd = [...(ID.test(name) ? [] : [name]), ...files.map((f) => f.path).filter((f) => f !== 'SKILL.md' && !(f === `references/${slugOf(f)}.md` && ID.test(slugOf(f))))];
    // They go into the pages as numbers.
    for (const f of files) if (!Number.isSafeInteger(f.tokens) || f.tokens < 0) odd.push(`${f.path}: ${String(f.tokens)}`);
    if (odd.length) throw new Error(`skills/index.json: "${odd[0]}" is no skill, file or size the build makes. Run \`pnpm run build\``);
  }
  return index;
}

/** Fails when two paths are one on a disk that ignores case. A folder counts as a path. */
export function checkPaths(files: Iterable<string>): void {
  const seen = new Map<string, string>();
  for (const file of files) {
    for (let end = file.indexOf('/'); ; end = file.indexOf('/', end + 1)) {
      const at = end < 0 ? file : file.slice(0, end + 1);
      const key = at.toLowerCase().replace(/\/$/, '');
      const other = seen.get(key) ?? at;
      if (other !== at) throw new Error(`${other} and ${at} cannot be told apart on a disk that ignores case. Rename the source of one`);
      seen.set(key, at);
      if (end < 0) break;
    }
  }
}

export function renderSite(root: string, options: Options = {}): Outputs {
  const index = readIndex(root);
  const catalog = JSON.parse(read(root, 'shared/catalog.json')) as Record<string, Entry>;
  const stack = index.skills.filter((s) => catalog[s.name]?.stack).length;
  const counts = { skills: index.skills.length, disciplines: index.skills.length - stack, stack };
  const groupList = readCopy(root, 'shared/site/groups.json', counts) as { id: string; title: string; for: string }[];
  const homeCopy = readCopy(root, 'shared/site/home.json', counts) as HomeCopy;
  const docGroups = readCopy(root, 'shared/site/docs.json', counts) as { id: string; title: string; for: string; pages: { to: string; title: string; for: string }[] }[];
  const pkg = JSON.parse(read(root, 'package.json')) as { version: string; license: string };
  const palette = read(root, `${BRAND}/tokens.css`);

  // Every repository path a link may point at, and the route that answers it.
  const routes = new Map<string, string>([
    ['skills', 'skills/'],
    ['skills/README.md', 'skills/'],
  ]);
  const walkIssues: Parameters<typeof walk>[2] = [];
  const docs: Doc[] = walk(root, GUIDE, walkIssues)
    .filter((f) => f.endsWith('.md'))
    .map((rel) => ({ rel, route: docRoute(rel) }));
  for (const d of docs) {
    routes.set(d.rel, d.route);
    if (d.rel.endsWith('/README.md')) routes.set(d.rel.slice(0, -'/README.md'.length), d.route);
  }
  const skillFiles = walk(root, 'skills', walkIssues);
  const guideFiles = new Set(walk(root, GUIDES, walkIssues));
  if (walkIssues.length) throw new Error(walkIssues.map((i) => `${i.file}: ${i.message}`).join('\n'));

  // What a source says of something that is no longer there is reported for every file at once.
  const problems = new Set<string>();
  const report = () => {
    if (problems.size) throw new Error([...problems].join('\n'));
  };
  for (const s of index.skills) {
    const listed = new Set(['LICENSE', ...s.files.map((f) => f.path)].map((f) => `skills/${s.name}/${f}`));
    for (const f of skillFiles) if (f.startsWith(`skills/${s.name}/`) && !listed.has(f)) problems.add(`${f}: skills/index.json does not list this file, so it is not published. Run \`pnpm run build\`, which removes it`);
  }

  const groupIn = new Map(index.skills.map(({ name }) => [name, groupOf(name, catalog[name], groupList)]));
  // Reading order: group by group, and in a group as the catalog lists them.
  const inCatalog = Object.keys(catalog).filter((n) => index.skills.some((s) => s.name === n));
  const order = groupList.flatMap((g) => inCatalog.filter((n) => groupIn.get(n) === g));
  for (const s of index.skills) {
    routes.set(`skills/${s.name}`, `skills/${s.name}/`);
    for (const f of s.files) routes.set(`skills/${s.name}/${f.path}`, f.path === 'SKILL.md' ? skillRoute(s) : refRoute(s, { slug: slugOf(f.path) }));
  }

  const urlFrom = (route: string): Url => {
    const up = options.base ?? (route === '404.html' ? DEFAULT_404_BASE : '../'.repeat(route.split('/').length - 1));
    return (target) => (target.startsWith('#') ? target : up + target || './');
  };

  const resolver =
    (from: string, url: Url): Resolve =>
    (target, kind) => {
      const lost = (why: string) => {
        problems.add(`${from}: cannot resolve the ${kind} "${target}"${why}`);
        return '';
      };
      if (kind === 'image') return lost(': the site has no images of its own to show. Take it out');
      if (target.startsWith('#')) return target;
      if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) return target === REPO || target.startsWith(`${REPO}/`) || /^https:\/\/agentskills\.io(\/|$)/.test(target) ? target : null;
      const [file, hash] = target.split('#', 2) as [string, string?];
      let rel = targetFile(file.startsWith('/') ? file.slice(1) : path.posix.join(path.posix.dirname(from), file)).replace(/\/$/, '');
      if (rel === '.') rel = 'README.md';
      const route = routes.get(rel);
      const anchor = hash ? `#${hash}` : '';
      if (route !== undefined) return url(route) + anchor;
      // A file with no page here is read on GitHub.
      if (rel.startsWith('..') || PRIVATE.test(rel) || !isFile(root, rel)) return lost(' to a site page or a file of the repository. Correct it, or take it out');
      return `${REPO}/blob/main/${rel}${anchor}`;
    };

  const markdown = (rel: string, route: string) => renderMarkdown(read(root, rel), resolver(rel, urlFrom(route)));

  for (const d of docs) d.page = markdown(d.rel, d.route);
  const target = (page: Rendered, href: string): Target => ({ href, ids: page.headings.map((h) => h.id) });

  const entries = new Map(order.map((name) => [name, stripFrontmatter(read(root, `skills/${name}/SKILL.md`))]));
  const about = (name: string) => ({ name, label: labelOf(name, entries.get(name)!), phrase: catalog[name]!.phrase ?? catalog[name]!.scope });

  /** The guide written for a skill, or else the one its own files give. */
  const guide = (name: string, refs: Reference[], tokens: number) => {
    const file = `${GUIDES}/${name}.md`;
    const url = urlFrom(`skills/${name}/`);
    if (guideFiles.has(file)) {
      const targets: Targets = {
        skill: new Map(order.map((id) => [id, { ...about(id), href: url(`skills/${id}/`) }])),
        ref: new Map(refs.map((r) => [r.slug, target(r.page, url(refRoute({ name }, r)))])),
        doc: new Map(docs.map((d) => [d.rel.slice(GUIDE.length + 1, -3), target(d.page!, url(d.route))])),
      };
      return renderGuide(read(root, file), file, name, targets);
    }
    const others = order.filter((n) => n !== name);
    const group = groupIn.get(name)!;
    return deriveGuide(
      {
        ...catalog[name]!,
        entry: entries.get(name)!,
        tokens,
        refs: refs.map((r) => ({ ...r, source: read(root, `skills/${name}/references/${r.slug}.md`) })),
        others: others.map(about),
        group: { title: group.title, beside: others.filter((n) => groupIn.get(n) === group).map(about) },
      },
      resolver(`skills/${name}/SKILL.md`, url),
    );
  };

  const skills: Skill[] = order.map((name) => {
    const s = index.skills.find((x) => x.name === name)!;
    const tokens = s.files.find((f) => f.path === 'SKILL.md')!.tokens;
    const refs: Reference[] = s.files
      .filter((f) => f.path !== 'SKILL.md')
      .map((f) => {
        const slug = slugOf(f.path);
        const page = markdown(`skills/${name}/${f.path}`, refRoute({ name }, { slug }));
        return { slug, title: page.title || slug, lead: page.lead, tokens: f.tokens, page };
      });
    const files = skillFiles.filter((f) => f.startsWith(`skills/${name}/`)).map((f) => f.slice(`skills/${name}/`.length));
    const said = catalog[name]!;
    let sections: Skill['guide'] = [];
    try {
      sections = guide(name, refs, tokens);
    } catch (e) {
      problems.add((e as Error).message);
    }
    return {
      ...about(name),
      use: said.use ?? said.scope,
      question: said.question ?? '',
      scope: said.scope,
      description: s.description,
      stack: said.stack ?? false,
      tokens,
      refs,
      files: ['SKILL.md', ...files.filter((f) => f !== 'SKILL.md')],
      entry: renderMarkdown(entries.get(name)!, resolver(`skills/${name}/SKILL.md`, urlFrom(`skills/${name}/`)), { nested: true }),
      sets: entrySets(
        entries.get(name)!,
        refs.map((r) => r.slug),
      ),
      guide: sections,
    };
  });
  for (const file of guideFiles) {
    const name = file.slice(GUIDES.length + 1).replace(/\.md$/, '');
    if (!Object.hasOwn(catalog, name) || file !== `${GUIDES}/${name}.md`) problems.add(`${file}: there is no skill "${name}" in shared/catalog.json. Rename the file to the id of its skill, or delete it`);
  }
  for (const { skill } of homeCopy.changes.questions) if (!skills.some((s) => s.name === skill && s.question)) problems.add(`shared/site/home.json: a question names "${skill}", which is no skill with a "question" in shared/catalog.json. Name another skill, or take the question out`);
  report();

  const groups: Group[] = groupList.map((g) => ({ id: g.id, title: g.title, for: g.for, skills: skills.filter((s) => groupIn.get(s.name) === g) })).filter((g) => g.skills.length);

  const install = installTexts(read(root, 'docs/guide/install.md'));
  const pages: Page[] = [];
  const add = (route: string, title: string, description: string, body: (url: Url) => string, nav?: Page['nav'], data?: Thing[]) => pages.push({ route, title, description, body: body(urlFrom(route)), nav, data });
  const named = (title: string) => `${title} | ${SITE_NAME}`;
  const describe = describer();

  add('', `${SITE_NAME}: ${MOTTO.replace(/^G/, 'g').replace(/\.$/, '')}`, SUMMARY, (url) => home(homeCopy, groups, install, url), undefined, projectData(index.version));
  add('skills/', named('Engineering skills for coding agents'), `There are ${skills.length} engineering skills for coding agents, grouped by the kind of work. You can install all of them or only one.`, (url) => skillsIndex(groups, install, url), 'skills');
  const refTitles = skills.flatMap((s) => s.refs.map((r) => r.title));
  for (const s of skills) {
    const description = describe(skillText(s), `It is part of ${SITE_NAME}, an open-source set of engineering skills.`);
    const trail: [string, string][] = [
      ['skills/', 'Skills'],
      [skillRoute(s), s.label],
    ];
    add(skillRoute(s), named(`${s.label} skill`), description, (url) => skillPage(s, groups, install, url), 'skills', [articleData(skillRoute(s), s.label, description), crumbData(trail), ...faqData(s.guide.flatMap((g) => g.faq ?? []))]);
    for (const [i, r] of s.refs.entries()) {
      const full = `${r.title} (${s.label})`;
      // Two skills can have a reference of one title, and only the name of the skill tells them apart.
      const short = refTitles.filter((t) => t === r.title).length > 1 ? [full] : [named(r.title), r.title];
      add(refRoute(s, r), fitTitle(named(full), ...short), describe(r.lead, `A reference in ${s.label}, a skill for coding agents.`), (url) => referencePage(s, i, groups, url), 'skills', [crumbData([...trail, [refRoute(s, r), r.title]])]);
    }
  }

  const toDoc = (url: Url) => resolver('shared/site/docs.json', url);
  const overview = (url: Url, current = false): Side['groups'][number] => ({ title: '', items: [{ href: url('docs/'), label: 'Docs overview', current }] });

  /** The guide pages in the order of docs.json. One it does not name goes last. */
  const listed = docGroups.flatMap((g) => g.pages.map((p) => p.to.slice(1))).flatMap((rel) => docs.filter((d) => d.rel === rel));
  const guides = [...listed, ...docs.filter((d) => !listed.includes(d))];
  const guideSide = (url: Url, at?: Doc): Side => ({
    title: 'In these docs',
    groups: [
      overview(url, !at),
      // An entry that points inside a page is on the overview only: the page lists its own sections.
      ...docGroups.map((g) => ({ title: g.title, items: g.pages.filter((p) => !p.to.includes('#')).map((p): SideItem => ({ href: toDoc(url)(p.to, 'link')!, label: p.title, current: at?.rel === p.to.slice(1) })) })),
      ...(guides.length > listed.length ? [{ title: 'More', items: guides.slice(listed.length).map((d): SideItem => ({ href: url(d.route), label: d.page!.title, current: d === at })) }] : []),
    ],
  });
  // The install guide opens with what a skill is, which is what this page has to say first.
  const docsLede = docs.find((d) => d.route === 'install/')!.page!.lead;
  add(
    'docs/',
    named('Docs'),
    'Learn how to install the skills, get your agent to open them and fix what does not work.',
    (url) =>
      docsIndex(
        guideSide(url),
        docGroups.map((g) => ({ ...g, items: g.pages.map((p) => ({ href: toDoc(url)(p.to, 'link')!, title: p.title, text: p.for })) })),
        docsLede,
        install,
      ),
    'docs',
  );

  /** What docs.json says of a guide page, for a person who chooses one. */
  const wordsFor = (d: Doc) => docGroups.flatMap((g) => g.pages).find((p) => p.to === `/${d.rel}`)?.for;
  for (const [i, d] of guides.entries()) {
    const page = d.page!;
    const near = (at: number, url: Url) => (guides[at] ? { href: url(guides[at].route), label: guides[at].page!.title } : undefined);
    const description = describe(wordsFor(d) ?? page.lead, `From the user guide of ${SITE_NAME}, engineering skills for coding agents.`);
    add(
      d.route,
      named(page.title),
      description,
      (url) =>
        withSide(guideSide(url, d), {
          places: placesOf(page.headings),
          head: `${crumbs([
            [url('docs/'), 'Docs'],
            [null, page.title],
          ])}\n<h1 class="d1">${esc(page.title)}</h1>${page.intro && `\n<div class="lede">${page.intro}</div>`}`,
          body: `<div class="md">\n${page.html}</div>\n${pager(near(i - 1, url), near(i + 1, url))}`,
        }),
      'docs',
      [
        articleData(d.route, page.title, description),
        crumbData([
          ['docs/', 'Docs'],
          [d.route, page.title],
        ]),
      ],
    );
  }

  add('404.html', named('Page not found'), 'There is no page at this address.', notFound);

  const outputs: Outputs = new Map();
  const put = (rel: string, data: string | Buffer) => {
    if (outputs.has(rel)) throw new Error(`two sources give ${rel}`);
    outputs.set(rel, data);
  };
  const theme = { light: parseTokens(palette, 'light').field!, dark: parseTokens(palette, 'dark').field! };
  for (const page of pages) put(`site/${page.route === '404.html' ? page.route : `${page.route}index.html`}`, shell(page, urlFrom(page.route), { version: index.version, license: pkg.license }, metaTags(page, theme)));

  // Each skill's own files, at the paths they have in its folder. The file viewer copies them.
  for (const s of skills) for (const f of s.files) put(`site/skills/${s.name}/${f}`, read(root, `skills/${s.name}/${f}`));
  // The raw view of a Markdown file, as coloured HTML beside its page. It is a part of a page and not one, so it is not named .html.
  for (const s of skills) for (const [route, f] of [[skillRoute(s), 'SKILL.md'], ...s.refs.map((r) => [refRoute(s, r), `references/${r.slug}.md`])]) put(`site/${route}source.txt`, markdownSource(read(root, `skills/${s.name}/${f}`)));
  // The empty search panel lists the pages of the docs overview, after the two overviews themselves.
  const mainPages = [
    { route: 'skills/', title: 'Skills', for: 'Browse every skill by the kind of work.' },
    { route: 'docs/', title: 'Docs', for: 'Learn how to install and use the skills.' },
    ...docGroups.flatMap((g) => g.pages.filter((p) => !p.to.includes('#')).map((p) => ({ route: resolver('shared/site/docs.json', (r) => r)(p.to, 'link')!, title: p.title, for: p.for }))).filter((p) => p.route !== 'skills/'),
  ];
  const searched = searchIndex(
    groups,
    mainPages,
    docs.map((d) => ({ route: d.route, title: d.page!.title, section: 'User guide', page: d.page! })),
  );
  put('site/assets/search.json', `[\n${searched.map((e) => JSON.stringify(e)).join(',\n')}\n]\n`);
  put('site/.nojekyll', '');
  put('site/assets/site.css', `/* Generated by tools/site.ts from docs/brand/tokens.css and tools/site/style.css. */\n${palette}\n${read(MODULE, 'style.css')}`);
  put('site/assets/app.js', read(MODULE, 'find.js').replace(/^export /gm, '') + read(MODULE, 'app.js'));
  // The font files the style sheet names, and the licences they come with.
  const fonts = [...new Set([...read(MODULE, 'style.css').matchAll(/url\(fonts\/([\w-]+\.woff2)\)/g)].map((m) => m[1]!)), 'OFL-hanken-grotesk.txt', 'OFL-jetbrains-mono.txt'];
  for (const name of fonts) put(`site/assets/fonts/${name}`, fs.readFileSync(real(MODULE, `fonts/${name}`)));
  put('site/assets/favicon.svg', read(root, `${BRAND}/assets/favicon.svg`));
  for (const name of ['social-card.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png']) put(`site/assets/${name}`, fs.readFileSync(real(root, `${BRAND}/assets/${name}`)));
  put('site/site.webmanifest', manifest(theme.light));
  put('site/sitemap.xml', sitemap(pages));
  put('site/robots.txt', robots());
  put(`site/${OWNERSHIP}`, `google-site-verification: ${OWNERSHIP}`);
  const inWords = (list: Doc[]) => list.map((d) => ({ route: d.route, title: d.page!.title, text: wordsFor(d) ?? d.page!.lead }));
  put(
    'site/llms.txt',
    llms({ version: index.version, license: pkg.license, ...install }, [
      ...groups.map((g) => ({ title: g.title, entries: g.skills.map((s) => ({ route: `${skillRoute(s)}SKILL.md`, title: s.label, text: `${s.scope.replace(/\.$/, '')}.${s.use === s.scope ? '' : ` ${useText(s.use)}`}` })) })),
      { title: 'Docs', entries: inWords(guides) },
    ]),
  );
  // The words of docs.json are the last to be read.
  report();
  checkPaths(outputs.keys());
  return new Map([...outputs].sort(([a], [b]) => (a < b ? -1 : 1)));
}

/** Compares site/ with what the inputs give and optionally writes it. Only site/ is ever touched. */
export function syncSite(root: string, write: boolean, options: Options = {}): Drift[] {
  const outputs = renderSite(root, options);
  const top = fs.lstatSync(path.join(root, 'site'), { throwIfNoEntry: false });
  if (top && !top.isDirectory()) throw new Error('site must be a real directory');
  const issues: Parameters<typeof walk>[2] = [];
  const existing = new Set(walk(root, 'site', issues));
  if (issues.length) throw new Error(issues.map((i) => `${i.file}: ${i.message}`).join('\n'));

  const drift: Drift[] = [];
  for (const [rel, data] of outputs) {
    if (!existing.has(rel)) drift.push({ path: rel, kind: 'missing' });
    else if (!fs.readFileSync(path.join(root, rel)).equals(Buffer.from(data))) drift.push({ path: rel, kind: 'changed' });
  }
  for (const rel of existing) if (!outputs.has(rel)) drift.push({ path: rel, kind: 'obsolete' });

  if (write) {
    // Obsolete paths go first, so a folder can take the place of a file.
    for (const d of drift.filter((x) => x.kind === 'obsolete')) {
      fs.rmSync(path.join(root, ...d.path.split('/')));
      for (let dir = path.posix.dirname(d.path); dir !== 'site'; dir = path.posix.dirname(dir)) {
        const abs = path.join(root, ...dir.split('/'));
        if (!fs.existsSync(abs) || fs.readdirSync(abs).length) break;
        fs.rmdirSync(abs);
      }
    }
    for (const d of drift.filter((x) => x.kind !== 'obsolete')) {
      const abs = path.join(root, ...d.path.split('/'));
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, outputs.get(d.path)!);
    }
  }
  return drift;
}

/** Writes site/ and reports it. */
export function site(root: string, options: Options = {}): number {
  syncSite(root, true, options);
  console.log(`Site OK · ${walk(root, 'site', []).filter((f) => f.endsWith('.html') && !f.endsWith(OWNERSHIP)).length} pages`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const flags: Record<string, string> = {};
  let bad = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if ((a === '--root' || a === '--base') && args[i + 1] && !args[i + 1]!.startsWith('-')) flags[a] = args[++i]!;
    else bad = true;
  }
  if (bad || (flags['--base'] && !/^\/(.*\/)?$/.test(flags['--base']))) {
    console.error('Usage: node tools/site.ts [--root <dir>] [--base </path/>]');
    process.exit(2);
  }
  try {
    process.exit(site(path.resolve(flags['--root'] ?? '.'), flags['--base'] ? { base: flags['--base'] } : {}));
  } catch (e) {
    console.error(`error: ${(e as Error).message}`);
    process.exit(1);
  }
}
