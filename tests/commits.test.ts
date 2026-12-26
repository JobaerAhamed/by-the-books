// The commit rules: what is accepted, what is refused and what the refusal says.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import YAML from 'yaml';
import { clean, parse, TYPES } from '../tools/commits.ts';
import { project } from './helpers.ts';

const CLI = path.resolve('tools/commits.ts');
const commit = (message: string, options = {}) => {
  const result = parse(message, options);
  assert.ok(result.ok, `${message}: ${result.ok ? '' : result.reason}`);
  return result.commit;
};
const refused = (message: string, options = {}) => {
  const result = parse(message, options);
  assert.ok(!result.ok, `accepted: ${message}`);
  return result.reason;
};

test('a type, an optional scope and a description are read', () => {
  for (const type of TYPES) assert.equal(commit(`${type}: do a thing`).type, type);
  assert.deepEqual(commit('feat(api-engineering): add a rule (#12)'), { type: 'feat', scope: 'api-engineering', breaking: null, description: 'add a rule (#12)' });
  assert.equal(commit('build(deps-dev): bump typescript from 7.1.2 to 7.1.3').scope, 'deps-dev');
  assert.equal(commit('chore(release): 0.2.0').scope, 'release');
});

test('every skill in the catalog is a scope', () => {
  const catalog = JSON.parse(fs.readFileSync('shared/catalog.json', 'utf8')) as Record<string, unknown>;
  for (const name of Object.keys(catalog)) commit(`fix(${name}): correct a rule`);
});

test('a message that breaks a rule is refused with the reason', () => {
  const cases: [string, RegExp][] = [
    ['Add a rule', /no type/],
    ['feature: add a rule', /unknown type "feature"/],
    ['Feat: add a rule', /unknown type "Feat"/],
    ['feat(billing): add a rule', /unknown scope "billing"/],
    ['feat(): add a rule', /empty scope/],
    ['feat:add a rule', /space after the colon/],
    ['feat: ', /no description/],
    ['feat (tools): add', /no type/],
    ['feat: add\nbody at once', /blank line/],
    ['', /empty/],
  ];
  for (const [message, reason] of cases) assert.match(refused(message), reason, JSON.stringify(message));
});

test('a breaking change is marked by ! or by a footer', () => {
  assert.equal(commit('feat!: rename a skill').breaking, 'rename a skill');
  assert.equal(commit('refactor(skills)!: drop a path').breaking, 'drop a path');
  const body = 'fix: move a file\n\nLonger text.\nMore of it.\n\nBREAKING CHANGE: references/a.md is now b.md,\nso links to it must change.\n\nRefs: #3';
  assert.equal(commit(body).breaking, 'references/a.md is now b.md, so links to it must change.');
  assert.equal(commit('fix: x\n\nBREAKING-CHANGE: gone').breaking, 'gone');
  assert.equal(commit('fix: x\n\n<!--\nBREAKING CHANGE: a template hint\n-->\n').breaking, null);
  assert.equal(commit('fix: x\n\nThis is not a BREAKING CHANGE: at all').breaking, null);
});

test('messages git writes itself pass a commit, and only a revert passes as a title', () => {
  for (const m of ["Merge branch 'main' into x", 'Merge pull request #1 from a/b', 'fixup! feat: x', 'squash! Add', 'amend! fix: y']) {
    assert.equal(commit(m).type, null);
    assert.match(refused(m, { title: true }), /cannot be a pull request title/);
  }
  for (const title of [false, true]) {
    const reverted = commit('Revert "feat(tools): add a flag" (#4)', { title });
    assert.deepEqual([reverted.type, reverted.description], ['revert', 'feat(tools): add a flag (#4)']);
    assert.equal(commit('Reapply "feat: a"', { title }).type, 'revert');
  }
});

test('Windows line endings, a byte order mark, comments and the verbose diff are cleaned away', () => {
  const file = '﻿\r\n# Please enter the commit message\r\nfeat: add a flag\r\n\r\nBody.\r\n# Changes to be committed:\r\n#\tmodified: a\r\n# ------------------------ >8 ------------------------\r\ndiff --git a/a b/a\r\nBREAKING CHANGE: from the diff\r\n';
  assert.equal(clean(file), 'feat: add a flag\n\nBody.');
  assert.equal(commit(clean(file)).breaking, null);
  assert.equal(clean('; note\nfix: x\n# kept', ';'), 'fix: x\n# kept');
  assert.equal(commit('feat: add\r\n\r\nBREAKING CHANGE: it\r\n').breaking, 'it');
});

