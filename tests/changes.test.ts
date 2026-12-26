// `changes` compares the built collection with a git ref, in throwaway repositories.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { changesSince, defaultRef, formatChanges } from '../tools/lib/changes.ts';
import { compile } from '../tools/lib/compile.ts';
import { loadProject } from '../tools/lib/project.ts';
import { sync } from '../tools/lib/sync.ts';
import { candidate, project, skill } from './helpers.ts';
import type { Tree } from './helpers.ts';

const git = (root: string, ...args: string[]) => {
  const r = spawnSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', '-c', 'core.autocrlf=false', ...args], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
};

/** Writes a source tree over `root`, builds it and commits. */
function commit(root: string, tree: Tree, tag?: string): void {
  for (const dir of ['src', 'shared', 'evals']) fs.rmSync(path.join(root, dir), { recursive: true, force: true });
  for (const [rel, text] of Object.entries(tree)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
  }
  sync(root, compile(loadProject(root)).outputs, true);
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '--allow-empty', '-m', 'x');
  if (tag) git(root, 'tag', tag);
}

const repo = () => {
  const root = project({ 'first.txt': 'x' });
  git(root, 'init', '-q');
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'init');
  return root;
};

const at = (version: string): Tree => ({ ...candidate(), 'package.json': JSON.stringify({ version, license: 'MIT' }) });

test('with no tag the root commit is compared, and a ref without an index counts as empty', () => {
  const root = repo();
  commit(root, at('0.1.0'));
  assert.equal(defaultRef(root), git(root, 'rev-list', '--max-parents=0', 'HEAD'));
  const c = changesSince(root);
  assert.deepEqual([c.from, c.added, c.removed, c.changed], [null, ['alpha'], [], []]);
  assert.match(formatChanges(c), /no built collection to 0\.1\.0[\s\S]*Added skills[\s\S]*alpha/);
});

test('a version bump alone changes no skill, and the latest tag is the default', () => {
  const root = repo();
  commit(root, at('0.1.0'), 'v0.1.0');
  commit(root, at('0.2.0'));
  assert.equal(defaultRef(root), 'v0.1.0');
  assert.match(formatChanges(changesSince(root)), /No skill changed/);
});

test('entry, reference and skill changes are reported', () => {
  const root = repo();
  commit(root, at('0.1.0'), 'v0.1.0');
  const next = at('0.2.0');
  next['src/alpha/references/more.md'] = '# More\n\nText.\n';
  next['src/alpha/skill.template.md'] = next['src/alpha/skill.template.md']!.replace('Stop when resolved.', 'Read [more](references/more.md). Stop.');
  next['src/alpha/references/rule.md'] += '\nAnother line.\n';
  next['src/beta/skill.template.md'] = skill('beta', 'A body that is long enough to count as an entry here.');
  commit(root, next, 'v0.2.0');
  const c = changesSince(root, 'v0.1.0');
  assert.deepEqual(c.added, ['beta']);
  assert.deepEqual(c.changed, [{ name: 'alpha', entry: true, added: ['more.md'], removed: [], changed: ['rule.md'] }]);

  const last = at('0.3.0');
  commit(root, last);
  const back = changesSince(root);
  assert.equal(back.ref, 'v0.2.0');
  assert.deepEqual(back.removed, ['beta']);
  assert.deepEqual(back.changed[0]!.removed, ['more.md']);
});

test('a ref that is not a commit is rejected', () => {
  const root = repo();
  commit(root, at('0.1.0'));
  for (const ref of ['nope', '--output=x']) assert.throws(() => changesSince(root, ref), /not a commit/);
});
