// The site is generated, complete, self-reliant and honest about its numbers.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import vm from 'node:vm';
import { checkPaths, OWNERSHIP, renderSite, REPO, syncSite } from '../tools/site.ts';
import { contrastTable, needs, parseTokens } from '../tools/site/contrast.ts';
import { SECTIONS } from '../tools/site/guide.ts';
import { SITE_URL } from '../tools/site/layout.ts';
import { describer, fitTitle, skillText } from '../tools/site/meta.ts';
import { highlight, markdownSource } from '../tools/site/highlight.ts';
import { refRoute } from '../tools/site/pages.ts';
import { project } from './helpers.ts';
import type { Tree } from './helpers.ts';

const read = (file: string) => fs.readFileSync(file, 'utf8');

const outputs = renderSite(process.cwd());
const text = (rel: string) => String(outputs.get(rel) ?? assert.fail(`no ${rel}`));
const pages = [...outputs.keys()].filter((f) => f.endsWith('.html') && f !== `site/${OWNERSHIP}`);
const index = JSON.parse(read('skills/index.json')) as { skills: { name: string; files: { path: string }[] }[] };
const references = index.skills.flatMap((s) => s.files.filter((f) => f.path !== 'SKILL.md').map((f) => refRoute(s, { slug: f.path.slice('references/'.length, -3) })));

/** Markup without the text of scripts, so attributes are read from elements only. */
const markup = (html: string) => html.replace(/<script(?: type="application\/ld\+json")?>[\s\S]*?<\/script>/g, '');
/** Every URL an element of a page names. */
const urls = (html: string) => [...markup(html).matchAll(/<[a-z][^<>]*>/gi)].flatMap(([tag]) => [...tag.matchAll(/\s(?:href|src|srcset|data-raw|data-index)="([^"]*)"/g)].map((m) => m[1]!.replace(/&amp;/g, '&')));
/** The published address of a page, which only the head of that page names. */
const canonical = (file: string) => SITE_URL + file.slice('site/'.length).replace(/(^|\/)index\.html$/, '$1');
const external = (url: string) => /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url);
const allowed = (url: string) => url === REPO || url.startsWith(`${REPO}/`) || url === 'https://agentskills.io' || url.startsWith('https://agentskills.io/');

/** Fails unless every internal URL of every page names a generated file and, with a fragment, an id in it or a file its tree can open. */
function assertResolves(built: Map<string, string | Buffer>, base?: string) {
  const ids = new Map<string, Set<string>>();
  const idsOf = (file: string) => {
    if (!ids.has(file)) ids.set(file, new Set([...String(built.get(file)).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!)));
    return ids.get(file)!;
  };
  for (const [file, data] of built) {
    if (!file.endsWith('.html')) continue;
    for (const url of urls(String(data))) {
      if (external(url)) continue;
      const [target, hash] = url.split('#', 2) as [string, string?];
      let rel = file;
      if (target) {
        const root = base ?? (file === 'site/404.html' ? '/by-the-books/' : undefined);
        if (root) assert.ok(target.startsWith(root), `${file}: ${url} is outside ${root}`);
        rel = root ? `site/${target.slice(root.length)}` : path.posix.join(path.posix.dirname(file), target);
        if (rel === 'site' || rel === 'site/.' || rel.endsWith('/')) rel = path.posix.join(rel, 'index.html');
        else if (!built.has(rel)) rel = `${rel}/index.html`;
      }
      assert.ok(built.has(rel), `${file}: ${url} names no generated file`);
      if (hash?.startsWith('file=')) assert.ok(built.has(path.posix.join(path.posix.dirname(rel), hash.slice('file='.length))), `${file}: ${url} names no file in the skill`);
      else if (hash) assert.ok(idsOf(rel).has(decodeURIComponent(hash)), `${file}: ${url} names no id in ${rel}`);
    }
  }
}

test('every skill and every reference has its own page', () => {
  assert.ok(index.skills.length > 0);
  for (const s of index.skills) {
    const page = text(`site/skills/${s.name}/index.html`);
    for (const f of s.files.filter((x) => x.path !== 'SKILL.md')) assert.ok(page.includes(`href="../../${refRoute(s, { slug: f.path.slice('references/'.length, -3) })}"`), `${s.name}: ${f.path}`);
    assert.ok(text('site/skills/index.html').includes(`href="../skills/${s.name}/"`), s.name);
  }
  for (const route of references) assert.ok(outputs.has(`site/${route}index.html`), route);
});

