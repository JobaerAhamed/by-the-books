// Every rule of the documentation checker has a fixture that breaks it.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { checkDocs } from '../tools/lib/docs.ts';
import { countTokens } from '../tools/lib/text.ts';
import { project } from './helpers.ts';
import type { Tree } from './helpers.ts';

/** A small documentation tree that passes. Each test breaks one thing in it. */
const valid = (): Tree => ({
  'README.md': '# Root\n\n[alpha](skills/alpha/SKILL.md) [guide](docs/guide/page.md#two-words) <img src="docs/mark.svg">\n',
  'shared/catalog.json': JSON.stringify({ alpha: {} }),
  'skills/alpha/SKILL.md': '# Alpha\n',
  'docs/mark.svg': '<svg/>',
  'docs/README.md': '# Docs\n\n[page](guide/page.md)\n',
  'docs/guide/page.md': '# Page\n\n## Two words\n\n## Two words\n\n[again](#two-words-1) [up](../../README.md)\n',
});

const problems = (tree: Tree) => checkDocs(project(tree)).problems.join('\n');
const fails = (name: string, expected: RegExp, change: (t: Tree) => void) => {
  test(`the docs check rejects ${name}`, () => {
    const tree = valid();
    change(tree);
    assert.match(problems(tree), expected);
  });
};
const append = (t: Tree, file: string, text: string) => (t[file] += `\n${text}\n`);

test('the docs check accepts a valid tree', () => assert.equal(problems(valid()), ''));

test('headings and links inside code are not read', () => {
  const tree = valid();
  append(tree, 'docs/guide/page.md', '```sh\n# a comment\n[x](gone.md)\n```\n\nWrite `[y](gone.md)` like that.');
  assert.equal(problems(tree), '');
});

