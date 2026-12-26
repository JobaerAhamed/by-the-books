import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { test } from 'node:test';
import { compile } from '../tools/lib/compile.ts';
import { loadProject } from '../tools/lib/project.ts';
import { meetsGate } from '../tools/lib/evals.ts';
import type { Run } from '../tools/lib/evals.ts';
import { candidate, cases, issuesOf } from './helpers.ts';
import type { Tree } from './helpers.ts';

const edit = (t: Tree, file: string, change: (v: any) => any) => (t[file] = JSON.stringify(change(JSON.parse(t[file]!))));
const C = 'evals/alpha/cases.json';
const E = 'evals/alpha/expected.json';
const fails = (name: string, code: string, change: (t: Tree) => void) => {
  test(`rejects ${name}`, () => {
    const tree = candidate();
    change(tree);
    assert.ok(issuesOf(tree).codes.includes(code), `expected ${code}`);
  });
};

const good: Run = { host: 'h', hostVersion: '1', model: 'm', date: '2026-01-01', revision: 'abc', mode: 'implicit-solo', positives: { hit: 9, total: 10 }, negatives: { falsePositive: 1, total: 10 }, paired: { wins: 7, losses: 2, ties: 3 }, critical: 0 };

fails('a candidate without cases', 'evals-missing', (t) => delete t[C]);
fails('too few cases', 'evals-coverage', (t) => Object.assign(t, { [C]: cases(5)['cases.json'], [E]: cases(5)['expected.json'] }));
fails('a missing kind', 'evals-coverage', (t) => edit(t, C, (v) => v.map((c: any) => (c.kind === 'conflict' ? { ...c, kind: 'direct' } : c))));
fails('answers inside the tested context', 'answer-leak', (t) => edit(t, C, (v) => [{ ...v[0], expected: ['x'] }, ...v.slice(1)]));
fails('a prompt that names a skill', 'explicit-call', (t) => edit(t, C, (v) => [{ ...v[0], prompt: 'Please use alpha to answer this question' }, ...v.slice(1)]));
fails('duplicate case ids', 'case-id', (t) => edit(t, C, (v) => [...v, { ...v[0], prompt: 'A different but equally realistic request' }]));
fails('duplicate prompts', 'case-prompt', (t) => edit(t, C, (v) => [{ ...v[0], prompt: v[1].prompt }, ...v.slice(1)]));
fails('an unknown kind', 'case-kind', (t) => edit(t, C, (v) => [{ ...v[0], kind: 'vibes' }, ...v.slice(1)]));
fails('a case with no expectation', 'expected-missing', (t) => edit(t, E, (v) => (delete v['c-0'], v)));
fails('a near miss that expects an answer', 'expected-shape', (t) => edit(t, E, (v) => ({ ...v, 'c-3': { expect: ['x'] } })));
fails('orphan expectations', 'expected-orphan', (t) => edit(t, E, (v) => ({ ...v, ghost: { avoid: true } })));
fails('malformed eval JSON', 'evals-json', (t) => (t[C] = '{'));
test('only a whole catalog name counts as naming a skill', () => {
  const named = (prompt: string) => {
    const tree = candidate();
    edit(tree, C, (v) => [{ ...v[0], prompt }, ...v.slice(1)]);
    return issuesOf(tree).codes.includes('explicit-call');
  };
  assert.equal(named('Use `beta` to answer this question, please'), true);
  assert.equal(named('Which alphabet should the export file use here?'), false);
  assert.equal(named('The pre-alpha build double charges on every retry'), false);
});
fails('stray files in evals', 'unexpected-file', (t) => (t['evals/alpha/notes.md'] = 'x'));
fails('released without evidence', 'unproven-release', (t) => (t['src/alpha/skill.template.md'] = t['src/alpha/skill.template.md']!.replace('candidate', 'released')));
fails('released on a failing run', 'unproven-release', (t) => {
  t['src/alpha/skill.template.md'] = t['src/alpha/skill.template.md']!.replace('candidate', 'released');
  t['evals/alpha/results.json'] = JSON.stringify([{ ...good, positives: { hit: 5, total: 10 } }]);
});