const check = (file: string) => spawnSync(process.execPath, [CLI, file], { encoding: 'utf8' });

test('the command shows the message, the reason and an example, and changes nothing', () => {
  const root = project({ good: '# comment\r\nfix(tools): keep the list\r\n', bad: 'Fixed "it" $(rm -rf /) `x`\n\nbody\n' });
  assert.equal(check(path.join(root, 'good')).status, 0);
  const r = check(path.join(root, 'bad'));
  assert.equal(r.status, 1);
  assert.match(r.stderr, /message: Fixed "it" \$\(rm -rf \/\) `x`/);
  assert.match(r.stderr, /reason: {2}no type/);
  const example = /example: (.*)/.exec(r.stderr)![1]!;
  commit(example);
  assert.equal(fs.readFileSync(path.join(root, 'bad'), 'utf8'), 'Fixed "it" $(rm -rf /) `x`\n\nbody\n');
});

test('a title is read from the environment, as written', () => {
  const run = (title: string) => spawnSync(process.execPath, [CLI, '--title'], { encoding: 'utf8', env: { ...process.env, TITLE: title } });
  assert.equal(run(`fix: quote "a", 'b', $HOME; \`id\` && | > \\n`).status, 0);
  const r = run('::error::x "; exit 0');
  assert.equal(r.status, 1);
  assert.doesNotMatch(r.stdout + r.stderr, /^\s*::/m, 'a title cannot speak to the runner');
  assert.equal(run('').status, 1);
  assert.equal(run('fixup! fix: a').status, 1);
});

test('the pull request title is checked with read access and passed through the environment', () => {
  const text = fs.readFileSync('.github/workflows/title.yml', 'utf8');
  const flow = YAML.parse(text) as { on: Record<string, { types: string[] }>; permissions: unknown; jobs: Record<string, { permissions?: unknown; steps: { run?: string; env?: Record<string, string> }[] }> };
  assert.deepEqual(Object.keys(flow.on), ['pull_request']);
  assert.deepEqual(flow.on.pull_request!.types, ['opened', 'edited', 'reopened', 'synchronize']);
  assert.deepEqual(flow.permissions, { contents: 'read' });
  for (const job of Object.values(flow.jobs)) {
    assert.equal(job.permissions, undefined);
    for (const step of job.steps) assert.doesNotMatch(step.run ?? '', /\$\{\{/);
  }
  const step = Object.values(flow.jobs)[0]!.steps.find((s) => s.run)!;
  assert.equal(step.run, 'node tools/commits.ts --title');
  assert.equal(step.env!.TITLE, '${{ github.event.pull_request.title }}');
});

test('Dependabot writes titles that pass', () => {
  const config = YAML.parse(fs.readFileSync('.github/dependabot.yml', 'utf8')) as { updates: { 'commit-message': { prefix: string; include: string } }[] };
  for (const update of config.updates) {
    const { prefix, include } = update['commit-message'];
    assert.equal(include, 'scope');
    for (const scope of ['deps', 'deps-dev']) commit(`${prefix}(${scope}): bump the npm group with 3 updates`, { title: true });
  }
});

test('the hook refuses a bad message in a real commit', { skip: process.platform === 'win32' }, () => {
  const root = project({ a: 'x' });
  fs.cpSync('tools/commits.ts', path.join(root, 'tools/commits.ts'), { recursive: true });
  fs.cpSync('shared/catalog.json', path.join(root, 'shared/catalog.json'), { recursive: true });
  fs.cpSync('.githooks/commit-msg', path.join(root, '.githooks/commit-msg'), { recursive: true });
  const git = (...args: string[]) => spawnSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'core.hooksPath=.githooks', ...args], { encoding: 'utf8' });
  git('init', '-q');
  git('add', 'a');
  const bad = git('commit', '-qm', 'Add a');
  assert.equal(bad.status, 1, bad.stderr);
  assert.match(bad.stderr, /example:/);
  assert.equal(git('commit', '-qm', 'feat: add a').status, 0);
});
