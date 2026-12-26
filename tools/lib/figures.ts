// Brings what the README and the guide say of the skills up to date with the built collection: the counts,
// the token sizes and the row of each skill in the README.
// These pages are read on GitHub as they are, so the numbers have to stand in the files.
// `pnpm run build` writes them after skills/ and before the site, which is made from two of them.
import fs from 'node:fs';
import path from 'node:path';
import { quotes, QUOTING } from './quoting.ts';
import { groupOf } from './groups.ts';
import type { Placed } from './groups.ts';
import type { Drift } from './sync.ts';
import { countTokens, normalize, readText } from './text.ts';

type Index = { skills: { name: string; description: string; status: string; files: { path: string; tokens: number }[] }[] };
type Catalog = Record<string, Placed & { scope: string; use?: string }>;

const NUMBERS = 'no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
const word = (n: number) => NUMBERS[n] ?? String(n);
const capital = (text: string) => text.replace(/^./, (c) => c.toUpperCase());
const figure = (n: number) => n.toLocaleString('en-US');

/** The pages as they should be, by path. */
export function currentPages(root: string): Map<string, string> {
  const read = (rel: string) => normalize(readText(path.join(root, ...rel.split('/'))));
  const json = (rel: string): unknown => JSON.parse(read(rel));
  const { skills } = json('skills/index.json') as Index;
  const catalog = json('shared/catalog.json') as Catalog;
  const groups = json('shared/site/groups.json') as { id: string; title: string }[];

  const pages = new Map(QUOTING.map((f) => [f, read(f)]));
  /** Replaces what `pattern` matches. A sentence that was reworded is an error, so that a figure is never left behind. */
  const set = (file: string, pattern: RegExp, value: string | ((...groups: string[]) => string)) => {
    const text = pages.get(file)!;
    if (!pattern.test(text)) throw new Error(`${file}: nothing matches ${pattern}. Restore the sentence, or change the pattern in tools/lib/figures.ts`);
    pages.set(file, typeof value === 'string' ? text.replace(pattern, value) : text.replace(pattern, (_match, ...found: string[]) => value(...found)));
  };

  const entries = skills.map((s) => s.files.find((f) => f.path === 'SKILL.md')!.tokens);
  const references = skills.flatMap((s) => s.files.filter((f) => f.path !== 'SKILL.md').map((f) => f.tokens));
  const discovery = Math.round(countTokens(skills.map((s) => `${s.name}: ${s.description}`).join('\n')) / 100) * 100;
  for (const file of ['README.md', 'docs/guide/how-skills-load.md']) {
    set(file, /About [\d,]+ tokens (in all|for all)/, `About ${figure(discovery)} tokens $1`);
    set(file, /About [\d,]+ to [\d,]+ tokens/, `About ${figure(Math.floor(Math.min(...entries) / 100) * 100)} to ${figure(Math.ceil(Math.max(...entries) / 100) * 100)} tokens`);
    set(file, /Up to about [\d,]+ tokens each/, `Up to about ${figure(Math.ceil(Math.max(...references) / 100) * 100)} tokens each`);
  }
  set('README.md', /One of [\d,]+ references/, `One of ${figure(references.length)} references`);
  const stack = skills.filter((s) => catalog[s.name]?.stack).length;
  set('README.md', /\S+ skills cover engineering in general and \S+ cover specific technologies\./, `${capital(word(skills.length - stack))} skills cover engineering in general and ${word(stack)} cover specific technologies.`);

  // A skill that is gone loses its row. One in another group moves there with the words it has.
  const kept = new Map<string, string>();
  let under = '';
  const lines = pages
    .get('README.md')!
    .split('\n')
    .filter((line) => {
      if (line.startsWith('#')) under = line;
      const name = /^\| \[`([a-z0-9-]+)`\]\(skills\/\1\/SKILL\.md\) \|/.exec(line)?.[1];
      if (!name) return true;
      const here = skills.some((s) => s.name === name);
      if (here && under === `### ${groupOf(name, catalog[name], groups).title}`) return true;
      if (here) kept.set(name, `${line}\n`);
      return false;
    });
  pages.set('README.md', lines.join('\n'));
  // A new skill gets a row under its group.
  for (const { name } of skills) {
    const text = pages.get('README.md')!;
    if (text.includes(`(skills/${name}/SKILL.md)`)) continue;
    const c = catalog[name]!;
    const when = /^When (.+?)\.?$/.exec(c.use ?? '')?.[1] ?? c.scope.replace(/^./, (x) => x.toLowerCase());
    const row = kept.get(name) ?? `| [\`${name}\`](skills/${name}/SKILL.md) | ${when.replaceAll('|', '\\|')} |\n`;
    const { title } = groupOf(name, c, groups);
    const [, before, after] = new RegExp(`^([\\s\\S]*\\n### ${title.replace(/[^\w ]/g, '\\$&')}\\n(?:(?!\\n#)[\\s\\S])*\\n\\|[^\\n]*\\n)([\\s\\S]*)$`).exec(text) ?? [];
    if (before) pages.set('README.md', before + row + after);
    else set('README.md', /(\n## The skills\n(?:(?!\n## )[\s\S])*\n)(?=\n## )/, (soFar) => `${soFar}\n### ${title}\n\n| Skill | Reach for it when… |\n| --- | --- |\n${row}`);
  }
  // A table left with no row goes with its title.
  pages.set('README.md', pages.get('README.md')!.replace(/\n### [^\n]+\n\n\| Skill \|[^\n]*\n\| --- [^\n]*\n(?=\n)/g, ''));
  return pages;
}

export { quotes, QUOTING };

/** Compares the pages with what the collection gives and optionally writes them. */
export function syncPages(root: string, write: boolean): Drift[] {
  const drift: Drift[] = [];
  for (const [file, text] of currentPages(root)) {
    const at = path.join(root, ...file.split('/'));
    if (normalize(readText(at)) === text) continue;
    drift.push({ path: file, kind: 'changed' });
    if (write) fs.writeFileSync(at, text);
  }
  return drift;
}
