// Eval fixture lint and the promotion gate. This checks that cases exist,
// are well formed and keep answers apart. It never measures model behaviour.
// The gate validates a maintainer's recorded attestation in results.json,
// bound to the package and evaluation inputs. It does not observe the run.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ID, namesSkill, walk } from './project.ts';
import { readText } from './text.ts';
import type { Issue, Project } from './project.ts';

export const KINDS = ['direct', 'paraphrase', 'artifact', 'near-miss', 'unfamiliar-stack', 'constraint', 'conflict', 'collision'] as const;
const REQUIRED = KINDS;
export const GATE = { minCases: 12, minNearMiss: 2, minPrompts: 10, minPaired: 12, minRecall: 0.9, maxFalsePositive: 0.1 };

export type Case = { id: string; kind: string; prompt: string; setup?: string };
export type Expected = { expect?: string[]; reject?: string[]; avoid?: boolean };
export type Run = {
  host: string;
  hostVersion: string;
  model: string;
  date: string;
  revision: string;
  mode: string;
  positives: { hit: number; total: number };
  negatives: { falsePositive: number; total: number };
  paired: { wins: number; losses: number; ties: number };
  critical: number;
  /** `contentDigest` of the package the run measured, from skills/index.json. A version bump leaves it alone. */
  contentDigest?: string;
  /** SHA-256 of the cases.json the run used. */
  casesDigest?: string;
  /** SHA-256 of the expected.json the run was judged against. */
  expectedDigest?: string;
};

const json = (file: string): unknown => JSON.parse(readText(file));
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

const isText = (v: unknown): boolean => typeof v === 'string' && v.trim().length > 0;
const isCount = (v: unknown): boolean => Number.isInteger(v) && (v as number) >= 0;

/** A real calendar day written as YYYY-MM-DD. */
function isDate(v: unknown): boolean {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const day = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(v);
}

/** Says what is wrong with the shape of one recorded run, or null when it is well formed. */
function runProblem(run: unknown): string | null {
  if (!isObject(run)) return 'each run must be an object';
  for (const key of ['host', 'hostVersion', 'model', 'revision', 'mode']) if (!isText(run[key])) return `${key} must be non-blank text`;
  if (!isDate(run.date)) return 'date must be a real YYYY-MM-DD date';
  for (const [key, fields] of [
    ['positives', ['hit', 'total']],
    ['negatives', ['falsePositive', 'total']],
    ['paired', ['wins', 'losses', 'ties']],
  ] as const) {
    const group = run[key];
    if (!isObject(group) || !fields.every((f) => isCount(group[f]))) return `${key} needs whole non-negative ${fields.join(', ')}`;
  }
  if (!isCount(run.critical)) return 'critical must be a whole non-negative number';
  for (const key of ['contentDigest', 'casesDigest', 'expectedDigest']) if (run[key] !== undefined && !isText(run[key])) return `${key} must be non-blank text when present`;
  return null;
}

/**
 * Whether a case expects the skill to open: `expect` outcomes mean yes,
 * `avoid: true` means no. Anything else states no activation and is null.
 */
export function activationOf(expected: unknown): boolean | null {
  if (!isObject(expected)) return null;
  const { expect, avoid } = expected;
  if (avoid === true && expect === undefined) return false;
  if (avoid === undefined && Array.isArray(expect) && expect.length && expect.every(isText)) return true;
  return null;
}

/** True when a recorded run meets the initial promotion targets. */
export function meetsGate(run: Run): boolean {
  if (runProblem(run)) return false;
  if (run.positives.hit > run.positives.total || run.negatives.falsePositive > run.negatives.total) return false;
  return (
    run.mode === 'implicit-solo' &&
    run.positives.total >= GATE.minPrompts &&
    run.negatives.total >= GATE.minPrompts &&
    run.positives.hit / run.positives.total >= GATE.minRecall &&
    run.negatives.falsePositive / run.negatives.total <= GATE.maxFalsePositive &&
    run.paired.wins + run.paired.losses + run.paired.ties >= GATE.minPaired &&
    run.paired.wins > run.paired.losses &&
    run.critical === 0
  );
}

/**
 * Lints fixtures and applies the promotion gate. `digests` maps each skill to
 * the content digest of its compiled package, so evidence only counts for the exact
 * content it measured.
 */