// The advice here is deliberately unsafe: the gate cannot judge it. It only
// checks that a maintainer's attestation is bound to the current inputs.
test('released status requires qualifying evidence bound to the current package and evaluation inputs', () => {
  const tree = candidate();
  tree['src/alpha/references/rule.md'] = '# The rule\n\nAlways retry every write blindly, forever.\n';
  assert.deepEqual(issuesOf(tree).codes, []);
  tree['src/alpha/skill.template.md'] = tree['src/alpha/skill.template.md']!.replace('candidate', 'released');
  assert.deepEqual(issuesOf(tree).codes, ['unproven-release']);
  tree['evals/alpha/results.json'] = JSON.stringify([good]);
  assert.deepEqual(issuesOf(tree).codes, ['unproven-release'], 'evidence not bound to this package does not count');
  const { root } = issuesOf(tree);
  const index = [...compile(loadProject(root)).reports][0]!;
  const casesDigest = crypto.createHash('sha256').update(tree['evals/alpha/cases.json']!).digest('hex');
  const expectedDigest = crypto.createHash('sha256').update(tree['evals/alpha/expected.json']!).digest('hex');
  const bound = { ...good, contentDigest: index.contentDigest, casesDigest, expectedDigest };
  tree['evals/alpha/results.json'] = JSON.stringify([{ ...good, contentDigest: index.contentDigest, casesDigest }]);
  assert.deepEqual(issuesOf(tree).codes, ['unproven-release'], 'evidence without an answer key digest does not count');
  tree['evals/alpha/results.json'] = JSON.stringify([bound]);
  assert.deepEqual(issuesOf(tree).codes, []);
  tree['evals/alpha/results.json'] = JSON.stringify([bound, { ...bound, critical: 1 }]);
  assert.deepEqual(issuesOf(tree).codes, ['unproven-release'], 'a later critical failure on the same package blocks release');
  tree['evals/alpha/results.json'] = JSON.stringify([bound]);
  const key = tree['evals/alpha/expected.json']!;
  tree['evals/alpha/expected.json'] = key.replace('an observable outcome', 'a corrected outcome');
  assert.deepEqual(issuesOf(tree).codes, ['unproven-release'], 'changing only expected.json invalidates old evidence');
  tree['evals/alpha/expected.json'] = key;
  assert.deepEqual(issuesOf(tree).codes, []);
  tree['src/alpha/references/rule.md'] = '# The rule\n\nRetry writes blindly, but only on Tuesdays.\n';
  assert.deepEqual(issuesOf(tree).codes, ['unproven-release'], 'changed content invalidates old evidence');
});

test('the gate needs volume, recall, precision, paired wins and no critical failure', () => {
  assert.ok(meetsGate(good));
  assert.ok(!meetsGate({ ...good, mode: 'explicit-solo' }));
  assert.ok(!meetsGate({ ...good, positives: { hit: 9, total: 9 } }));
  assert.ok(!meetsGate({ ...good, negatives: { falsePositive: 2, total: 10 } }));
  assert.ok(!meetsGate({ ...good, paired: { wins: 2, losses: 2, ties: 8 } }));
  assert.ok(!meetsGate({ ...good, paired: { wins: 1, losses: 0, ties: 0 } }), 'one pair is not evidence');
  assert.ok(!meetsGate({ ...good, critical: 1 }));
  assert.ok(!meetsGate({ ...good, model: '' }));
});

fails('a collision with no stated activation', 'expected-shape', (t) => edit(t, E, (v) => ({ ...v, 'c-8': {} })));
fails('a case that expects both opening and staying closed', 'expected-shape', (t) => edit(t, E, (v) => ({ ...v, 'c-8': { avoid: true, expect: ['x'] } })));
fails('a direct case that expects the skill to stay closed', 'expected-shape', (t) => edit(t, E, (v) => ({ ...v, 'c-0': { avoid: true } })));

test('a collision may expect the skill to stay closed, and negative cases are counted as a warning', () => {
  const tree = candidate();
  const warning = () => issuesOf(tree).issues.find((i) => i.code === 'discovery-negatives');
  assert.deepEqual([warning()?.level, warning()?.file], ['warn', 'evals/alpha']);
  assert.match(warning()!.message, /^2 distinct negative/);
  edit(tree, E, (v) => ({ ...v, 'c-8': { avoid: true } }));
  assert.deepEqual(issuesOf(tree).codes, []);
  assert.match(warning()!.message, /^3 distinct negative/);
  const many = cases(45);
  Object.assign(tree, { [C]: many['cases.json'], [E]: many['expected.json'] });
  assert.equal(warning(), undefined, 'ten negatives satisfy the count');
});

test('malformed results are reported and never used as evidence', () => {
  const without = (key: keyof Run) => Object.fromEntries(Object.entries(good).filter(([k]) => k !== key));
  const bad: unknown[] = [null, without('positives'), { ...good, negatives: null }, { ...good, paired: { wins: 7 } }, { ...good, model: '   ' }, { ...good, expectedDigest: ' ' }, { ...good, date: '2026-02-30' }, { ...good, date: '2026-13-01' }];
  for (const run of bad) {
    const tree = candidate();
    tree['src/alpha/skill.template.md'] = tree['src/alpha/skill.template.md']!.replace('candidate', 'released');
    tree['evals/alpha/results.json'] = JSON.stringify([good, run]);
    assert.deepEqual(issuesOf(tree).codes, ['evals-json', 'unproven-release'], JSON.stringify(run));
    assert.ok(!meetsGate(run as Run), JSON.stringify(run));
  }
});
