// A skill that is added, changed or renamed reaches the site with no edit made for the site. The real
// repository is copied, sources and pages, and goes through the real build. The tests change only the skill they
// add and what they write for it, so that work on a real skill never breaks them.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { compile } from '../tools/lib/compile.ts';
import { checkDocs } from '../tools/lib/docs.ts';
import { currentPages } from '../tools/lib/figures.ts';
import { loadProject } from '../tools/lib/project.ts';
import { sync } from '../tools/lib/sync.ts';
import { renderSite, syncSite } from '../tools/site.ts';
import { cases, project } from './helpers.ts';

const INPUTS = ['src', 'shared', 'docs', 'evals', 'package.json', 'LICENSE', ...fs.readdirSync('.').filter((f) => f.endsWith('.md'))];
const ENTRY = `---
name: fixture-engineering
description: "Use this skill when a GraphQL query is slow, a field leaks data or a schema change breaks a client. Not for other protocols."
status: candidate
---

# GraphQL engineering

A graph lets the caller write the query, so the caller decides the cost. Look first at the slowest operation.

## Rules that settle most arguments

1. **Every query has a price.** Refuse one that costs too much before it runs.
2. **Check access on the field,** not on the way in.

## Queries

- **One request makes hundreds of reads:** batch by key inside the request. → [batching](references/batching.md)
- **A query nests without end:** limit the cost. → [query cost](references/query-cost.md)

## Finish

Name the operation you measured.
`;
const added = {
  'src/fixture-engineering/skill.template.md': ENTRY,
  'src/fixture-engineering/references/batching.md': '# Why does one request read the store so often?\n\nEach resolver fetches for itself. Collect the keys, then read once.\n\n## Collect the keys\n\nWait one tick.\n',
  'src/fixture-engineering/references/query-cost.md': '# What a query may cost\n\nPrice each field, then add.\n',
};
type Catalog = Record<string, Record<string, unknown>>;
const catalogToday = JSON.parse(fs.readFileSync('shared/catalog.json', 'utf8')) as Catalog;
/** Whether a real skill already sits under "More skills", so that the added one has company there. */
const COMPANY = Object.values(catalogToday).some((s) => !s.group && !s.stack);
/** A real skill, by id and by the name its entry gives it. */
const OTHER = Object.keys(catalogToday)[0]!;
const OTHER_LABEL = /^# (.+)$/m.exec(fs.readFileSync(`src/${OTHER}/skill.template.md`, 'utf8'))![1]!;
const FULL = { scope: 'Graph schemas, resolvers and query cost', boundary: `Everything else goes to ${OTHER_LABEL}`, phrase: 'How a graph stays cheap', use: 'When clients write their own queries.', question: 'Why is this query so slow?' };

/** The repository with some files added, changed or taken away, built. */
function build(change: (at: (rel: string) => string, catalog: Catalog) => void) {
  const root = project({});
  for (const input of INPUTS) fs.cpSync(input, path.join(root, input), { recursive: true });
  const at = (rel: string) => path.join(root, ...rel.split('/'));
  const catalog = JSON.parse(fs.readFileSync(at('shared/catalog.json'), 'utf8')) as Catalog;
  change(at, catalog);
  fs.writeFileSync(at('shared/catalog.json'), JSON.stringify(catalog));
  const compiled = compile(loadProject(root));
  assert.deepEqual(
    compiled.issues.filter((i) => i.level === 'error'),
    [],
  );
  sync(root, compiled.outputs, true, compiled.adapters);
  return { root, at, site: () => new Map([...renderSite(root)].map(([file, data]) => [file, String(data)])) };
}
const add = (at: (rel: string) => string) => {
  for (const [rel, text] of Object.entries(added)) {
    fs.mkdirSync(path.dirname(at(rel)), { recursive: true });
    fs.writeFileSync(at(rel), text);
  }
};
const replaceIn = (file: string, from: string, to: string) => {
  const text = fs.readFileSync(file, 'utf8');
  assert.ok(text.includes(from), `${file} has no "${from}"`);
  fs.writeFileSync(file, text.replaceAll(from, to));
};

const today = Object.values(catalogToday);
const stackToday = today.filter((s) => s.stack).length;
const words = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
const inWords = (n: number) => words[n] ?? String(n);
const page = 'site/skills/fixture-engineering/index.html';

