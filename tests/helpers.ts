// Builds throwaway project trees so every validator has a failing fixture.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { lintEvals } from '../tools/lib/evals.ts';
import { compile } from '../tools/lib/compile.ts';
import { loadProject } from '../tools/lib/project.ts';
import type { Issue } from '../tools/lib/project.ts';

export type Tree = Record<string, string>;

export const skill = (name: string, body: string, status = 'candidate', description = `Decide ${name} questions. Use for fixtures.`) => `---\nname: ${name}\ndescription: ${description}\nstatus: ${status}\n---\n\n${body}\n`;

export const principle = (id: string, body: string, extra = '') => `---\nid: ${id}\ntitle: Title of ${id}\nowner: alpha\nstatus: reviewed\nsources:\n  - Canary Source Book, ch. 1\n${extra}---\n${body}\n`;

const BODY = 'Find the caller and the guarantee it relies on. When a write may repeat, read [the rule](references/rule.md). Stop when resolved.';

/** A minimal valid project: two disciplines, one shared principle, one draft-free skill. */
export const base = (): Tree => ({
  'package.json': JSON.stringify({ version: '1.2.3', license: 'MIT' }),
  LICENSE: 'MIT License\n\nCopyright (c) Fixture\n',
  'shared/catalog.json': JSON.stringify({ alpha: { scope: 'a', boundary: 'b' }, beta: { scope: 'c', boundary: 'd' } }),
  'shared/principles/shared-rule.md': principle('shared-rule', 'Record the key with the effect in one atomic step.'),
  'src/alpha/skill.template.md': skill('alpha', BODY, 'draft'),
  'src/alpha/references/rule.md': '# The rule\n\n{{principle:shared-rule}}\n',
});

const made: string[] = [];
process.on('exit', () => {
  for (const dir of made) fs.rmSync(dir, { recursive: true, force: true });
});

export function project(tree: Tree): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'btb-test-'));
  made.push(root);
  for (const [rel, text] of Object.entries(tree)) {
    const abs = path.join(root, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, text);
  }
  return root;
}

export function issuesOf(tree: Tree): { codes: string[]; issues: Issue[]; outputs: Map<string, string>; root: string } {
  const root = project(tree);
  const p = loadProject(root);
  const compiled = compile(p);
  const issues = [...compiled.issues, ...lintEvals(p, new Map(compiled.reports.map((r) => [r.name, r.contentDigest])))];
  return { codes: issues.filter((i) => i.level === 'error').map((i) => i.code), issues, outputs: compiled.outputs, root };
}

export const cases = (n: number, prefix = 'c') => {
  const kinds = ['direct', 'paraphrase', 'artifact', 'near-miss', 'near-miss', 'unfamiliar-stack', 'constraint', 'conflict', 'collision'];
  const list = Array.from({ length: n }, (_, i) => ({ id: `${prefix}-${i}`, kind: kinds[i % kinds.length]!, prompt: `A realistic synthetic request number ${i} for ${prefix}` }));
  const expected = Object.fromEntries(list.map((c) => [c.id, c.kind === 'near-miss' ? { avoid: true } : { expect: ['an observable outcome'] }]));
  return { 'cases.json': JSON.stringify(list), 'expected.json': JSON.stringify(expected) };
};

export const candidate = (): Tree => {
  const c = cases(12);
  return { ...base(), 'src/alpha/skill.template.md': skill('alpha', BODY), 'evals/alpha/cases.json': c['cases.json'], 'evals/alpha/expected.json': c['expected.json'] };
};
