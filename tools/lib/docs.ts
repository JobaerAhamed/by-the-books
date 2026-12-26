#!/usr/bin/env node
// Checks what a person reads: every relative link and anchor resolves, the root
// README links every skill in the catalog and the documentation index leads to
// every page under docs/.
// `node tools/lib/docs.ts`, or with `--root <dir>` for another tree.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { plain, slug } from '../site/markdown.ts';
import { linkTargets, normalize, readText } from './text.ts';

const CATALOG = 'shared/catalog.json';

const withoutCode = (markdown: string) => markdown.replace(/^(```|~~~)[\s\S]*?^\1.*$/gm, '');

/** Links and images written as HTML, which the README banner needs. */
const htmlTargets = (markdown: string) =>
  [
    ...withoutCode(markdown)
      .replace(/`[^`\n]*`/g, '')
      .matchAll(/<[a-z][^<>]*?\s(?:src|srcset|href)="([^"]+)"/gi),
  ]
    .map((m) => m[1]!)
    .filter((t) => !/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(t));

/** The anchors a page offers, numbered the way repeated headings are. */
export function anchors(markdown: string): Set<string> {
  const seen = new Map<string, number>();
  const found = new Set<string>();
  for (const [, text] of withoutCode(markdown).matchAll(/^#{1,6}[ \t]+(.+?)[ \t]*$/gm)) {
    const base = slug(plain(text!));
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    found.add(n ? `${base}-${n}` : base);
  }
  return found;
}

export function checkDocs(root: string): { files: number; problems: string[] } {
  const problems: string[] = [];
  const at = (rel: string) => path.join(root, ...rel.split('/'));
  const read = (rel: string) => (fs.existsSync(at(rel)) ? normalize(readText(at(rel))) : '');
  const markdownIn = (dir: string): string[] =>
    fs.existsSync(at(dir))
      ? (fs.readdirSync(at(dir), { recursive: true }) as string[])
          .map((f) => `${dir}/${f.replaceAll('\\', '/')}`)
          .filter((f) => f.endsWith('.md'))
          .sort()
      : [];
  // Outside a git work tree nothing counts as ignored.
  const ignored = (rel: string) => spawnSync('git', ['-C', root, 'check-ignore', '-q', '--', rel]).status === 0;
  const files = [
    ...fs
      .readdirSync(root)
      .filter((f) => f.endsWith('.md') && !ignored(f))
      .sort(),
    ...markdownIn('docs'),
    ...markdownIn('.github'),
    ...(fs.existsSync(at('evals/README.md')) ? ['evals/README.md'] : []),
  ];

  for (const file of files) {
    const text = read(file);
    for (const target of [...linkTargets(text), ...htmlTargets(text)]) {
      const [before = '', hash] = target.split('#', 2);
      let name = before.split('?')[0]!;
      try {
        name = decodeURIComponent(name);
      } catch {
        // Not percent-encoded. Use it as written.
      }
      const rel = !name ? file : path.posix.normalize(name.startsWith('/') ? name.slice(1) : path.posix.join(path.posix.dirname(file), name));
      if (rel === '..' || rel.startsWith('../')) problems.push(`${file}: link leaves the repository: ${target}`);
      else if (!fs.existsSync(at(rel))) problems.push(`${file}: broken link: ${target}`);
      else if (hash && rel.endsWith('.md') && !anchors(read(rel)).has(hash.toLowerCase())) problems.push(`${file}: no heading for the anchor: ${target}`);
    }
  }

  let skills: string[] = [];
  try {
    skills = Object.keys(JSON.parse(read(CATALOG)) as object);
  } catch (e) {
    problems.push(`${CATALOG}: not readable JSON: ${(e as Error).message}`);
  }
  const listed = new Set(linkTargets(read('README.md')));
  for (const id of skills) {
    if (fs.existsSync(at('src')) && !fs.existsSync(at(`src/${id}`))) problems.push(`${CATALOG}: "${id}" has no folder src/${id}. If the skill is gone, take its entry out`);
    else if (!listed.has(`skills/${id}/SKILL.md`)) problems.push(`README.md: does not link skills/${id}/SKILL.md`);
  }

  // A page is found from the index, or from a section README that the index links.
  const pagesLinked = (page: string) => linkTargets(read(page)).map((t) => path.posix.join(path.posix.dirname(page), t.split('#')[0]!));
  const direct = pagesLinked('docs/README.md');
  const reached = new Set([...direct, ...direct.filter((f) => f.endsWith('/README.md')).flatMap(pagesLinked)]);
  for (const page of markdownIn('docs')) {
    if (page !== 'docs/README.md' && !reached.has(page)) problems.push(`docs/README.md: does not lead to ${page}`);
  }
  return { files: files.length, problems };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [flag, dir, ...rest] = process.argv.slice(2);
  if (rest.length || (flag !== undefined && (flag !== '--root' || !dir))) {
    console.error('Usage: node tools/lib/docs.ts [--root <dir>]');
    process.exit(2);
  }
  const { files, problems } = checkDocs(path.resolve(dir ?? '.'));
  if (problems.length) {
    console.error(problems.join('\n'));
    console.error(`Docs FAILED · ${problems.length} problem(s)`);
    process.exit(1);
  }
  console.log(`Docs OK · ${files} Markdown files`);
}