test('a new skill has its page, its places and its counts without an edit for the site', () => {
  for (const [where, group, more] of [
    ['design', 'Design the system', { group: 'design' }],
    ['stack', 'Know your stack', { stack: true }],
    ['more', 'More skills', {}],
  ] as const) {
    const site = build((at, catalog) => {
      add(at);
      catalog['fixture-engineering'] = { ...FULL, ...more };
    }).site();
    const skill = site.get(page)!;

    // The page: the same parts as a written guide, from the skill's own words.
    assert.ok(skill.includes('<h1 class="d1">GraphQL engineering</h1><p class="lede">Why is this query so slow?</p>'));
    assert.deepEqual(
      [...skill.matchAll(/<h2 [^>]*>([^<]*)</g)].map((m) => m[1]),
      ['What it does', 'When to reach for it', 'How it works', 'What it will tell you', 'Get the most from it', 'Common questions', "It's working if", ...(where === 'more' && !COMPANY ? [] : ['Where it fits']), 'References', 'Files'],
    );
    for (const said of [
      'the caller decides the cost',
      '<td>One request makes hundreds of reads</td><td class="own">This skill</td>',
      `Everything else goes to <a href="../../skills/${OTHER}/">${OTHER_LABEL}</a>.`,
      'There are 2, up to about',
      '<strong>Every query has a price.</strong> Refuse one',
      'Each resolver fetches for itself.',
      'Name the operation you measured.',
      '--skill</span> fixture-engineering</code>',
      'data-f="references/query-cost.md"',
    ])
      assert.ok(skill.includes(said), said);
    assert.ok(site.has('site/skills/fixture-engineering/batching/index.html') && site.has('site/skills/fixture-engineering/references/batching.md'));

    // Its places: sidebar, index, landing page and search.
    assert.match(site.get(`site/skills/${OTHER}/index.html`)!, new RegExp(`<p class="grp">${group}</p>(?:(?!</ul>).)*GraphQL engineering`));
    assert.match(site.get('site/skills/index.html')!, new RegExp(`id="${where}"(?:(?!</section>)[\\s\\S])*<b>GraphQL engineering</b><em>When clients write their own queries.</em>`));
    assert.match(site.get('site/index.html')!, new RegExp(`skills/#${where}">${group}</a>(?:(?!</ul>)[\\s\\S])*<b>GraphQL engineering</b><span>How a graph stays cheap</span>`));
    const found = (JSON.parse(site.get('site/assets/search.json')!) as { url: string; heads?: string[][] }[]).filter((e) => e.url.startsWith('skills/fixture-engineering/'));
    assert.deepEqual(
      found.map((e) => e.url),
      ['skills/fixture-engineering/', 'skills/fixture-engineering/batching/', 'skills/fixture-engineering/query-cost/'],
    );
    assert.ok(found[0]!.heads!.some(([id, , said]) => id === 'what-it-will-tell-you' && said!.includes('price')));

    // What search engines and answer engines read.
    assert.match(site.get('site/sitemap.xml')!, /\/skills\/fixture-engineering\/<[\s\S]*\/skills\/fixture-engineering\/batching\/</);
    const inGroup = site
      .get('site/llms.txt')!
      .split('\n## ')
      .find((s) => s.startsWith(`${group}\n`))!;
    assert.match(inGroup, /^- \[GraphQL engineering\]\(https:[^)]*\/skills\/fixture-engineering\/SKILL\.md\): Graph schemas, resolvers and query cost\. Use it when clients write their own queries\.$/m);
    assert.ok(skill.includes('<meta name="description" content="Why is this query so slow? This skill for coding agents covers graph schemas, resolvers and query cost. Use it when clients write their own queries.">'));
    const data = (JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(skill)![1]!) as { '@graph': Record<string, any>[] })['@graph'];
    assert.deepEqual(
      data.map((d) => d['@type']),
      ['TechArticle', 'BreadcrumbList', 'FAQPage'],
    );
    assert.match(data[2]!.mainEntity[0].acceptedAnswer.text, /Each resolver fetches for itself\./);

    // The counts.
    assert.ok(site.get('site/skills/index.html')!.includes(`${today.length + 1} skills, grouped`));
    const stack = stackToday + (where === 'stack' ? 1 : 0);
    const disciplines = inWords(today.length + 1 - stack).replace(/^./, (c) => c.toUpperCase());
    assert.ok(site.get('site/index.html')!.includes(`${disciplines} skills cover engineering in general and ${inWords(stack)} cover specific technologies.`));
  }
});