test('a skill page lists every file of the skill, and each is served as it is', () => {
  for (const s of index.skills) {
    const page = text(`site/skills/${s.name}/index.html`);
    const tree = /<nav class="tree"[\s\S]*?<\/nav>/.exec(page)![0];
    const files = fs
      .readdirSync(`skills/${s.name}`, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => path.relative(`skills/${s.name}`, path.join(f.parentPath, f.name)).replaceAll('\\', '/'));
    assert.deepEqual([...tree.matchAll(/data-f="([^"]+)"/g)].map((m) => m[1]!).sort(), files.sort(), s.name);
    for (const f of files) assert.equal(text(`site/skills/${s.name}/${f}`), read(`skills/${s.name}/${f}`).replace(/\r\n/g, '\n'), f);
    // Every reference the entry links is a chip under "References".
    const chips = /<div class="sets">([\s\S]*?)<h2 /.exec(page)?.[1] ?? '';
    for (const f of files) if (f.startsWith('references/')) assert.ok(chips.includes(`/${refRoute(s, { slug: f.slice('references/'.length, -3) })}"`), `${s.name}: ${f}`);
  }
});

/** The written guides, if there are any. A skill without one is covered by tests/new-skill.test.ts. */
const written = 'shared/site/skills';
const guides = new Map((fs.existsSync(written) ? fs.readdirSync(written) : []).filter((f) => f.endsWith('.md')).map((f) => [f.slice(0, -3), read(`${written}/${f}`)]));
/** The skills in the last block of a guide, which can be this one alone. */
const chainOf = (guide: string) =>
  guide
    .split('\n## Where it fits\n')[1]!
    .match(/```text\n([^\n]*)\n```/)![1]!
    .split(' → ');
/** What a guide can hold and the form its page gives it. */
const FORMS: [RegExp, string][] = [
  [/^## How it works\n(?:(?!## ).*\n)*1\. /m, 'class="steps"'],
  [/^## What it will tell you$/m, 'class="defaults"'],
  [/^## Get the most from it$/m, 'class="asks"'],
  [/^## Common questions$/m, 'class="qa"'],
  [/^## It's working if\n(?:(?!## ).*\n)*- /m, 'class="checks"'],
  [/^## Where it fits$/m, 'class="chain"'],
  [/^\|[^|]*\| This skill \|/m, 'class="own"'],
];

/** Fails unless the page of a guide has all of its sections, in order, and what follows them. */
function assertGuidePage(name: string, guide: string, page: string, hasReferences: boolean) {
  const headings = [...page.matchAll(/<h2 (?:class="h4s" )?id="([^"]+)">([^<]*)</g)];
  assert.deepEqual(
    headings.map((m) => m[2]),
    [...SECTIONS, ...(hasReferences ? ['References'] : []), 'Files'],
    name,
  );
  // Once in the margin, and once folded for a window without one.
  for (const list of ['toc', 'places']) {
    const listed = [...new RegExp(`<nav class="${list}"[\\s\\S]*?</nav>`).exec(page)![0].matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(
      listed,
      headings.map((m) => m[1]),
      `${name}: ${list}`,
    );
  }
  assert.ok(page.indexOf('id="install"') < page.indexOf('id="what-it-does"'), `${name}: the command comes first`);
  for (const [holds, form] of FORMS) if (holds.test(guide)) assert.ok(page.includes(form), `${name}: ${form}`);
}

test('a written guide has the eight sections in order, and its page shows them all', () => {
  for (const [name, guide] of guides) {
    // The page sets what reverses a default as a sentence of its own, and one that starts with "unless" is only half of one.
    assert.doesNotMatch(guide, /^- \*\*.+?\*\* - unless\b/m, name);
    assert.deepEqual(
      [...guide.matchAll(/^#+ .*$/gm)].map((m) => m[0]),
      SECTIONS.map((s) => `## ${s}`),
      name,
    );
    assertGuidePage(
      name,
      guide,
      text(`site/skills/${name}/index.html`),
      references.some((r) => r.startsWith(`skills/${name}/`)),
    );
  }
});

test('every page beside the sidebar lists its own sections on the right, and one with fewer than two keeps the lane free', () => {
  const lists = (file: string, html: string) => {
    // The files shown inside a page have headings of their own, further down.
    const headings = [...html.matchAll(/<h2 [^>]*?id="([^"]+)"|<section class="group" id="([^"]+)"/g)].map((m) => m[1] ?? m[2]);
    assert.equal(html.match(/<div class="read">/g)?.length, 1, file);
    for (const list of ['toc', 'places']) {
      const nav = new RegExp(`<nav class="${list}"[\\s\\S]*?</nav>`).exec(html)?.[0];
      assert.deepEqual(nav && [...nav.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]), headings.length > 1 ? headings : undefined, `${file}: ${list}`);
    }
    return headings.length;
  };
  for (const file of pages) if (!['site/index.html', 'site/404.html'].includes(file)) lists(file, text(file));
  for (const file of ['docs', 'install', 'how', 'guide/compatibility']) assert.ok(lists(file, text(`site/${file}/index.html`)) > 1, file);
  const out = renderSite(project(small()));
  assert.equal(lists('how', String(out.get('site/how/index.html'))), 0);
  // One rule gives every page its columns.
  assert.equal(read('tools/site/style.css').match(/^\.read \{[^}]*grid-template-columns/gm)?.length, 1);
});

test('the top bar leads to the skills and the docs on every page', () => {
  for (const file of pages) {
    const html = text(file);
    assert.deepEqual(
      [.../<nav aria-label="Main">[\s\S]*?<\/nav>/.exec(html)![0].matchAll(/>([^<]+)<\/a>/g)].map((m) => m[1]),
      ['Skills', 'Docs'],
      file,
    );
  }
});

test('a short written guide is complete, for a skill with no reference too', () => {
  const guide = guideOf('alpha').replaceAll(' See [the rule](ref:rule).', '').replace('1. It looks.', 'It looks.').replace('| A thing | This skill |', '| A thing | [Alpha](skill:alpha) |');
  const tree: Tree = { ...withEntry('# Alpha\n\nLook.\n'), 'shared/site/skills/alpha.md': guide };
  delete tree['skills/alpha/references/rule.md'];
  tree['skills/index.json'] = tree['skills/index.json']!.replace(/,\{"path":"references[^}]*\}/, '');
  assertGuidePage('alpha', guide, alphaPage(tree), false);
  assert.deepEqual(chainOf(guide), ['alpha']);
});

test('each link in a guide leads where its name says, and none is left as it was written', () => {
  for (const [name, guide] of guides) {
    const page = text(`site/skills/${name}/index.html`);
    const links = [...guide.matchAll(/\]\(([^)]*)\)/g)].map((m) => m[1]!);
    for (const link of links) {
      const [, kind, to, hash = ''] = /^(skill|ref|doc):([\w-]+)(#[\w-]+)?$/.exec(link) ?? assert.fail(`${name}: ${link}`);
      const route = kind === 'skill' ? `skills/${to}/` : kind === 'ref' ? refRoute({ name }, { slug: to! }) : guideRoute(`${to}.md`);
      assert.ok(page.includes(`href="../../${route}${hash}"`), `${name}: ${link}`);
    }
    assert.doesNotMatch(page, /\b(?:skill|ref|doc):[a-z]/, name);
  }
});

test('the chains of skills agree on one order', () => {
  const after = new Map<string, Set<string>>();
  for (const guide of guides.values()) {
    const chain = chainOf(guide);
    for (const [i, s] of chain.entries()) if (chain[i + 1]) after.set(s, (after.get(s) ?? new Set()).add(chain[i + 1]!));
  }
  const visit = (s: string, trail: string[]): void => {
    assert.ok(!trail.includes(s), `the guides go round: ${[...trail, s].join(' → ')}`);
    for (const next of after.get(s) ?? []) visit(next, [...trail, s]);
  };
  for (const s of after.keys()) visit(s, []);
});

test('home, the skills index and every sidebar lead to every skill, and each skill sits in one group', () => {
  const shown = [...text('site/skills/index.html').matchAll(/<section class="group" id="([^"]+)"[\s\S]*?<\/section>/g)];
  assert.deepEqual(shown.flatMap(([html]) => [...html.matchAll(/<a class="item" href="\.\.\/skills\/([^/]+)\/"/g)].map((m) => m[1]!)).sort(), index.skills.map((s) => s.name).sort());
  // A group with no skill in it is not shown.
  assert.deepEqual(
    [...text('site/index.html').matchAll(/href="skills\/#([^"]+)"/g)].map((m) => m[1]),
    shown.map((m) => m[1]),
  );
  for (const { name } of index.skills) {
    assert.ok(text('site/index.html').includes(`href="skills/${name}/"`), name);
    const side = /<nav class="side"[\s\S]*?<\/nav>/.exec(text(`site/skills/${name}/index.html`))![0];
    for (const other of index.skills) assert.ok(side.includes(`href="../../skills/${other.name}/"${other.name === name ? ' aria-current="page"' : ''}>`), `${name}: ${other.name}`);
  }
});

/** The pages under docs/guide/ and the route of each. */
const guidePages = (fs.readdirSync('docs/guide', { recursive: true }) as string[]).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.md'));
const guideRoute = (file: string) =>
  ({ 'install.md': 'install/', 'how-skills-load.md': 'how/' })[file] ??
  `guide/${file
    .replace(/(^|\/)README\.md$/, '$1')
    .replace(/\.md$/, '/')
    .toLowerCase()}`;

/** What a reader copies from a piece of coloured code. Fails on any tag that is not one of the six kinds of span, or the one that ends them. */
function textOf(html: string): string {
  assert.deepEqual(html.replace(/<span class="h[ksnfcpx]">|<\/span>/g, '').match(/[<>]/g), null, html);
  const entities: Record<string, string> = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'", '&amp;': '&' };
  return html.replace(/<[^>]*>/g, '').replace(/&(?:lt|gt|quot|#x27|amp);/g, (e) => entities[e]!);
}

test('coloured code is the source with only spans added, on every page and in every raw view', () => {
  // Site.md names the languages with colours. A block in another one stays plain.
  const coloured = /^(go|tsx?|jsx?|typescript|javascript|sql|ya?ml|jsonc?|sh|bash|console)$/;
  const files = [
    ...index.skills.flatMap((s) => s.files.map((f) => ({ file: `skills/${s.name}/${f.path}`, folder: `site/${f.path === 'SKILL.md' ? `skills/${s.name}/` : refRoute(s, { slug: f.path.slice('references/'.length, -3) })}` }))),
    ...guidePages.flatMap((f) => (f !== 'README.md' ? [{ file: `docs/guide/${f}`, folder: `site/${guideRoute(f)}` }] : [])),
  ];
  let blocks = 0;
  for (const { file, folder } of files) {
    const source = read(file).replace(/\r\n/g, '\n');
    if (file.startsWith('skills/')) assert.equal(textOf(text(`${folder}source.txt`)), source, file);
    for (const [, lang, code] of source.matchAll(/^```(\w*)\n([\s\S]*?)\n```$/gm)) {
      const html = highlight(code!, lang);
      assert.equal(textOf(html), code, file);
      if (!coloured.test(lang!)) assert.ok(!html.includes('<span'), `${file}: ${lang}`);
      assert.ok(text(`${folder}index.html`).includes(`${html}\n</code></pre>`), file);
      blocks++;
    }
  }
  assert.ok(blocks > 0);
  const again = renderSite(process.cwd());
  for (const [file, data] of outputs) assert.ok(Buffer.from(data).equals(Buffer.from(again.get(file)!)), `${file} differs between two builds`);
});

test('each language colours what it should, and a block without one stays plain', () => {
  const has = (lang: string, code: string, spans: [string, string][]) => {
    const html = highlight(code, lang);
    assert.equal(textOf(html), code);
    for (const [cls, part] of spans) assert.ok(html.includes(`<span class="${cls}">${part}</span>`), `${lang}: ${part} as ${cls} in ${html}`);
  };
  has('go', 'func Run(id string) error {\n\treturn fmt.Errorf("no <%s>", id) // why\n}', [
    ['hk', 'func'],
    ['hf', 'Run'],
    ['hf', 'error'],
    ['hk', 'return'],
    ['hs', '&quot;no &lt;%s&gt;&quot;'],
    ['hc', '// why'],
  ]);
  has('ts', 'const n: Cents = `${a}` as Cents; // 1 < 2', [
    ['hk', 'const'],
    ['hf', 'Cents'],
    ['hx', '${a}'],
    ['hc', '// 1 &lt; 2'],
  ]);
  for (const [long, short] of [
    ['typescript', 'ts'],
    ['javascript', 'js'],
  ] as const) {
    const code = 'const n = 1; // one';
    has(long, code, [['hk', 'const']]);
    assert.equal(highlight(code, long), highlight(code, short));
    assert.ok(markdownSource(`\`\`\`${long}\n${code}\n\`\`\`\n`).includes(highlight(code, short)));
  }
  has('tsx', '<Page title="History">\n  <List id={id} />\n</Page>', [
    ['hs', '&quot;History&quot;'],
    ['hf', 'List'],
  ]);
  has('sql', "CREATE INDEX a ON b (c); -- x\nSELECT 'y' FROM b LIMIT 50;", [
    ['hk', 'INDEX'],
    ['hk', 'LIMIT'],
    ['hn', '50'],
    ['hs', '&#x27;y&#x27;'],
    ['hc', '-- x'],
  ]);
  has('yaml', 'spec:\n  - replicas: 3 # few\n    name: api\n    on: true', [
    ['hf', 'spec:'],
    ['hp', '-'],
    ['hn', '3'],
    ['hs', 'api'],
    ['hn', 'true'],
    ['hc', '# few'],
  ]);
  has('yaml', 'maxSurge: 25%', [['hn', '25%']]);
  has('jsonc', '{ "a": true } // b', [
    ['hf', '&quot;a&quot;'],
    ['hn', 'true'],
    ['hc', '// b'],
  ]);
  has('sh', '# first\nA=1 npx skills add a/b --skill x && test -z "$(ls)" > out.txt', [
    ['hc', '# first'],
    ['hf', 'npx'],
    ['hk', '--skill'],
    ['hp', '&amp;&amp;'],
    ['hf', 'test'],
    ['hk', '-z'],
    ['hs', '&quot;$(ls)&quot;'],
    ['hp', '&gt;'],
  ]);
  assert.equal(highlight('$ ls -a\nnot --this', 'console'), '<span class="hp">$</span> <span class="hf">ls</span> <span class="hk">-a</span>\nnot --this');
  for (const lang of ['', 'text', 'constructor', 'unknown']) assert.equal(highlight('if <a> return "b"', lang), 'if &lt;a&gt; return &quot;b&quot;', lang);
});

test('the raw view colours Markdown, and leaves the rules of Markdown out of a fenced block', () => {
  const source = '---\nname: a <b>\n---\n\n# Title\n\n1. **Do** `a_b*c` and [this](x.md#y), not snake_case_name.\n\n```sh\n# note\nls -a\n```\n\n```text\n# plain\n```\n';
  const html = markdownSource(source);
  assert.equal(textOf(html), source);
  const lines = html.split('\n');
  assert.equal(lines[1], '<span class="hf">name</span>: a &lt;b&gt;');
  assert.equal(lines[4], '<span class="hk"># Title</span>');
  assert.equal(lines[6], '<span class="hp">1. </span><span class="hp">**</span>Do<span class="hp">**</span> <span class="hf">`a_b*c`</span> and <span class="hp">[</span>this<span class="hp">](</span><span class="hs">x.md#y</span><span class="hp">)</span>, not snake_case_name.');
  assert.deepEqual(lines.slice(8, 12), ['<span class="hp">```sh</span>', '<span class="hc"># note</span>', '<span class="hf">ls</span> <span class="hk">-a</span>', '<span class="hp">```</span>']);
  assert.equal(lines[14], '# plain');
});

test('the command and the line to copy are the ones in the install guide', () => {
  const guide = read('docs/guide/install.md');
  const line = /## Tell your agent to use them\n[\s\S]*?```text\n(.*)\n```/.exec(guide)![1]!;
  const copied = (file: string) => [...text(file).matchAll(/<div class="cmd(?: main)?"><code>(.*?)<\/code>/g)].map((m) => textOf(m[1]!.replace('<b>$</b> ', '')));
  const command = 'npx skills add JobaerAhamed/by-the-books';
  assert.ok(guide.includes(`\`\`\`sh\n${command}\n`));
  assert.deepEqual(copied('site/index.html'), [command, command, line]);
  for (const { name } of index.skills) assert.deepEqual(copied(`site/skills/${name}/index.html`), [`${command} --skill ${name}`]);
});

test('each question on the home page is a button that names the checks it opens, and one starts open', () => {
  const rows = [...text('site/index.html').matchAll(/<button type="button" aria-expanded="(true|false)" aria-controls="([^"]+)">/g)];
  assert.deepEqual(
    rows.map((m) => m[1]),
    rows.map((_, i) => String(i === 0)),
  );
  for (const [, , id] of rows) assert.ok(text('site/index.html').includes(`id="${id}"`), id);
});

test('the guide is published, and the rest of docs/ is linked on GitHub', () => {
  const own = pages.filter((p) => !p.startsWith('site/skills/')).map((p) => p.slice('site/'.length));
  assert.deepEqual(own.sort(), ['404.html', 'docs/index.html', 'index.html', ...guidePages.map((f) => `${guideRoute(f)}index.html`)].sort());
  assert.ok(outputs.has('site/.nojekyll'));
  assert.deepEqual(
    [...outputs.keys()].filter((f) => /^site\/(project|authoring|development|decisions|brand|repo|assets\/brand)\//.test(f)),
    [],
  );
  const blob = `${REPO}/blob/main/`;
  const linked = pages.flatMap((p) => urls(text(p)).filter((u) => u.startsWith(blob)));
  assert.ok(linked.length > 0);
  for (const u of linked) assert.ok(fs.statSync(u.slice(blob.length).split('#')[0]!).isFile(), u);
});

test('every internal link, asset and anchor resolves', () => {
  assertResolves(outputs);
});

test('the site also builds for a fixed base path', () => {
  const based = renderSite(process.cwd(), { base: '/shelf/' });
  assert.deepEqual([...based.keys()], [...outputs.keys()]);
  assert.ok(String(based.get('site/skills/index.html')).includes('href="/shelf/assets/site.css"'));
  assertResolves(based, '/shelf/');
});

test('the search index names every skill, reference and guide page, and each address resolves', () => {
  type Entry = { kind: string; url: string; title: string; note: string; heads?: [string, string][] };
  const raw = text('site/assets/search.json');
  const entries = JSON.parse(raw) as Entry[];
  const of = (kind: string) => entries.filter((e) => e.kind === kind).map((e) => e.url);
  assert.deepEqual(of('skill').sort(), index.skills.map((s) => `skills/${s.name}/`).sort());
  assert.deepEqual(of('reference').sort(), references.toSorted());
  assert.equal(of('docs').length, guidePages.length + 1, 'every page under docs/guide/, and the overview');
  assert.equal(new Set(entries.map((e) => e.url)).size, entries.length, 'a page is listed twice');
  for (const e of entries) {
    assert.ok(e.title && e.note, e.url);
    for (const url of [e.url, ...(e.heads ?? []).map(([id]) => `${e.url}#${id}`)]) {
      const [route, id] = url.split('#') as [string, string?];
      const page = text(`site/${route}index.html`);
      if (id) assert.ok(page.includes(` id="${id}"`), url);
    }
  }
  for (const e of entries.filter((x) => x.kind === 'skill' && guides.has(x.url.split('/')[1]!)))
    assert.deepEqual(
      e.heads!.map(([, title]) => title),
      SECTIONS,
    );
  assert.ok(raw.length < 13_000 * index.skills.length, `the index is ${raw.length} characters`);
  assert.equal(String(renderSite(process.cwd(), { base: '/shelf/' }).get('site/assets/search.json')), raw);
});

test('search puts a title that opens with the word before one that ends with it', async () => {
  type Hit = { title: string; url: string };
  const { findPages, readyPage } = (await import(new URL('../tools/site/find.js', import.meta.url).href)) as { readyPage: (p: object) => object; findPages: (entries: object[], query: string) => Hit[] | undefined };
  const page = (kind: string, title: string, more: object = {}) => readyPage({ kind, url: `${title.toLowerCase().replaceAll(' ', '-')}/`, title, note: 'Note', ...more });
  const entries = [
    page('reference', 'Counts are wrong after delays or retries'),
    page('reference', 'Which failures may a caller retry'),
    page('reference', 'Retries make the outage worse'),
    page('reference', 'Two requests at once', {
      heads: [
        ['later', 'When to retry'],
        ['whole', 'Retry the whole transaction'],
      ],
    }),
    page('skill', 'What we may retry'),
    page('docs', 'Limits', { text: 'retry' }),
  ];
  const found = (query: string) => findPages(entries, query)?.map((h) => h.title);
  assert.deepEqual(found('retry'), ['What we may retry', 'Retries make the outage worse', 'Which failures may a caller retry', 'Counts are wrong after delays or retries', 'Retry the whole transaction', 'When to retry', 'Limits']);
  assert.deepEqual(found('caller retry'), ['Which failures may a caller retry']);
  assert.equal(found(' ?'), undefined);
  assert.deepEqual(found('nothing'), []);
  // The two files make one script, so a name may be in only one of them.
  assert.doesNotThrow(() => new vm.Script(text('site/assets/app.js')));
  assert.doesNotMatch(text('site/assets/app.js'), /^(?:export|import) /m);
});

test('every page has the search button and a closed panel, and the button is hidden without a script', () => {
  for (const file of pages) {
    assert.match(text(file), /<button type="button" class="sq seek js-only" aria-label="Search"/, file);
    assert.match(text(file), /<dialog class="search" aria-label="Search" data-index="[^"]*assets\/search\.json">/, file);
  }
});

test('nothing loads from another host, and pages link only to the repository and the format', () => {
  for (const [file, data] of outputs) {
    if (file.endsWith('.html')) {
      // The canonical address loads nothing, and names this page only.
      const html = markup(String(data)).replace(`<link rel="canonical" href="${canonical(file)}">`, '');
      for (const url of urls(html)) if (external(url)) assert.ok(allowed(url), `${file}: ${url}`);
      for (const [, url] of html.matchAll(/<(?:script|img|source|link)\b[^<>]*?\s(?:src|srcset|href)="([^"]+)"/g)) assert.ok(!external(url!), `${file} loads ${url}`);
    } else if (/\.(css|js|svg)$/.test(file)) {
      assert.doesNotMatch(String(data).replace(/\/\*[\s\S]*?\*\/|xmlns="[^"]*"/g, ''), /@import|url\(\s*['"]?(https?:|\/\/)|fetch\(\s*['"]https?:/, file);
    }
  }
});

test('only the two site scripts run, and no page carries an event handler', () => {
  for (const file of pages) {
    const html = text(file);
    // Structured data is a script element that does not run.
    const scripts = (html.match(/<script\b[^>]*>/g) ?? []).filter((s) => s !== '<script type="application/ld+json">');
    assert.equal(scripts.length, 2, file);
    assert.ok(scripts[0] === '<script>' && /^<script src="[^"]*assets\/app\.js" defer>$/.test(scripts[1]!), file);
    assert.doesNotMatch(markup(html), /<[a-z][^<>]*\son[a-z]+=|<iframe|<object|javascript:/i, file);
  }
});

test('every page has one h1, a skip link, unique ids and balanced elements', () => {
  const empty = new Set(['meta', 'link', 'img', 'source', 'br', 'hr', 'input']);
  for (const file of pages) {
    const html = markup(text(file));
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, `${file} h1`);
    assert.ok(html.includes('<a class="skip" href="#main">') && html.includes('<main id="main"'), file);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${file}: duplicate id`);
    const open: string[] = [];
    for (const [, close, tag] of html.matchAll(/<(\/?)([a-z][a-z0-9]*)(?:\s[^<>]*?)?(?<!\/)>/g)) {
      if (close) assert.equal(open.pop(), tag, `${file}: unexpected </${tag}>`);
      else if (!empty.has(tag!)) open.push(tag!);
    }
    assert.deepEqual(open, [], file);
  }
});

const unescape = (escaped: string) =>
  escaped
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const titleOf = (html: string) => unescape(/<title>([^<]*)<\/title>/.exec(html)![1]!);
/** The values of one tag of the head, by name or property. */
const metaOf = (html: string, name: string) => [...html.matchAll(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`, 'g'))].map((m) => unescape(m[1]!));
type Data = Record<string, any> & { '@type': string };
/** What the structured data of a page says it is. Fails when it is not JSON. */
const dataOf = (html: string): Data[] => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(([, json]) => (JSON.parse(json!) as { '@graph': Data[] })['@graph']);
const indexed = pages.filter((p) => p !== 'site/404.html');
/** The generated file at a published address. */
const fileAt = (url: string) => {
  assert.ok(url.startsWith(SITE_URL), `${url} is not an address of this site`);
  const route = url.slice(SITE_URL.length).replace(/[?#].*$/, '');
  return `site/${route}${route === '' || route.endsWith('/') ? 'index.html' : ''}`;
};

test('the head of every page has its own address and what a link preview shows', () => {
  for (const file of pages) {
    const html = text(file);
    const one = (name: string) => {
      const found = metaOf(html, name);
      assert.equal(found.length, 1, `${file}: ${name}`);
      return found[0]!;
    };
    const links = [...html.matchAll(/<link rel="canonical" href="([^"]*)">/g)].map((m) => m[1]);
    if (file === 'site/404.html') {
      assert.equal(one('robots'), 'noindex');
      assert.deepEqual([...links, ...metaOf(html, 'og:url'), ...dataOf(html)], []);
    } else {
      assert.deepEqual(metaOf(html, 'robots'), [], file);
      assert.deepEqual([...links, one('og:url')], [canonical(file), canonical(file)], file);
    }
    for (const site of ['og', 'twitter']) {
      assert.equal(one(`${site}:title`), titleOf(html), file);
      assert.equal(one(`${site}:description`), one('description'), file);
      assert.ok(outputs.has(fileAt(one(`${site}:image`))), file);
      assert.ok(one(`${site}:image:alt`), file);
    }
    assert.equal(one('og:site_name'), 'By the Books');
    assert.equal(one('og:locale'), 'en_US');
    const tokens = read('docs/brand/tokens.css');
    assert.deepEqual(metaOf(html, 'theme-color'), [parseTokens(tokens, 'light').field, parseTokens(tokens, 'dark').field], file);
  }
});

test('no two pages share a title or a description, and each description is of a useful length', () => {
  for (const said of [titleOf, (html: string) => metaOf(html, 'description')[0]!]) {
    const seen = new Map<string, string>();
    for (const file of indexed) {
      const words = said(text(file));
      assert.equal(seen.get(words), undefined, `${file}: ${words}`);
      seen.set(words, file);
    }
  }
  for (const file of indexed) {
    const said = metaOf(text(file), 'description')[0]!;
    assert.ok(said.length >= 70 && said.length <= 160, `${file}: ${said.length} characters: ${said}`);
    assert.doesNotMatch(said, /^Use this skill/, file);
  }
});

test('titles and descriptions fit by construction', () => {
  assert.equal(fitTitle('x'.repeat(61), 'short', 's'), 'short');
  assert.equal(fitTitle('x'.repeat(70), 'y'.repeat(65)), 'y'.repeat(65));
  const describe = describer();
  const tail = 'A reference in Alpha engineering, a skill for coding agents.';
  const long = `${'word '.repeat(50)}end. Next.`;
  assert.equal(describe(long, tail), `${'word '.repeat(31)}word…`);
  assert.ok(describe(long, tail).endsWith(`word… ${tail}`), 'a second page with the same text says where it belongs');
  assert.equal(describe('Which side is full?', tail), `Which side is full? ${tail}`);
  assert.equal(describe('Look at 1.5 percent of it. In order:', tail), `Look at 1.5 percent of it. ${tail}`);
  const scope = 'Scope of it';
  assert.equal(skillText({ question: '', scope, use: scope }), 'This skill for coding agents covers scope of it.');
  assert.equal(skillText({ label: 'Go engineering', question: '', scope: 'Go packages', use: 'When you write Go.' }), 'This skill for coding agents covers Go packages. Use it when you write Go.');
  assert.equal(skillText({ question: 'Why?', scope: 'x'.repeat(140), use: 'Then.' }), `Why? ${'x'.repeat(140)}.`);
});

test('the sitemap lists every page but the 404 page, and robots.txt names it', () => {
  const listed = [...text('site/sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]!);
  assert.deepEqual(listed.toSorted(), indexed.map(canonical).sort());
  // A date would change the output from one build to the next.
  assert.doesNotMatch(text('site/sitemap.xml'), /lastmod/);
  const map = /^Sitemap: (.*)$/m.exec(text('site/robots.txt'))![1]!;
  assert.ok(outputs.has(fileAt(map)));
});

test('structured data says only what the page shows, and each address in it is a page', () => {
  const kinds = (file: string) => dataOf(text(file)).map((d) => d['@type']);
  // Only the letters and digits, because the page has elements between them.
  const letters = (said: string) => said.replace(/[^\p{L}\p{N}]/gu, '');
  const visible = (file: string) => letters(unescape(markup(text(file)).replace(/<[^>]*>/g, '')));
  const addresses = (value: unknown): string[] => (typeof value === 'string' ? (value.startsWith('http') ? [value] : []) : value && typeof value === 'object' ? Object.entries(value).flatMap(([key, v]) => (key === '@context' ? [] : addresses(v))) : []);
  for (const file of indexed) {
    const data = dataOf(text(file));
    for (const url of addresses(data)) if (!allowed(url)) assert.ok(outputs.has(fileAt(url)), `${file}: ${url}`);
    assert.doesNotMatch(JSON.stringify(data), /"(?:author|aggregateRating|review|datePublished|dateModified)"/, file);
    for (const { itemListElement: trail } of data.filter((d) => d['@type'] === 'BreadcrumbList')) {
      assert.equal((trail as Data[]).at(-1)!.item, canonical(file), file);
      assert.deepEqual(
        (trail as Data[]).map((t) => t.position),
        (trail as Data[]).map((_, i) => i + 1),
      );
      // It starts where the trail on the page does.
      const [, href, label] = /<nav class="crumb"[^>]*><a href="([^"]*)">([^<]*)</.exec(text(file))!;
      assert.equal(path.posix.join(path.posix.dirname(file), href!, 'index.html'), fileAt((trail as Data[])[0]!.item), file);
      assert.equal(label, (trail as Data[])[0]!.name);
    }
    const asked = data.filter((d) => d['@type'] === 'FAQPage').flatMap((d) => d.mainEntity as Data[]);
    assert.deepEqual(
      asked.map((q) => q.name),
      [...(/<div class="qa">([\s\S]*?)<\/div>\n<\/div>/.exec(text(file))?.[0] ?? '').matchAll(/<h3 [^>]*>([^<]*)</g)].map((m) => unescape(m[1]!)),
      `${file}: the questions on the page`,
    );
    for (const q of asked) assert.ok(q.acceptedAnswer.text && visible(file).includes(letters(q.name + q.acceptedAnswer.text)), `${file}: ${q.name}`);
  }
  for (const { name } of index.skills) assert.deepEqual(kinds(`site/skills/${name}/index.html`).slice(0, 2), ['TechArticle', 'BreadcrumbList'], name);
  for (const route of references) assert.deepEqual(kinds(`site/${route}index.html`), ['BreadcrumbList'], route);
  for (const page of guidePages) assert.deepEqual(kinds(`site/${guideRoute(page)}index.html`), ['TechArticle', 'BreadcrumbList'], page);
  const [site, code] = dataOf(text('site/index.html'));
  assert.equal(site!['@type'], 'WebSite');
  assert.ok(site!.potentialAction.target.urlTemplate.endsWith('?search={search_term_string}') && text('site/assets/app.js').includes("params.get('search')"));
  assert.deepEqual([code!['@type'], code!.codeRepository, code!.version], ['SoftwareSourceCode', REPO, (JSON.parse(read('package.json')) as { version: string }).version]);
});

test('llms.txt names every skill and every guide page, and each link in it is a file', () => {
  const llms = text('site/llms.txt');
  assert.match(llms, /^# By the Books\n\n> [^\n]+\n\n/);
  const links = [...llms.matchAll(/^- \[[^\]]+\]\((\S+)\): \S/gm)].map((m) => m[1]!);
  assert.equal(links.length, llms.match(/^- /gm)!.length, 'an entry has no link or no text');
  for (const url of links) assert.ok(outputs.has(fileAt(url)), url);
  assert.deepEqual(links.toSorted(), [...index.skills.map((s) => `${SITE_URL}skills/${s.name}/SKILL.md`), ...guidePages.map((f) => SITE_URL + guideRoute(f))].sort());
});

test('the manifest and the icons of the head exist in the size they name', () => {
  const size = (file: string) => {
    const png = outputs.get(file) as Buffer;
    assert.equal(png.subarray(1, 4).toString(), 'PNG', file);
    return `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
  };
  const manifest = JSON.parse(text('site/site.webmanifest')) as { name: string; start_url: string; theme_color: string; icons: { src: string; sizes: string }[] };
  assert.equal(manifest.start_url, './');
  assert.deepEqual(
    manifest.icons.map((i) => i.sizes),
    ['192x192', '512x512'],
  );
  for (const i of manifest.icons) assert.equal(size(`site/${i.src}`), i.sizes);
  assert.equal(size('site/assets/apple-touch-icon.png'), '180x180');
  assert.equal(size('site/assets/social-card.png'), '1200x630');
  for (const file of pages) for (const rel of ['apple-touch-icon', 'manifest']) assert.match(text(file), new RegExp(`<link rel="${rel}" href="[^":]+">`), file);
});

test('the figures in the words of the home page are the ones in the sources', () => {
  const copy = JSON.parse(read('shared/site/home.json')) as { hero: { needs: string }; offer: { text: string } };
  // The count of skills is worked out, see tests/new-skill.test.ts.
  assert.ok(copy.offer.text.startsWith('{Disciplines} skills cover engineering in general and {stack} cover specific technologies.'), copy.offer.text);
  assert.equal(`>=${/Node ([\d.]+) or newer/.exec(copy.hero.needs)?.[1]}`, (JSON.parse(read('package.json')) as { engines: { node: string } }).engines.node);
});

test('text and marks clear AA on every surface in both themes, and the brand page says so truthfully', () => {
  const tokens = read('docs/brand/tokens.css');
  const identity = read('docs/brand/visual-identity.md');
  for (const r of contrastTable(tokens)) {
    const need = needs(r.text);
    assert.ok(r.light >= need && r.dark >= need, `${r.text} on ${r.surface}: ${r.light.toFixed(2)} / ${r.dark.toFixed(2)}`);
    assert.ok(identity.includes(`| ${r.text} | ${r.surface} | ${r.light.toFixed(2)}:1 | ${r.dark.toFixed(2)}:1 |`), `visual-identity.md is out of date for ${r.text} on ${r.surface}`);
  }
  const system = /:root:not\(\[data-theme="light"\]\) \{\n([\s\S]*?)\n  \}/.exec(tokens)![1]!;
  const chosen = /:root\[data-theme="dark"\] \{\n([\s\S]*?)\n\}/.exec(tokens)![1]!;
  assert.equal(system.replace(/^ {2}/gm, ''), chosen, 'the two dark blocks in tokens.css differ');
});

test('the files of the mark have the colours the top bar gives it', () => {
  for (const mode of ['light', 'dark'] as const) {
    const { accent, field } = parseTokens(read('docs/brand/tokens.css'), mode) as { accent: string; field: string };
    const part = (hex: string, i: number) => parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16);
    const mix = (share: number) =>
      `#${[0, 1, 2]
        .map((i) =>
          Math.round(part(accent, i) * share + part(field, i) * (1 - share))
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')}`.toUpperCase();
    const mark = read(`docs/brand/assets/mark-${mode}.svg`);
    assert.deepEqual(
      [...mark.matchAll(/fill="(#[0-9A-F]{6})"/g)].map((m) => m[1]),
      [mix(0.32), accent, mix(0.68)],
      mode,
    );
    const drawn = /<path fill="[^"]*" d="M6 6H42V42H6z"\/><rect [^>]*\/><path [^>]*\/>/.exec(mark)![0];
    for (const file of mode === 'light' ? ['app-icon', 'lockup-light', 'readme-banner-light', 'social-card', 'github-social-preview'] : ['lockup-dark', 'readme-banner-dark']) assert.ok(read(`docs/brand/assets/${file}.svg`).includes(drawn), file);
    assert.ok(read('docs/brand/assets/favicon.svg').includes(`.i{fill:${accent}}`), mode);
  }
});

test('every token the site uses exists, every token is used, and nothing is seen through', () => {
  const css = read('tools/site/style.css');
  const tokens = read('docs/brand/tokens.css');
  const names = (source: string, pattern: RegExp) => new Set([...source.matchAll(pattern)].map((m) => m[1]!));
  const used = names(css, /var\((--btb-[a-z0-9-]+)\)/g);
  const defined = names(tokens, /(--btb-[a-z0-9-]+):/g);
  for (const name of used) assert.ok(defined.has(name) || css.includes(`${name}: `), `${name} is not defined`);
  for (const name of defined) assert.ok(used.has(name), `${name} is not used`);
  // The keyboard moves the chosen result, so it has the ring of the focus and not only a tint. The search field keeps its own.
  assert.match(css, /\.hits a\[aria-selected="true"\] \{[^}]*outline: 2px solid var\(--btb-focus\)/);
  assert.doesNotMatch(/\.ask input \{[^}]*\}/.exec(css)![0], /outline/);
  // The row of this skill in a chain is in the first ink.
  assert.match(css, /^\.chain \[aria-current\] span \{ color: var\(--btb-tx\); \}$/m);
  assert.doesNotMatch(css, /backdrop-filter/);
  // What is filled or current is in the accent. In ink the site reads as black and white.
  for (const rule of ['.btn', '.brand svg']) assert.match(css, new RegExp(`^${rule.replaceAll('.', '\\.')} \\{[^}]*(background|fill): var\\(--btb-accent\\)`, 'm'), rule);
  for (const rule of ['.bar nav', '.side', '.tree']) assert.match(css, new RegExp(`^${rule.replaceAll('.', '\\.')} a\\[aria-current\\] \\{[^}]*background: var\\(--btb-accent-tint\\)`, 'm'), rule);
  for (const mode of ['light', 'dark'] as const) {
    const values = parseTokens(tokens, mode);
    for (const surface of ['field', 'pl1', 'raised', 'raised-hover', 'input-bg', 'overlay', 'thumb', 'accent', 'accent-hover', 'accent-tint']) assert.match(values[surface]!, /^#[0-9A-F]{6}$/, `${surface} in ${mode}`);
    const code = ['code-key', 'code-text', 'code-name', 'code-number'].map((name) => values[name]);
    assert.equal(new Set(code).size, code.length, `two colours of code are the same in ${mode}`);
  }
});

/** A guide with every kind of link and block. */
const guideOf = (chain: string) =>
  `## What it does

It helps. See [the rule](ref:rule).

## When to reach for it

| What you have | Reach for |
| --- | --- |
| A thing | This skill |

## How it works

1. It looks.

## What it will tell you

- **Do this** - unless that. See [the rule](ref:rule).

## Get the most from it

\`\`\`text
Do the thing.
\`\`\`

Add [the line](doc:install#tell-your-agent-to-use-them).

## Common questions

**Is it good?**

Yes. See [alpha](skill:alpha).

## It's working if

- It shows.

## Where it fits

\`\`\`text
${chain}
\`\`\`
`;

/** A small tree with one skill, for the tests that change inputs. */
const small = (): Tree => ({
  'package.json': JSON.stringify({ version: '1.0.0', license: 'MIT' }),
  LICENSE: 'terms\n',
  'shared/catalog.json': JSON.stringify({ alpha: { group: 'one', scope: 'Scope', boundary: 'Boundary', phrase: 'Phrase', use: 'Use.', question: 'Why?' } }),
  'shared/site/groups.json': JSON.stringify([{ id: 'one', title: 'One', for: 'For one.' }]),
  'shared/site/home.json': JSON.stringify({
    hero: { eyebrow: 'E', text: 'T', needs: 'N' },
    offer: { eyebrow: 'E', title: 'T', text: 'T' },
    changes: { eyebrow: 'E', title: 'T', text: 'T', note: 'N', questions: [{ skill: 'alpha', checks: ['Look.'] }] },
    rules: { eyebrow: 'E', title: 'T', text: 'T' },
    install: { eyebrow: 'E', title: 'T', text: 'T' },
  }),
  'shared/site/docs.json': JSON.stringify([{ id: 'start', title: 'Start', for: 'F', pages: [{ to: '/docs/guide/install.md', title: 'Install', for: 'F' }] }]),
  'shared/site/skills/alpha.md': guideOf('alpha'),
  'skills/index.json': JSON.stringify({
    version: '1.0.0',
    skills: [
      {
        name: 'alpha',
        description: 'Use it.',
        status: 'candidate',
        files: [
          { path: 'SKILL.md', tokens: 9 },
          { path: 'references/rule.md', tokens: 5 },
        ],
      },
    ],
  }),
  'skills/alpha/SKILL.md': '---\nname: alpha\n---\n\nRead [the rule](references/rule.md).\n',
  'skills/alpha/references/rule.md': '# The rule\n\nDo <thing>.\n\n<script>alert(1)</script>\n\n[Elsewhere](https://example.com/x)\n',
  'docs/guide/README.md': '# Guide\n\n[Install](install.md) and [terms](../../LICENSE).\n',
  'docs/guide/install.md': '# Install\n\n## One command\n\n```sh\nnpx skills add a/b\n```\n\n## Tell your agent to use them\n\n```text\nOpen the skill.\n```\n\n## Other routes\n',
  'docs/guide/how-skills-load.md': '# How skills load\n\nText.\n',
  'docs/brand/tokens.css': read('docs/brand/tokens.css'),
  'docs/brand/assets/favicon.svg': read('docs/brand/assets/favicon.svg'),
  ...Object.fromEntries(['social-card', 'apple-touch-icon', 'icon-192', 'icon-512'].map((name) => [`docs/brand/assets/${name}.png`, 'picture'])),
});

const built = (tree = small()) => {
  const root = project(tree);
  syncSite(root, true);
  return root;
};
const kinds = (root: string) => syncSite(root, false).map((d) => `${d.kind} ${d.path}`);

test('a changed input makes the site stale, and a check writes nothing', () => {
  const root = built();
  assert.deepEqual(kinds(root), []);
  const file = path.join(root, 'skills/alpha/references/rule.md');
  const page = path.join(root, 'site/skills/alpha/rule/index.html');
  const before = read(page);
  fs.writeFileSync(file, read(file).replace('Do ', 'Never '));
  assert.ok(kinds(root).includes('changed site/skills/alpha/rule/index.html'));
  assert.equal(read(page), before);
});

test('hand edits, missing files and stray files are reported and repaired', () => {
  const root = built();
  fs.appendFileSync(path.join(root, 'site/index.html'), 'edit');
  fs.rmSync(path.join(root, 'site/assets/favicon.svg'));
  fs.mkdirSync(path.join(root, 'site/old/page'), { recursive: true });
  fs.writeFileSync(path.join(root, 'site/old/page/index.html'), 'x');
  assert.deepEqual(kinds(root).sort(), ['changed site/index.html', 'missing site/assets/favicon.svg', 'obsolete site/old/page/index.html']);
  syncSite(root, true);
  assert.deepEqual(kinds(root), []);
  assert.ok(!fs.existsSync(path.join(root, 'site/old')));
});

test('a new documentation page appears without a change to the generator', () => {
  const root = built({ ...small(), 'docs/guide/new-page.md': '# A new page\n\nText.\n' });
  assert.ok(read(path.join(root, 'site/guide/new-page/index.html')).includes('A new page'));
});

test('a link under docs/ is refused rather than left out', { skip: process.platform === 'win32' }, () => {
  const root = project(small());
  fs.symlinkSync('install.md', path.join(root, 'docs/guide/linked.md'));
  assert.throws(() => renderSite(root), /linked\.md: symlinks/);
});

test('raw HTML is shown, external links become text and linked files lead to GitHub', () => {
  const out = renderSite(project(small()));
  const rule = String(out.get('site/skills/alpha/rule/index.html'));
  assert.ok(rule.includes('&lt;thing&gt;') && rule.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(rule.includes('<span class="ext">example.com/x</span>') && !rule.includes('href="https://example.com'));
  assert.ok(String(out.get('site/guide/index.html')).includes(`href="${REPO}/blob/main/LICENSE"`));
});

test('a link that no page or public file can answer fails the build, and so does an image that is not on the site', () => {
  for (const target of ['missing.md', '../../../outside.md', '../../.env', '../brand']) {
    const tree = { ...small(), '.env': 'x', 'docs/guide/README.md': `# Guide\n\n[x](${target})\n` };
    assert.throws(() => renderSite(project(tree)), /cannot resolve/, target);
  }
  assert.throws(() => renderSite(project({ ...small(), 'docs/guide/README.md': '# Guide\n\n![x](../brand/assets/favicon.svg)\n' })), /cannot resolve the image/);
});

test('an install guide without the command or the line fails the build', () => {
  const guide = small()['docs/guide/install.md']!;
  for (const [broken, message] of [
    [guide.replace('npx skills add', 'install'), /install\.md: "## One command" needs a sh block/],
    [guide.replace('```text', '```sh'), /install\.md: "## Tell your agent to use them" needs a text block/],
  ] as const)
    assert.throws(() => renderSite(project({ ...small(), 'docs/guide/install.md': broken })), message);
});

test('a written guide that has other sections or links to something else fails the build', () => {
  const file = 'shared/site/skills/alpha.md';
  const good = guideOf('alpha');
  for (const [broken, message] of [
    [good.replace('## How it works', '## How it runs'), /needs exactly these sections/],
    [`# Alpha\n\n${good}`, /needs exactly these sections/],
    [good.replace('ref:rule', 'ref:other'), /the link "ref:other" names no reference of alpha\. Remove it, or name one of: rule$/],
    [good.replace('ref:rule', 'ref:rule#gone'), /the link "ref:rule#gone" names no section of rule\. Remove "#gone"/],
    [good.replace('skill:alpha', 'skill:beta'), /the link "skill:beta" names no skill\./],
    [good.replace('doc:install', 'doc:secret'), /the link "doc:secret#[^"]*" names no page in docs\/guide\/\./],
    [good.replace('ref:rule', 'references/rule.md'), /is not a link such as skill:/],
    [good.replace('ref:rule', 'https://example.com'), /is not a link such as skill:/],
    [good.replace('?**\n\n', '?**\n'), /each question is a bold line/],
    [good.replace(' - unless', ', unless'), /what reverses it/],
    [guideOf('alpha → beta'), /the chain names "beta", which is no skill/],
    [guideOf('first, then alpha'), /the chain "first, then alpha" leaves out alpha/],
  ] as const)
    assert.throws(() => renderSite(project({ ...small(), [file]: broken })), message);
  assert.ok(String(renderSite(project(small())).get('site/skills/alpha/index.html')).includes('<ol class="chain">'));
});

/** The small tree with other references and another entry. A reference is a title and a line of text unless one is given. */
function withEntry(entry: string, refs: Record<string, string> = {}): Tree {
  const tree = small();
  const { version, skills } = JSON.parse(tree['skills/index.json']!) as { version: string; skills: { files: object[] }[] };
  for (const [slug, body] of Object.entries(refs)) {
    tree[`skills/alpha/references/${slug}.md`] = body || `# About ${slug}\n\nText.\n`;
    skills[0]!.files.push({ path: `references/${slug}.md`, tokens: 5 });
  }
  tree['skills/index.json'] = JSON.stringify({ version, skills });
  tree['skills/alpha/SKILL.md'] = `---\nname: alpha\n---\n\n${entry}`;
  return tree;
}
const alphaPage = (tree: Tree) => String(renderSite(project(tree)).get('site/skills/alpha/index.html'));
/** Each situation under "References" with the links in it. */
const chipsOf = (page: string) => [...page.matchAll(/<div class="set"><h3 class="h1s">(.*?)<\/h3><p>(.*?)<\/p><\/div>/g)].map(([, title, links]) => [title, ...[...links!.matchAll(/href="\.\.\/\.\.\/skills\/alpha\/([^"]*)\/">(.*?)<\/a>/g)].map((m) => `${m[1]}: ${m[2]}`)]);

test('every form of link to a reference is under "References", and one in code is not', () => {
  const entry = `# Alpha

Start with [the opening](references/first.md).

## Forms

[Dot](./references/dot.md), [angle](<references/angle.md>), [titled](references/titled.md "T"), [part](references/part.md#text) and [defined][d].

- One
  - [Nested](references/nested.md) and [again](references/dot.md)

| Table |
| --- |
| [Cell](references/cell.md) |

\`[inline](references/inline.md)\`

\`\`\`md
## Not a section
[fenced](references/fenced.md)
\`\`\`

## Alone

Nothing here.

[d]: references/defined.md
`;
  const slugs = ['first', 'dot', 'angle', 'titled', 'part', 'defined', 'nested', 'cell', 'inline', 'fenced'];
  const page = alphaPage(withEntry(entry, Object.fromEntries(slugs.map((s) => [s, '']))));
  assert.deepEqual(chipsOf(page), [
    ['Opening', 'first: the opening'],
    ['Forms', 'dot: Dot', 'angle: angle', 'titled: titled', 'part: part', 'defined: defined', 'nested: Nested', 'cell: Cell'],
  ]);
  assert.ok(page.includes('which have no reference: Alone.'));
});

const HOSTILE = `x" onmouseover="alert(1)"><b title=x>&`;

test('text from the sources cannot add an attribute or an element, wherever it lands', () => {
  // The link in code that an outside review found: it became an attribute of a chip.
  const entry = `# Alpha\n\n## Forms\n\n\`[a](references/rule" onmouseover="alert(1).md)\` and [the rule](references/rule.md).\n`;
  assert.doesNotMatch(markup(alphaPage(withEntry(entry))), /<[^<>]*onmouseover/);

  const tree = small();
  const edit = (file: string, change: (json: any) => void) => {
    const json = JSON.parse(tree[file]!) as unknown;
    change(json);
    tree[file] = JSON.stringify(json);
  };
  delete tree['shared/site/skills/alpha.md'];
  edit('shared/catalog.json', (c) => Object.assign(c.alpha, { group: HOSTILE, scope: HOSTILE, boundary: HOSTILE, phrase: HOSTILE, use: HOSTILE, question: HOSTILE }));
  edit('shared/site/groups.json', (g) => Object.assign(g[0], { id: HOSTILE, title: HOSTILE, for: HOSTILE }));
  edit('shared/site/docs.json', (d) => Object.assign(d[0], { id: HOSTILE, title: HOSTILE, for: HOSTILE, pages: [{ to: '/docs/guide/install.md#one-command', title: HOSTILE, for: HOSTILE }] }));
  edit('shared/site/home.json', (h) => {
    for (const part of Object.values<Record<string, unknown>>(h)) for (const [key, value] of Object.entries(part)) if (typeof value === 'string') part[key] = HOSTILE;
    h.changes.questions[0].checks = [HOSTILE];
  });
  edit('package.json', (p) => (p.license = HOSTILE));
  edit('skills/index.json', (i) => {
    i.version = HOSTILE;
    i.skills[0].description = HOSTILE;
  });
  tree['skills/alpha/SKILL.md'] = `---\nname: alpha\n---\n\n# ${HOSTILE}\n\n## ${HOSTILE}\n\n[${HOSTILE}](references/rule.md) ![${HOSTILE.replace(/[<>]/g, '')}][none]\n\n\`\`\`${HOSTILE}\n${HOSTILE}\n\`\`\`\n`;
  tree['skills/alpha/references/rule.md'] = `# ${HOSTILE}?\n\n${HOSTILE}\n\n## ${HOSTILE}\n\n[a](https://github.com/JobaerAhamed/by-the-books/"onmouseover="x)\n`;
  if (process.platform !== 'win32') tree['docs/guide/a" onmouseover="b.md'] = `# ${HOSTILE}\n\n${HOSTILE}\n`;
  const out = renderSite(project(tree), { base: '/a"onmouseover="b/' });
  assert.ok(
    dataOf(String(out.get('site/skills/alpha/index.html'))).some((d) => JSON.stringify(d).includes('onmouseover')),
    'the structured data has the text',
  );
  for (const [file, data] of out) {
    if (!file.endsWith('.html')) continue;
    dataOf(String(data));
    const html = markup(String(data));
    assert.doesNotMatch(html, /<b title/, file);
    // With the values taken out, what is left of a tag is names: a value that closed its quotes would leave its text here.
    for (const [tag] of html.matchAll(/<[a-z](?:"[^"]*"|[^"<>])*>/g)) assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /onmouseover|alert|""[^\s>/]/, `${file}: ${tag}`);
    assert.doesNotMatch(html.replace(/<[a-z/!](?:"[^"]*"|[^"<>])*>/g, ''), /[<>]/, file);
  }
});

test('text in structured data cannot end its script element', () => {
  const tree = small();
  const hostile = 'Why?</script><script>alert(1)</script><!--';
  tree['shared/catalog.json'] = tree['shared/catalog.json']!.replace('Why?', hostile);
  const html = alphaPage(tree);
  assert.equal(html.match(/<\/script>/g)!.length, 3, 'the theme, the data and app.js');
  assert.ok(dataOf(html)[0]!.description.startsWith(hostile));
});

test('only the files the index lists and the licence are published, and any other file in a skill fails the build', () => {
  assert.ok(renderSite(project({ ...small(), 'skills/alpha/LICENSE': 'terms\n' })).has('site/skills/alpha/LICENSE'));
  for (const file of ['notes.txt', '.env', 'references/draft.md', 'references/deep/rule.md']) {
    const tree = { ...small(), [`skills/alpha/${file}`]: '# Private\n' };
    assert.throws(() => renderSite(project(tree)), new RegExp(`skills/alpha/${file.replace('.', '\\.')}: .*skills/index\\.json does not list`), file);
  }
  // A folder that is no skill is not published either.
  const out = renderSite(project({ ...small(), 'skills/other/notes.txt': 'x\n' }));
  assert.ok(![...out.keys()].some((f) => f.includes('other')));
  // The index names files inside the folder of its skill, and nothing else.
  for (const [name, file] of [
    ['alpha', '../../.env'],
    ['alpha', 'references/../../../.env'],
    ['alpha', 'references/A b.md'],
    ['../alpha', 'SKILL.md'],
  ]) {
    const tree = {
      ...small(),
      '.env': 'x\n',
      'skills/index.json': JSON.stringify({
        version: '1.0.0',
        skills: [
          {
            name,
            description: 'x',
            status: 'candidate',
            files: [
              { path: 'SKILL.md', tokens: 1 },
              { path: file, tokens: 1 },
            ],
          },
        ],
      }),
    };
    assert.throws(() => renderSite(project(tree)), /skills\/index\.json: /, `${name} ${file}`);
  }
  for (const tokens of ['"5"', '"<b title=x>"', '-1', '1.5', 'null']) assert.throws(() => renderSite(project({ ...small(), 'skills/index.json': small()['skills/index.json']!.replace('"tokens":5', `"tokens":${tokens}`) })), /skills\/index\.json: /, tokens);
});

test('nothing is read through a symbolic link', { skip: process.platform === 'win32' }, () => {
  for (const file of ['shared/site/skills/alpha.md', 'shared/site/home.json', 'shared/catalog.json', 'docs/guide/install.md', 'docs/brand/tokens.css', 'docs/brand/assets/social-card.png', 'skills/alpha/references/rule.md', 'package.json']) {
    const root = project(small());
    const outside = path.join(project({ private: small()[file]! }), 'private');
    fs.rmSync(path.join(root, file));
    fs.symlinkSync(outside, path.join(root, file));
    assert.throws(() => renderSite(root), new RegExp(`${file.replace('.', '\\.')}: symlinks are not allowed`), file);
  }
  // A folder on the way is a link too.
  const root = project(small());
  fs.renameSync(path.join(root, 'shared/site/skills'), path.join(root, 'elsewhere'));
  fs.symlinkSync('../../elsewhere', path.join(root, 'shared/site/skills'));
  assert.throws(() => renderSite(root), /shared\/site\/skills: symlinks are not allowed/);
});

test('a written guide in a folder of its own is reported, not passed over', () => {
  assert.throws(() => renderSite(project({ ...small(), 'shared/site/skills/old/alpha.md': guideOf('alpha') })), /shared\/site\/skills\/old\/alpha\.md: /);
});

test('no two paths clash on a disk that ignores case, and a reference named license has an address of its own', () => {
  assert.throws(() => checkPaths(['a/LICENSE', 'a/license/index.html']), /a\/LICENSE and a\/license\/ cannot be told apart/);
  assert.throws(() => checkPaths(['a/B/c', 'a/b/d']), /a\/B\/ and a\/b\//);
  checkPaths(['a/b/c', 'a/b/d', 'a/b.txt']);
  const tree = { ...withEntry('# Alpha\n\n## Terms\n\n[Terms](references/license.md) and [the rule](references/rule.md).\n', { license: '' }), 'skills/alpha/LICENSE': 'terms\n', 'shared/site/skills/alpha.md': guideOf('alpha').replace('It looks.', 'It looks. See [terms](ref:license).') };
  const out = renderSite(project(tree));
  assert.ok(out.has('site/skills/alpha/license_/index.html') && out.has('site/skills/alpha/license_/source.txt') && out.has('site/skills/alpha/references/license.md'));
  assertResolves(out);
});

test('an image fails the build wherever it points, because the site has none to show', () => {
  for (const target of ['https://agentskills.io/x.png', `${REPO}/x.png`, 'https://example.com/x.png', '//example.com/x.png', '#x', 'install.md', '../brand/assets/favicon.svg']) {
    for (const image of [`![x](${target})`, `<img alt="x" src="${target}">`, `Text <img src=${target}> here`]) assert.throws(() => renderSite(project({ ...small(), 'docs/guide/README.md': `# Guide\n\n${image}\n` })), /docs\/guide\/README\.md: .*image/, image);
  }
  assert.throws(() => renderSite(project({ ...small(), 'shared/site/skills/alpha.md': guideOf('alpha').replace('It looks.', '![x](ref:rule)') })), /shared\/site\/skills\/alpha\.md: .*image/);
});

test('a link to a heading of SKILL.md leads to that heading in the file viewer', () => {
  const page = alphaPage(withEntry('# Alpha\n\nSee [the end](#what-it-does) and [the rule](references/rule.md).\n\n## What it does\n\nText.\n'));
  assert.ok(page.includes('<a href="#entry.what-it-does">the end</a>'));
  assert.match(page, /<h4 id="entry\.what-it-does">What it does<\/h4>/);
  assertResolves(renderSite(project(withEntry('# Alpha\n\nSee [the end](#what-it-does) and [the rule](references/rule.md).\n\n## What it does\n\nText.\n'))));
});

test('a page made from the skill keeps links that are defined elsewhere in the entry', () => {
  const tree = withEntry('# Alpha\n\nStart with [the rule][r], and [the end][e].\n\n## End\n\nText.\n\n[r]: references/rule.md\n[e]: #end\n');
  delete tree['shared/site/skills/alpha.md'];
  const page = alphaPage(tree);
  const opening = /<blockquote>([\s\S]*?)<\/blockquote>/.exec(page)![1]!;
  assert.equal(opening.trim(), '<p>Start with <a href="../../skills/alpha/rule/">the rule</a>, and the end.</p>');
});

test('every bad link of every page is named in one run', () => {
  const tree = { ...small(), 'docs/guide/README.md': '# Guide\n\n[a](gone.md) [b](../../skills/gone/SKILL.md)\n', 'docs/guide/other.md': '# Other\n\n[c](lost.md)\n', 'shared/site/skills/alpha.md': guideOf('alpha').replace('ref:rule', 'ref:other') };
  assert.throws(
    () => renderSite(project(tree)),
    (e: Error) => {
      for (const said of ['docs/guide/README.md: cannot resolve the link "gone.md"', 'docs/guide/README.md: cannot resolve the link "../../skills/gone/SKILL.md"', 'docs/guide/other.md: cannot resolve the link "lost.md"', 'shared/site/skills/alpha.md: the link "ref:other"'])
        assert.ok(e.message.includes(said), `${said} in ${e.message}`);
      assert.equal(e.message.split('\n').length, 4, e.message);
      return true;
    },
  );
});

test('verify renders the site and writes nothing into site/', () => {
  const root = project({ ...small(), 'site/kept.txt': 'x' });
  const r = spawnSync(process.execPath, [path.resolve('tools/btb.ts'), 'verify', '--root', root], { encoding: 'utf8', timeout: 20000 });
  assert.match(r.stdout, /Site OK · \d+ pages/, r.stderr);
  assert.deepEqual(fs.readdirSync(path.join(root, 'site')), ['kept.txt']);
});