fails('a broken link', /page\.md: broken link: gone\.md/, (t) => append(t, 'docs/guide/page.md', '[x](gone.md)'));
fails('a broken image', /page\.md: broken link: gone\.svg/, (t) => append(t, 'docs/guide/page.md', '![x](gone.svg "Title")'));
fails('a broken reference definition', /page\.md: broken link: gone\.md/, (t) => append(t, 'docs/guide/page.md', '[x]: gone.md'));
fails('a broken HTML image', /README\.md: broken link: gone\.svg/, (t) => append(t, 'README.md', '<img alt="x" src="gone.svg">'));
fails('a link that leaves the repository', /link leaves the repository/, (t) => append(t, 'docs/guide/page.md', '[x](../../../x.md)'));
fails('a missing anchor in another page', /README\.md: no heading for the anchor: docs\/guide\/page\.md#gone/, (t) => append(t, 'README.md', '[x](docs/guide/page.md#gone)'));
fails('a missing anchor in the same page', /no heading for the anchor: #gone/, (t) => append(t, 'docs/guide/page.md', '[x](#gone)'));
fails('a broken link in a template', /\.github\/pull_request_template\.md: broken link/, (t) => (t['.github/pull_request_template.md'] = '[x](gone.md)\n'));
fails('a skill the README does not link', /README\.md: does not link skills\/beta\/SKILL\.md/, (t) => (t['shared/catalog.json'] = JSON.stringify({ alpha: {}, beta: {} })));
fails('a catalog entry whose skill is gone', /shared\/catalog\.json: "beta" has no folder src\/beta\. If the skill is gone, take its entry out$/, (t) => {
  t['shared/catalog.json'] = JSON.stringify({ alpha: {}, beta: {} });
  t['src/alpha/skill.template.md'] = 'x\n';
});

const UNLISTED = /docs\/README\.md: does not lead to docs\/guide\/lost\.md/;
fails('a page no index lists', UNLISTED, (t) => (t['docs/guide/lost.md'] = '# Lost\n'));
fails('a page that only an ordinary page links', UNLISTED, (t) => {
  t['docs/guide/lost.md'] = '# Lost\n';
  append(t, 'docs/guide/page.md', '[lost](lost.md)');
});
fails('a page listed in a section README the index does not link', UNLISTED, (t) => {
  t['docs/guide/lost.md'] = '# Lost\n';
  t['docs/guide/README.md'] = '# Guide\n\n[lost](lost.md)\n';
});

test('a page listed by a section README that the index links is reached', () => {
  const tree = valid();
  tree['docs/guide/README.md'] = '# Guide\n\n[found](found.md#found)\n';
  tree['docs/guide/found.md'] = '# Found\n';
  append(tree, 'docs/README.md', '[guide](guide/README.md)');
  assert.equal(problems(tree), '');
});

test('root files that git ignores are skipped', () => {
  const root = project({ ...valid(), '.gitignore': '/LOCAL.md\n', 'LOCAL.md': '# L\n\n[x](gone.md)\n' });
  assert.equal(spawnSync('git', ['-C', root, 'init', '-q']).status, 0);
  assert.deepEqual(checkDocs(root).problems, []);
});

test('the command reports and exits non-zero, and refuses unknown arguments', () => {
  const run = (...args: string[]) => spawnSync(process.execPath, [path.resolve('tools/lib/docs.ts'), ...args], { encoding: 'utf8', timeout: 20000 });
  const bad = run('--root', project({ ...valid(), 'README.md': '# R\n' }));
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /Docs FAILED/);
  assert.equal(run('--rot', '.').status, 2);
});

type Index = { skills: { name: string; description: string; status: string; files: { path: string; tokens: number }[] }[] };

/** The token and reference counts a page quotes that do not match the built index. */
function figureProblems(file: string, text: string, { skills }: Index): string[] {
  const entries = skills.map((s) => s.files.find((f) => f.path === 'SKILL.md')!.tokens);
  const references = skills.flatMap((s) => s.files.filter((f) => f.path !== 'SKILL.md').map((f) => f.tokens));
  // The same count as `pnpm run budget`.
  const discovery = countTokens(skills.map((s) => `${s.name}: ${s.description}`).join('\n'));
  const figures: [string, RegExp, number[]][] = [
    ['discovery tokens', /About ([\d,]+) tokens (?:in all|for all)/, [Math.round(discovery / 100) * 100]],
    ['entry tokens', /About ([\d,]+) to ([\d,]+) tokens/, [Math.floor(Math.min(...entries) / 100) * 100, Math.ceil(Math.max(...entries) / 100) * 100]],
    ['largest reference tokens', /Up to about ([\d,]+) tokens each/, [Math.ceil(Math.max(...references) / 100) * 100]],
  ];
  if (file === 'README.md') figures.push(['reference count', /One of ([\d,]+) references/, [references.length]]);
  return misquoted(file, text, figures);
}

/** The quoted figures that differ from the right ones. */
function misquoted(file: string, text: string, figures: [string, RegExp, number[]][]): string[] {
  return figures.flatMap(([name, pattern, right]) => {
    const said = pattern
      .exec(text)
      ?.slice(1)
      .map((n) => Number(n.replaceAll(',', '')));
    return said?.join() === right.join() ? [] : [`${file}: ${name} should be ${right.join(' to ')}, found ${said?.join(' to ') ?? 'none'}`];
  });
}

test('the figures quoted in the pages match the built index', () => {
  const index = JSON.parse(fs.readFileSync('skills/index.json', 'utf8')) as Index;
  for (const file of ['README.md', 'docs/guide/how-skills-load.md']) {
    const text = fs.readFileSync(file, 'utf8');
    assert.deepEqual(figureProblems(file, text, index), []);
    // Every number changed, in memory only: each figure must be reported.
    const wrong = text.replace(/([Aa]bout|to|One of) [\d,]+(?= (to|tokens|references))/g, '$1 7');
    const found = figureProblems(file, wrong, index);
    assert.equal(found.length, file === 'README.md' ? 4 : 3, found.join('\n'));
    for (const problem of found) assert.match(problem, new RegExp(`^${file}: .* should be \\d+`));
  }
});

const json = (file: string): unknown => JSON.parse(fs.readFileSync(file, 'utf8'));
const section = (text: string, title: string) => text.split(`\n## ${title}\n`)[1]!.split('\n## ')[0]!;

const shellLines = (text: string) => [...text.matchAll(/^```sh\n([\s\S]*?)^```/gm)].flatMap((m) => m[1]!.trim().split('\n'));

/** README install commands that neither guide page shows, and a Node version that is not the package's. */
function installProblems(readme: string, guides: string, node: string): string[] {
  const install = section(readme, 'Install');
  const shown = new Set(shellLines(guides));
  const missing = shellLines(install)
    .filter((line) => !shown.has(line))
    .map((line) => `README.md: no guide page shows \`${line}\``);
  const said = /Node ([\d.]+) or newer/.exec(install)?.[1];
  return `>=${said}` === node ? missing : [...missing, `README.md: Node should be ${node}, found ${said ?? 'none'}`];
}

test('the install section of the README agrees with the guides and the package', () => {
  const readme = fs.readFileSync('README.md', 'utf8');
  const guides = ['docs/guide/compatibility.md', 'docs/guide/install.md'].map((file) => fs.readFileSync(file, 'utf8')).join('\n');
  const { engines } = json('package.json') as { engines: { node: string } };
  assert.deepEqual(installProblems(readme, guides, engines.node), []);
  const commands = shellLines(section(readme, 'Install'));
  assert.equal(commands.length, 2);
  // Each command changed, then the Node version, in memory only.
  for (const command of commands) assert.equal(installProblems(readme.replace(`${command}\n`, `${command} --gone\n`), guides, engines.node).length, 1, command);
  assert.ok(installProblems(readme, guides.replaceAll(`${commands[0]}\n`, ''), engines.node).length > 0);
  assert.equal(installProblems(readme.replace(/Node [\d.]+/, 'Node 1'), guides, engines.node).length, 1);
});