test('a skill with only what the build itself asks for still has a whole page', () => {
  const site = build((at, catalog) => {
    add(at);
    fs.rmSync(at('src/fixture-engineering/references'), { recursive: true });
    fs.writeFileSync(at('src/fixture-engineering/skill.template.md'), '---\nname: fixture-engineering\ndescription: Use this skill for a graph.\nstatus: candidate\n---\n\n# GraphQL engineering\n\nLook first at the slowest operation, and price every query before it runs.\n');
    catalog['fixture-engineering'] = { scope: FULL.scope, boundary: FULL.boundary };
  }).site();
  const skill = site.get(page)!;
  assert.ok(skill.includes(`<p class="lede">${FULL.scope}.</p>`));
  assert.match(site.get('site/llms.txt')!, /^- \[GraphQL engineering\]\([^)]*\): Graph schemas, resolvers and query cost\.$/m);
  assert.ok(skill.includes(`<meta name="description" content="This skill for coding agents covers graph schemas, resolvers and query cost.">`));
  assert.ok(!skill.includes('"FAQPage"'));
  // What the sources cannot fill is left out, not made up.
  assert.deepEqual(
    [...skill.matchAll(/<h2 [^>]*>([^<]*)</g)].map((m) => m[1]),
    ['What it does', 'When to reach for it', 'How it works', ...(COMPANY ? ['Where it fits'] : []), 'Files'],
  );
  assert.doesNotMatch(skill, /undefined|0 files|There are 0/);
});

const btb = (root: string, command: string) => {
  const r = spawnSync(process.execPath, [path.resolve('tools/btb.ts'), command, '--root', root], { encoding: 'utf8', timeout: 60_000 });
  return { code: r.status, out: r.stdout + r.stderr };
};
/** The pages that quote the collection. */
const QUOTING = ['README.md', 'docs/guide/how-skills-load.md'];

