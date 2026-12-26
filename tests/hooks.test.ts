// The pre-commit hook and the agent stop hook, each in a throwaway repository.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { project } from './helpers.ts';

const BAD = 'export const a = 1\nif (a) debugger;\n';
const GOOD = 'export const a = 1;\n';

const configs = Object.fromEntries(['.oxlintrc.json', '.oxfmtrc.json', '.rumdl.toml'].map((f) => [f, fs.readFileSync(f, 'utf8')]));
const { 'lint-staged': staged } = JSON.parse(fs.readFileSync('package.json', 'utf8')) as { 'lint-staged': object };

function repository(tree: Record<string, string> = {}) {
  const root = project({ ...configs, '.gitattributes': '* text=auto eol=lf\n', '.lintstagedrc.json': JSON.stringify(staged), 'ok.ts': GOOD, ...tree });
  const git = (...args: string[]) => assert.equal(spawnSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'core.hooksPath=', ...args]).status, 0, args.join(' '));
  git('init', '-q');
  git('add', '-A');
  git('commit', '-qm', 'base');
  const read = (...args: string[]) => spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' }).stdout;
  return { root, git, read };
}

const stop = (cwd: string, extra: object = {}) => {
  const r = spawnSync(process.execPath, [path.resolve('tools/stop-hook.ts')], { input: JSON.stringify({ hook_event_name: 'Stop', stop_hook_active: false, cwd, ...extra }), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout ? (JSON.parse(r.stdout) as { decision: string; reason: string }) : null;
};

/** Runs the command in the pre-commit hook. */
const preCommit = (root: string) => {
  const [, script, args] = /^exec node (\S+) (.+)$/m.exec(fs.readFileSync('.githooks/pre-commit', 'utf8'))!;
  const r = spawnSync(process.execPath, [path.resolve(script!), ...args!.split(' ')], { cwd: root, encoding: 'utf8', env: { ...process.env, PATH: `${path.resolve('node_modules/.bin')}${path.delimiter}${process.env.PATH}` } });
  return { ok: r.status === 0, output: `${r.stdout}${r.stderr}` };
};

test('the pre-commit hook repairs what is staged and leaves the rest alone', () => {
  const { root, git, read } = repository({ 'page.md': '# Page\n' });
  const file = path.join(root, 'ok.ts');
  const lines = (first: string, last: string) => `${first}\n${'// Between the two.\n'.repeat(5)}${last}\n`;
  fs.writeFileSync(file, lines('export const a   =   1', 'export const z = 1;'));
  fs.writeFileSync(path.join(root, 'page.md'), '# Page\n\n\n\nText\n');
  git('add', '-A');
  fs.writeFileSync(file, lines('export const a   =   1', 'export const z   =   2'));
  const result = preCommit(root);
  assert.equal(result.ok, true, result.output);
  assert.equal(read('show', ':ok.ts'), lines('export const a = 1;', 'export const z = 1;'));
  assert.equal(read('show', ':page.md'), '# Page\n\nText\n');
  assert.equal(fs.readFileSync(file, 'utf8'), lines('export const a = 1;', 'export const z   =   2'), 'the unstaged edit is still there, as typed');
  assert.equal(read('stash', 'list'), '', 'the stash is shared by every worktree');
});

test('the pre-commit hook refuses what it cannot repair', () => {
  const { root, git } = repository();
  fs.writeFileSync(path.join(root, 'ok.ts'), BAD);
  git('add', '-A');
  const result = preCommit(root);
  assert.equal(result.ok, false);
  assert.match(result.output, /debugger/i);
});

test('the pre-commit hook accepts generated files and a link to a page that is not staged', () => {
  const { root, git } = repository({ 'docs/a.md': '# A\n' });
  fs.mkdirSync(path.join(root, 'skills'));
  fs.writeFileSync(path.join(root, 'skills/x.md'), '# A\n# B\n');
  fs.writeFileSync(path.join(root, 'docs/b.md'), '# B\n\nSee [A](a.md).\n');
  git('add', '-A');
  assert.deepEqual(preCommit(root), { ok: true, output: '' });
  assert.equal(fs.readFileSync(path.join(root, 'skills/x.md'), 'utf8'), '# A\n# B\n');
});

test('the pre-commit hook stops at a secret, before lint', { skip: process.platform === 'win32' }, () => {
  const { root } = repository();
  fs.symlinkSync(path.resolve('node_modules'), path.join(root, 'node_modules'));
  const bin = project({});
  const run = (status: number) => {
    fs.writeFileSync(path.join(bin, 'gitleaks'), `#!/bin/sh\necho "scan $*"\nexit ${status}\n`, { mode: 0o755 });
    return spawnSync('sh', [path.resolve('.githooks/pre-commit')], { cwd: root, encoding: 'utf8', env: { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}` } });
  };
  const refused = run(1);
  assert.equal(refused.status, 1);
  assert.match(refused.stdout, /^scan git .*--staged .*--redact/);
  assert.match(refused.stderr, /Commit refused/);
  assert.equal(run(0).status, 0);
});

test('the stop hook is silent with nothing to report', () => {
  const { root } = repository({ 'bad.ts': BAD });
  assert.equal(stop(root), null, 'committed files are not its business');
  fs.writeFileSync(path.join(root, 'new.ts'), GOOD);
  assert.equal(stop(root), null);
  assert.equal(stop(project({})), null, 'not a repository');
});

test('the stop hook blocks on a changed file, says how to fix it, and only once', () => {
  const { root } = repository();
  fs.writeFileSync(path.join(root, 'new file.ts'), BAD);
  fs.writeFileSync(path.join(root, 'page.md'), '# A\n# B\n');
  const answer = stop(root);
  assert.equal(answer?.decision, 'block');
  assert.match(answer.reason, /pnpm run fix/);
  assert.match(answer.reason, /new file\.ts.*debugger/i);
  assert.match(answer.reason, /page\.md/);
  assert.equal(stop(root, { stop_hook_active: true }), null);
});

test('the stop hook checks generated files when a source changed', () => {
  const { root } = repository();
  fs.mkdirSync(path.join(root, 'src'));
  fs.writeFileSync(path.join(root, 'src/note.txt'), 'x');
  assert.match(stop(root)?.reason ?? '', /pnpm run build/);
});

test('the stop hook checks a tree with the tools of that tree', () => {
  // A worktree on a branch that changed the build: the tools of the checkout the session began in would call its output stale.
  const { root } = repository({ 'tools/btb.ts': 'process.exit(0);\n' });
  fs.mkdirSync(path.join(root, 'src'));
  fs.writeFileSync(path.join(root, 'src/note.txt'), 'x');
  assert.equal(stop(root), null);
});

test('the committed stop hook setting runs the script, and is silent where it does not exist', () => {
  const settings = JSON.parse(fs.readFileSync('.claude/settings.json', 'utf8')) as { hooks: { Stop: { hooks: { command: string; args: string[] }[] }[] } };
  const hook = settings.hooks.Stop[0]!.hooks[0]!;
  const { root } = repository();
  fs.writeFileSync(path.join(root, 'bad.ts'), BAD);
  const from = (projectDir: string) =>
    spawnSync(
      hook.command,
      hook.args.map((a) => a.replace('${CLAUDE_PROJECT_DIR}', projectDir)),
      { input: JSON.stringify({ cwd: root }), encoding: 'utf8' },
    );
  const here = from(path.resolve('.'));
  assert.equal(here.status, 0, here.stderr);
  assert.match(here.stdout, /"decision":"block"/);
  // A session that began in a checkout of a branch without the script.
  const without = from(project({}));
  assert.deepEqual([without.status, without.stdout, without.stderr], [0, '', '']);
});