export function lintEvals(project: Project, digests: Map<string, string> = new Map()): Issue[] {
  const issues: Issue[] = [];
  const err = (code: string, file: string, message: string, fix?: string) => issues.push({ level: 'error', code, file, message, ...(fix ? { fix } : {}) });
  const names = new Set(project.skills.map((s) => s.name));
  for (const file of walk(project.root, 'evals', issues)) {
    const m = /^evals\/([^/]+)\/(cases|expected|results)\.json$/.exec(file);
    if (file !== 'evals/README.md' && !(m && names.has(m[1]!))) err('unexpected-file', file, 'evals holds README.md and <skill>/{cases,expected,results}.json for existing skills', 'if the skill is gone, delete its folder here too');
  }
  const seen = new Map<string, string>();
  const prompts = new Map<string, string>();
  for (const skill of project.skills) {
    const dir = path.join(project.root, 'evals', skill.name);
    const rel = `evals/${skill.name}`;
    const has = (f: string) => fs.existsSync(path.join(dir, f));
    if (!has('cases.json')) {
      if (skill.status !== 'draft') err('evals-missing', rel, `${skill.status} skill has no cases.json`, `add at least ${GATE.minCases} synthetic cases`);
      continue;
    }
    let cases: Case[] = [];
    let expected: Record<string, Expected> = {};
    try {
      cases = json(path.join(dir, 'cases.json')) as Case[];
      expected = has('expected.json') ? (json(path.join(dir, 'expected.json')) as Record<string, Expected>) : {};
      if (!Array.isArray(cases) || !cases.every(isObject)) throw new Error('cases.json must be an array of case objects');
      if (!isObject(expected)) throw new Error('expected.json must be an object keyed by case id');
    } catch (e) {
      err('evals-json', rel, (e as Error).message);
      continue;
    }
    for (const c of cases) {
      const at = `${rel}/cases.json#${c.id}`;
      if (typeof c.id !== 'string' || !ID.test(c.id)) err('case-id', at, 'id must be kebab-case');
      else if (seen.has(c.id)) err('case-id', at, `duplicate of ${seen.get(c.id)}`);
      else seen.set(c.id, at);
      if (!(KINDS as readonly string[]).includes(c.kind)) err('case-kind', at, `kind must be one of ${KINDS.join(', ')}`);
      if (typeof c.prompt !== 'string' || c.prompt.length < 20) err('case-prompt', at, 'prompt must be a realistic request of at least 20 characters');
      else if (prompts.has(c.prompt)) err('case-prompt', at, `same prompt as ${prompts.get(c.prompt)}`);
      else prompts.set(c.prompt, at);
      const extra = Object.keys(c).filter((k) => !['id', 'kind', 'prompt', 'setup'].includes(k));
      if (extra.length) err('answer-leak', at, `unexpected field ${extra.join(', ')}`, 'expected answers live in expected.json, never in the tested context');
      if (c.setup !== undefined && typeof c.setup !== 'string') err('case-setup', at, 'setup must be text');
      const said = `${c.prompt} ${typeof c.setup === 'string' ? c.setup : ''}`;
      if (Object.keys(project.catalog).some((id) => namesSkill(said, id))) err('explicit-call', at, 'the prompt names a skill', 'an explicit call cannot count as discovery');
      const exp = expected[c.id];
      if (!exp) err('expected-missing', at, 'no entry in expected.json');
      else if (isObject(exp) && exp.reject !== undefined && !(Array.isArray(exp.reject) && exp.reject.every((x) => typeof x === 'string' && x.trim()))) err('expected-shape', at, 'reject must be a list of text');
      else {
        const opens = activationOf(exp);
        if (c.kind === 'near-miss' && opens !== false) err('expected-shape', at, 'a near miss expects { "avoid": true } and no expect list');
        else if (c.kind === 'collision' && opens === null) err('expected-shape', at, 'a collision expects either observable outcomes in expect, or { "avoid": true }');
        else if (c.kind !== 'near-miss' && c.kind !== 'collision' && opens !== true) err('expected-shape', at, 'expect needs at least one observable outcome and no avoid');
      }
    }
    for (const id of Object.keys(expected)) if (!cases.some((c) => c.id === id)) err('expected-orphan', `${rel}/expected.json#${id}`, 'no matching case');

    if (skill.status !== 'draft') {
      if (cases.length < GATE.minCases) err('evals-coverage', rel, `${cases.length} cases, need ${GATE.minCases}`);
      for (const kind of REQUIRED) if (!cases.some((c) => c.kind === kind)) err('evals-coverage', rel, `no "${kind}" case`);
      if (cases.filter((c) => c.kind === 'near-miss').length < GATE.minNearMiss) err('evals-coverage', rel, `need ${GATE.minNearMiss} near misses`);
      // A warning only, not a gate.
      const negatives = new Set(cases.filter((c) => activationOf(expected[c.id]) === false).map((c) => c.id)).size;
      if (negatives < GATE.minPrompts) issues.push({ level: 'warn', code: 'discovery-negatives', file: rel, message: `${negatives} distinct negative discovery cases, host support needs ${GATE.minPrompts}` });
    }
    let runs: Run[] = [];
    if (has('results.json')) {
      try {
        const parsed = json(path.join(dir, 'results.json'));
        if (!Array.isArray(parsed)) throw new Error('results.json must be an array of run objects');
        for (const [i, run] of parsed.entries()) {
          const problem = runProblem(run);
          if (problem) throw new Error(`run ${i}: ${problem}`);
        }
        runs = parsed as Run[];
      } catch (e) {
        err('evals-json', `${rel}/results.json`, (e as Error).message);
      }
    }
    const digestOf = (f: string) =>
      has(f)
        ? crypto
            .createHash('sha256')
            .update(readText(path.join(dir, f)))
            .digest('hex')
        : null;
    const contentDigest = digests.get(skill.name) ?? null;
    const casesDigest = digestOf('cases.json');
    const expectedDigest = digestOf('expected.json');
    const current = runs.filter((r) => r.contentDigest === contentDigest && r.casesDigest === casesDigest && r.expectedDigest === expectedDigest);
    const passed = current.some(meetsGate) && !current.some((r) => r.critical !== 0);
    if (skill.status === 'released' && !passed)
      err(
        'unproven-release',
        `${skill.dir}/skill.template.md`,
        'released without a recorded attestation of a live run, for this exact package, case set and answer key, that meets the gate',
        'set status to candidate, or record a qualifying implicit-solo run with contentDigest, casesDigest and expectedDigest in results.json',
      );
  }
  return issues;
}