test('one build brings everything up to date when a skill is added, and again when it is removed', () => {
  const root = project({});
  for (const input of INPUTS) fs.cpSync(input, path.join(root, input), { recursive: true });
  const at = (rel: string) => path.join(root, ...rel.split('/'));
  const quoting = () => QUOTING.map((f) => fs.readFileSync(at(f), 'utf8'));
  const before = quoting();
  const nothingIsStale = () => {
    assert.deepEqual(syncSite(root, false), []);
    for (const [rel, text] of currentPages(root)) assert.equal(fs.readFileSync(at(rel), 'utf8'), text, rel);
    assert.deepEqual(checkDocs(root).problems, []);
    const check = btb(root, 'check');
    assert.equal(check.code, 0, check.out);
  };

  add(at);
  // The words of the row are the ones of the catalog, whatever is in them.
  const catalog = { ...catalogToday, 'fixture-engineering': { ...FULL, use: "When a | b costs $& or $'." } };
  fs.writeFileSync(at('shared/catalog.json'), JSON.stringify(catalog));
  fs.mkdirSync(at('evals/fixture-engineering'));
  for (const [file, text] of Object.entries(cases(12, 'graph'))) fs.writeFileSync(at(`evals/fixture-engineering/${file}`), text);
  const first = btb(root, 'build');
  assert.equal(first.code, 0, first.out);
  const [readme] = quoting();
  // The pages themselves are compared, not the lines the build printed, which a busy runner can cut short.
  assert.notEqual(readme, before[0], 'the build rewrote README.md');
  assert.match(readme!, /\n### More skills\n\n\| Skill[^\n]*\n\| --- [^\n]*\n(?:\| [^\n]*\n)*\| \[`fixture-engineering`\]\(skills\/fixture-engineering\/SKILL\.md\) \| a \\\| b costs \$& or \$' \|\n(?:\| [^\n]*\n)*\n## /);
  assert.ok(fs.readFileSync(at('site/skills/index.html'), 'utf8').includes('fixture-engineering'), 'the site has the page as it is now');
  nothingIsStale();

  // In another group its row moves there, with the words it has.
  const byHand = '| words a person wrote |';
  fs.writeFileSync(
    at('README.md'),
    readme!.replace("| a \\| b costs $& or $' |", () => byHand),
  );
  fs.writeFileSync(at('shared/catalog.json'), JSON.stringify({ ...catalog, 'fixture-engineering': { ...catalog['fixture-engineering'], group: 'design' } }));
  const moved = btb(root, 'build');
  assert.equal(moved.code, 0, moved.out);
  const section = quoting()[0]!
    .split('\n### ')
    .find((s) => s.includes('skills/fixture-engineering/'))!;
  assert.ok(section.startsWith('Design the system\n') && section.includes(byHand), section);
  nothingIsStale();

  // A hand edit of a figure is found by the check, which writes nothing, and put right by the build.
  fs.writeFileSync(at('README.md'), quoting()[0]!.replace(/One of \d+ references/, 'One of 7 references'));
  const stale = btb(root, 'check');
  assert.equal(stale.code, 1);
  assert.match(stale.out, /stale +changed +README\.md\n[\s\S]*pnpm run build/);
  assert.ok(fs.readFileSync(at('README.md'), 'utf8').includes('One of 7 references'));

  fs.rmSync(at('src/fixture-engineering'), { recursive: true });
  fs.rmSync(at('evals/fixture-engineering'), { recursive: true });
  fs.writeFileSync(at('shared/catalog.json'), JSON.stringify(catalogToday));
  const removed = btb(root, 'build');
  assert.equal(removed.code, 0, removed.out);
  assert.deepEqual(quoting(), before, 'the pages are what they were');
  assert.ok(!fs.existsSync(at('site/skills/fixture-engineering')));
  nothingIsStale();
});

test('a real skill that is removed gives one line for each hand-written file that still names it', () => {
  const root = project({});
  for (const input of INPUTS) fs.cpSync(input, path.join(root, input), { recursive: true });
  const { [OTHER]: _, ...rest } = catalogToday;
  fs.rmSync(path.join(root, 'src', OTHER), { recursive: true });
  fs.rmSync(path.join(root, 'evals', OTHER), { recursive: true, force: true });
  fs.writeFileSync(path.join(root, 'shared/catalog.json'), JSON.stringify(rest));
  // A shared rule needs an owner, and this skill may be one.
  for (const file of fs.readdirSync(path.join(root, 'shared/principles'))) {
    const rule = path.join(root, 'shared/principles', file);
    fs.writeFileSync(rule, fs.readFileSync(rule, 'utf8').replace(`owner: ${OTHER}`, `owner: ${Object.keys(rest)[0]}`));
  }
  const r = btb(root, 'build');
  const named = [...r.out.matchAll(/^(?:error: )?((?:shared|docs)\/[^\s:]+): (.*)$/gm)];
  // Its own guide always names it, so there is something to say unless it has none.
  if (fs.existsSync(`shared/site/skills/${OTHER}.md`)) {
    assert.equal(r.code, 1);
    assert.ok(
      named.some(([, file]) => file === `shared/site/skills/${OTHER}.md`),
      r.out,
    );
  }
  for (const [line] of named) assert.ok(line.includes(OTHER) && /Remove it|take it out|take that field out|take the question out|delete it/.test(line), line);
  assert.doesNotMatch(r.out, /TypeError|undefined|\n\s+at /);
});

test('the pages that quote the collection are up to date', () => {
  for (const [rel, text] of currentPages('.')) assert.equal(text, fs.readFileSync(rel, 'utf8').replace(/\r\n/g, '\n'), `${rel} is out of date. Run \`pnpm run build\``);
});

test('a reference renamed in a skill without a written guide needs nothing else', () => {
  const site = build((at, catalog) => {
    add(at);
    catalog['fixture-engineering'] = { ...FULL, group: 'design' };
    fs.renameSync(at('src/fixture-engineering/references/batching.md'), at('src/fixture-engineering/references/read-once.md'));
    replaceIn(at('src/fixture-engineering/skill.template.md'), 'references/batching.md', 'references/read-once.md');
  }).site();
  assert.ok(site.has('site/skills/fixture-engineering/read-once/index.html') && !site.has('site/skills/fixture-engineering/batching/index.html'));
  assert.ok(site.get(page)!.includes('<a href="../../skills/fixture-engineering/read-once/">Read the reference</a>'));
  for (const [file, text] of site) if (file.includes('graphql') || file.endsWith('search.json')) assert.ok(!text.includes('fixture-engineering/batching') && !text.includes('references/batching'), file);
});

const GUIDE_FILE = 'shared/site/skills/fixture-engineering.md';
/** A written guide that names one of the two references. */
const GUIDE = `## What it does

It prices a query. See [batching](ref:batching#collect-the-keys).

## When to reach for it

| What you have | Reach for |
| --- | --- |
| A slow query | This skill |

## How it works

1. It looks at the slowest operation.

## What it will tell you

- **Read once** - unless there is one row. See [batching](ref:batching).

## Get the most from it

\`\`\`text
Why is this query so slow?
\`\`\`

## Common questions

**Is it only for slow queries?**

No.

## It's working if

- The operation is named.

## Where it fits

\`\`\`text
fixture-engineering
\`\`\`
`;
const writeGuide = (at: (rel: string) => string, text: string, file = GUIDE_FILE) => {
  fs.mkdirSync(path.dirname(at(file)), { recursive: true });
  fs.writeFileSync(at(file), text);
};
test('a reference renamed under a written guide builds when the guide does not name it, and else fails with the file, the link and the fix', () => {
  const renamed = (from: string) =>
    build((at, catalog) => {
      add(at);
      catalog['fixture-engineering'] = FULL;
      writeGuide(at, GUIDE);
      fs.renameSync(at(`src/fixture-engineering/references/${from}.md`), at('src/fixture-engineering/references/other-name.md'));
      replaceIn(at('src/fixture-engineering/skill.template.md'), `references/${from}.md`, 'references/other-name.md');
    });
  assert.ok(renamed('query-cost').site().has('site/skills/fixture-engineering/other-name/index.html'));

  const { at, site } = renamed('batching');
  const line = (link: string) => `${GUIDE_FILE}: the link "${link}" names no reference of fixture-engineering. Remove it, or name one of: other-name, query-cost`;
  assert.throws(site, { message: `${line('ref:batching#collect-the-keys')}\n${line('ref:batching')}` });
  replaceIn(at(GUIDE_FILE), 'ref:batching', 'ref:other-name');
  assert.ok(site().get(page)!.includes('href="../../skills/fixture-engineering/other-name/#collect-the-keys"'));
  // The other way out: with no written guide, the page comes from the skill.
  fs.rmSync(at(GUIDE_FILE));
  assert.ok(site().get(page)!.includes('Every query has a price.'));
});

test('a changed section and a changed rule reach the page', () => {
  const skill = build((at, catalog) => {
    add(at);
    catalog['fixture-engineering'] = FULL;
    const entry = at('src/fixture-engineering/skill.template.md');
    replaceIn(entry, '## Queries', '## Work at once');
    replaceIn(entry, '**Every query has a price.**', '**Every query has a limit.**');
  })
    .site()
    .get(page)!;
  assert.ok(skill.includes('<h3 class="h1s">Work at once</h3>') && skill.includes('<strong>Every query has a limit.</strong>'));
});

test('files of the site that name a skill that is gone say so, all at once', () => {
  const { site } = build((at, catalog) => {
    add(at);
    catalog['fixture-engineering'] = FULL;
    writeGuide(at, GUIDE.replace('It prices a query.', 'It prices a query, unlike [the other](skill:gone-engineering).'));
    writeGuide(at, GUIDE, 'shared/site/skills/gone-engineering.md');
  });
  assert.throws(site, (e: Error) => {
    const starts = [`${GUIDE_FILE}: the link "skill:gone-engineering" names no skill.`, 'shared/site/skills/gone-engineering.md: there is no skill "gone-engineering"'];
    assert.deepEqual(
      e.message.split('\n').map((l, i) => l.startsWith(starts[i]!)),
      [true, true],
      e.message,
    );
    return true;
  });
});

test('a group or a count that does not exist fails with the ones that do', () => {
  const wrongGroup = build((at, catalog) => {
    add(at);
    catalog['fixture-engineering'] = { ...FULL, group: 'nowhere' };
  });
  assert.throws(wrongGroup.site, /shared\/catalog\.json: "fixture-engineering" is in the group "nowhere".*Use one of: /);
  const wrongCount = build((at) => {
    const home = JSON.parse(fs.readFileSync(at('shared/site/home.json'), 'utf8')) as { offer: { text: string } };
    home.offer.text = '{Diciplines} of them.';
    fs.writeFileSync(at('shared/site/home.json'), JSON.stringify(home));
  });
  assert.throws(wrongCount.site, /home\.json: "\{Diciplines\}" is not a count\. Use one of: skills, /);
});
