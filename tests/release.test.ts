// Release archives, workflows, adapter manifests and where hosts may be named.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import YAML from 'yaml';
import { MARKETPLACE, openCodePackages } from '../tools/lib/adapters.ts';
import { AGENTS, CHECKED } from '../tools/lib/agents.ts';
import { compile, VENDOR } from '../tools/lib/compile.ts';
import { loadProject } from '../tools/lib/project.ts';
import { sync } from '../tools/lib/sync.ts';
import { checkArchives } from '../tools/lib/release.ts';
import { archives, replaceDir, zip } from '../tools/lib/zip.ts';
import { BUMPS, bump, decide, moveUnreleased, plan, section } from '../tools/release.ts';
import type { Facts } from '../tools/release.ts';
import { renderSite } from '../tools/site.ts';
import { candidate, project } from './helpers.ts';

const named = () => ({ ...candidate(), 'package.json': JSON.stringify({ name: 'n', description: 'd.', author: 'a', version: '1.2.3', license: 'MIT' }) });

const packed = () => {
  const root = project(candidate());
  const compiled = compile(loadProject(root));
  sync(root, compiled.outputs, true);
  replaceDir(path.join(root, 'dist'), archives(compiled.outputs, '1.2.3'));
  return root;
};

test('fresh archives pass the release check', () => {
  assert.deepEqual(checkArchives(packed()), []);
});

test('a changed, stray, incomplete or wrongly licensed archive fails it', () => {
  const tampered = packed();
  fs.appendFileSync(path.join(tampered, 'dist/alpha-1.2.3.zip'), 'x');
  assert.match(checkArchives(tampered).join(), /checksum differs/);

  const stray = packed();
  fs.writeFileSync(path.join(stray, 'dist/extra.zip'), 'x');
  assert.match(checkArchives(stray).join(), /does not hold exactly/);

  const relicensed = packed();
  fs.writeFileSync(path.join(relicensed, 'LICENSE'), 'other terms\n');
  assert.match(checkArchives(relicensed).join(), /LICENSE differs/);

  const short = packed();
  const file = path.join(short, 'dist/alpha-1.2.3.zip');
  const before = fs.readFileSync(path.join(short, 'dist/SHA256SUMS'), 'utf8');
  fs.writeFileSync(file, zip(new Map([['alpha/SKILL.md', 'x']])));
  const sum = (bytes: Buffer) => crypto.createHash('sha256').update(bytes).digest('hex');
  fs.writeFileSync(path.join(short, 'dist/SHA256SUMS'), before.replace(/^.*(?=  alpha-)/m, sum(fs.readFileSync(file))));
  assert.match(checkArchives(short).join(), /unexpected or missing entries/);
});

type Job = { permissions?: Record<string, string>; environment?: string; if?: string; needs?: string | string[]; steps: { uses?: string; run?: string }[] };
type Workflow = { on: Record<string, unknown>; permissions: Record<string, string>; jobs: Record<string, Job> };
const workflow = (name: string) => YAML.parse(fs.readFileSync(`.github/workflows/${name}`, 'utf8')) as Workflow;

test('workflow actions are pinned to full commits', () => {
  for (const name of fs.readdirSync('.github/workflows')) {
    for (const line of fs
      .readFileSync(`.github/workflows/${name}`, 'utf8')
      .split('\n')
      .filter((l) => /\buses:/.test(l))) {
      assert.match(line, /uses: (actions|zizmorcore)\/[\w-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/, `${name}: ${line}`);
    }
  }
});

test('mise and package.json name the same pnpm', () => {
  const pinned = /^pnpm = "(.+)"$/m.exec(fs.readFileSync('mise.toml', 'utf8'))?.[1];
  assert.equal(`pnpm@${pinned}`, (JSON.parse(fs.readFileSync('package.json', 'utf8')) as { packageManager: string }).packageManager);
});

test('the release workflow publishes from one job, behind the gate and an environment', () => {
  const release = workflow('release.yml');
  assert.deepEqual(Object.keys(release.on).sort(), ['push', 'workflow_dispatch']);
  assert.deepEqual(release.on.push, { branches: ['main'] });
  assert.deepEqual(release.permissions, { contents: 'read' });
  assert.deepEqual(
    Object.entries(release.jobs)
      .filter(([, j]) => j.permissions)
      .map(([name, j]) => [name, j.permissions]),
    [
      ['release', { contents: 'write', 'id-token': 'write', attestations: 'write' }],
      ['npm', { 'id-token': 'write' }],
    ],
  );
  const job = release.jobs.release!;
  assert.equal(job.environment, 'release');
  assert.equal(job.if, "needs.gate.outputs.publish == 'true'");
  assert.deepEqual(job.needs, ['gate', 'compare']);
  assert.ok(job.steps.some((s) => s.uses?.startsWith('actions/attest@')));
  const commands = Object.values(release.jobs)
    .flatMap((j) => j.steps.map((s) => s.run ?? ''))
    .join('\n');
  assert.equal(commands.match(/gh release \w+/g)?.join(), 'gh release create');
  assert.ok(
    release.jobs.build!.steps.some((s) => s.run === 'pnpm run release:check'),
    'the archives are checked before they are uploaded',
  );
  assert.doesNotMatch(commands, /\$\{\{/, 'values reach scripts through the environment');
});

test('a merge is prepared by a job that cannot write with its own token, and a release commit is left alone', () => {
  const prepare = workflow('prepare.yml');
  assert.deepEqual(prepare.on, { push: { branches: ['main'] } });
  assert.deepEqual(prepare.permissions, { contents: 'read' });
  const job = prepare.jobs.bump!;
  assert.equal(job.permissions, undefined);
  assert.equal(job.environment, 'prepare');
  assert.equal(job.if, "${{ !startsWith(github.event.head_commit.message, 'chore(release):') }}");
  const commands = job.steps.map((s) => s.run ?? '').join('\n');
  assert.doesNotMatch(commands, /\$\{\{/, 'values reach scripts through the environment');
  assert.ok(commands.indexOf('pnpm run verify') < commands.indexOf('git push'), 'the commit is verified before it is pushed');
  assert.equal(workflow('release.yml').jobs.npm!.needs, 'release');
});

const due: Facts = { event: 'push', ref: 'refs/heads/main', publish: false, version: '0.2.0', before: '0.1.0', changelog: '## [Unreleased]\n\n## [0.2.0] - 2026-01-02\n\n- New.\n', tags: ['v0.1.0'] };

test('only a change of version, or a manual run that asks, publishes', () => {
  assert.equal(decide(due).publish, true);
  assert.equal(decide({ ...due, event: 'workflow_dispatch', before: null, publish: true }).publish, true);
  const not: [Partial<Facts>, RegExp][] = [
    [{ before: '0.2.0' }, /stays 0\.2\.0/],
    [{ before: null }, /unknown/],
    [{ ref: 'refs/heads/other' }, /not main/],
    [{ tags: ['v0.2.0'] }, /already tagged/],
    [{ changelog: '## [Unreleased]\n\n- New.\n' }, /no section/],
    [{ event: 'workflow_dispatch' }, /dry run/],
    [{ event: 'pull_request' }, /never publishes/],
  ];
  for (const [change, reason] of not) {
    const result = decide({ ...due, ...change });
    assert.equal(result.publish, false, reason.source);
    assert.match(result.reason, reason);
  }
});

test('a push publishes only a higher version, a manual run may publish a backport', () => {
  const at = (before: string, version: string) => decide({ ...due, before, version, changelog: `## [Unreleased]\n\n## [${version}] - 2026-01-02\n\n- New.\n`, tags: [] });
  const higher = [
    ['0.2.0', '0.10.0'],
    ['1.0.0-rc.1', '1.0.0'],
    ['1.0.0-alpha', '1.0.0-alpha.1'],
    ['1.0.0-alpha.1', '1.0.0-alpha.beta'],
    ['1.0.0-beta.2', '1.0.0-beta.11'],
    ['1.0.0-beta.11', '1.0.0-rc.1'],
    ['0.9.0', '1.0.0-rc.1'],
  ];
  for (const [low, high] of higher) {
    assert.equal(at(low!, high!).publish, true, `${low} to ${high}`);
    const down = at(high!, low!);
    assert.equal(down.publish, false, `${high} to ${low}`);
    assert.match(down.reason, /not higher/);
  }
  assert.equal(decide({ ...due, event: 'workflow_dispatch', publish: true, before: '0.3.0' }).publish, true, 'a backport by hand');
});

test('a merge that leaves the version alone releases nothing', () => {
  const root = project({ 'package.json': '{"version":"0.1.0"}', 'CHANGELOG.md': '## [Unreleased]\n\n## [0.1.0] - 2026-01-01\n\n- First.\n' });
  const git = (...args: string[]) => spawnSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'core.hooksPath=', ...args], { encoding: 'utf8' }).stdout.trim();
  git('init', '-q');
  git('add', '-A');
  git('commit', '-qm', 'base');
  const before = git('rev-parse', 'HEAD');
  fs.writeFileSync(path.join(root, 'work.txt'), 'x');
  git('add', '-A');
  git('commit', '-qm', 'work');
  const out = path.join(root, 'out');
  const run = (env: Record<string, string>) => {
    fs.rmSync(out, { force: true });
    const r = spawnSync(process.execPath, [path.resolve('tools/release.ts'), 'gate'], { cwd: root, encoding: 'utf8', env: { ...process.env, GITHUB_EVENT_NAME: 'push', GITHUB_REF: 'refs/heads/main', GITHUB_OUTPUT: out, ...env } });
    assert.equal(r.status, 0, r.stderr);
    return fs.readFileSync(out, 'utf8');
  };
  assert.equal(run({ BEFORE: before }), 'publish=false\nbuild=false\nversion=0.1.0\n');
  assert.equal(run({ BEFORE: '0'.repeat(40) }), 'publish=false\nbuild=false\nversion=0.1.0\n');
  fs.writeFileSync(path.join(root, 'package.json'), '{"version":"0.2.0"}');
  fs.writeFileSync(path.join(root, 'CHANGELOG.md'), '## [Unreleased]\n\n## [0.2.0] - 2026-01-02\n\n- Next.\n');
  assert.equal(run({ BEFORE: before }), 'publish=true\nbuild=true\nversion=0.2.0\n');
});

test('preparing a release bumps the version and moves the Unreleased entries', () => {
  assert.deepEqual(
    BUMPS.map((k) => bump('1.2.3', k)),
    ['1.2.4', '1.3.0', '2.0.0'],
  );
  const log = '# Changelog\n\n## [Unreleased]\n\n- New.\n\n## [1.2.3] - 2026-01-01\n\n- Old.\n';
  const moved = moveUnreleased(log, '1.3.0', '2026-02-02');
  assert.equal(section(moved, 'Unreleased'), '');
  assert.equal(section(moved, '1.3.0'), '- New.');
  assert.equal(section(moved, '1.2.3'), '- Old.');
  assert.throws(() => moveUnreleased(moved, '1.4.0', '2026-03-03'), /nothing under/);

  const root = project({ ...candidate(), 'package.json': '{"version":"1.2.3","license":"MIT"}', 'CHANGELOG.md': log });
  const r = spawnSync(process.execPath, [path.resolve('tools/release.ts'), 'prepare', 'minor'], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(fs.readFileSync(path.join(root, 'skills/alpha/SKILL.md'), 'utf8'), /version: "1\.3\.0"/);
  assert.equal(section(fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8'), '1.3.0'), '- New.');
});

const planned = (version: string, ...messages: string[]) =>
  plan(
    messages.map((message, i) => ({ hash: `abc000${i}`, message })),
    version,
  );

test('the bump follows the commit types, and a breaking change stays minor before 1.0', () => {
  const cases: [string, string[], string | null][] = [
    ['0.1.0', ['fix: a'], 'patch'],
    ['0.1.0', ['perf: a', 'docs: b'], 'patch'],
    ['0.1.0', ['Revert "feat: a"'], 'patch'],
    ['0.1.0', ['fix: a', 'feat: b'], 'minor'],
    ['0.1.0', ['feat!: a'], 'minor'],
    ['0.9.3', ['chore: a\n\nBREAKING CHANGE: gone'], 'minor'],
    ['1.2.3', ['feat!: a'], 'major'],
    ['1.2.3', ['feat: a'], 'minor'],
    ['0.1.0', ['docs: a', 'refactor: b', 'test: c', 'build(deps): d', 'ci: e', 'chore(release): 0.1.0', 'Merge branch x'], null],
    ['0.1.0', [], null],
  ];
  for (const [version, messages, expected] of cases) assert.equal(planned(version, ...messages).bump, expected, `${version} ${messages.join(' | ')}`);
});

test('the drafted notes are grouped with breaking changes first, and unread commits are listed', () => {
  const p = planned('0.1.0', 'fix(tools): keep the list (#3)', 'Tidy things up', 'feat: add a flag\n\nBREAKING CHANGE: the old flag is gone', 'perf: go faster', 'docs: words');
  assert.equal(p.notes, '### Breaking changes\n\n- add a flag: the old flag is gone\n\n### Added\n\n- add a flag\n\n### Fixed\n\n- **tools:** keep the list (#3)\n\n### Performance\n\n- go faster');
  assert.deepEqual(p.unparsed, ['abc0001 Tidy things up']);
});

test('drafted notes join what is under Unreleased and overwrite none of it', () => {
  const log = '# Changelog\n\n## [Unreleased]\n\nRead this first.\n\n### Added\n\n- By hand.\n\n### Security\n\n- Mine.\n\n## [0.1.0] - 2026-01-01\n\n- Old.\n';
  const moved = moveUnreleased(log, '0.2.0', '2026-02-02', '### Breaking changes\n\n- gone\n\n### Added\n\n- a flag\n\n### Fixed\n\n- a bug');
  assert.equal(section(moved, '0.2.0'), 'Read this first.\n\n### Breaking changes\n\n- gone\n\n### Added\n\n- By hand.\n- a flag\n\n### Security\n\n- Mine.\n\n### Fixed\n\n- a bug');
  assert.equal(section(moved, 'Unreleased'), '');
  assert.equal(section(moved, '0.1.0'), '- Old.');
});

/** A repository with the sources of a skill, a changelog and commits of the test's choosing. */
function repository(version: string, unreleased = '') {
  const root = project({ ...candidate(), '.gitignore': 'dist/\n', 'package.json': JSON.stringify({ version, license: 'MIT' }), 'CHANGELOG.md': `# Changelog\n\n## [Unreleased]\n${unreleased}` });
  const git = (...args: string[]) => {
    const r = spawnSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'core.hooksPath=', '-c', 'tag.gpgSign=false', '-c', 'commit.gpgSign=false', ...args], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout;
  };
  const commit = (message: string) => git('commit', '-q', '--allow-empty', '-m', message);
  git('init', '-q');
  git('add', '-A');
  commit('chore: base');
  const prepare = (...args: string[]) => spawnSync(process.execPath, [path.resolve('tools/release.ts'), 'prepare', ...args], { cwd: root, encoding: 'utf8' });
  const at = (file: string) => fs.readFileSync(path.join(root, file), 'utf8');
  const version_ = () => (JSON.parse(at('package.json')) as { version: string }).version;
  return { root, git, commit, prepare, at, version: version_ };
}

test('preparing without a bump works it out from the commits since the last tag', () => {
  const repo = repository('0.1.0');
  repo.git('tag', 'v0.1.0');
  repo.commit('docs: words');
  let r = repo.prepare();
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Nothing to release/);
  assert.equal(repo.version(), '0.1.0');
  repo.commit('fix(tools): keep the list');
  repo.commit('Sort things');
  repo.commit('feat: add a flag\n\nBREAKING CHANGE: the old one is gone');
  r = repo.prepare();
  assert.equal(r.status, 0, r.stderr);
  assert.equal(repo.version(), '0.2.0');
  assert.match(r.stdout, /could not be read[\s\S]*Sort things/);
  assert.match(r.stdout, /git commit -m "chore\(release\): 0\.2\.0"/);
  assert.match(r.stdout, /gh pr create --title "chore\(release\): 0\.2\.0"/);
  assert.match(section(repo.at('CHANGELOG.md'), '0.2.0'), /^### Breaking changes\n\n- add a flag: the old one is gone/);
  const again = repo.prepare();
  assert.equal(again.status, 1);
  assert.match(again.stderr, /0\.2\.0 is prepared but not tagged/);
});

test('with no tag, the first release keeps the version and can then be published by hand', () => {
  const repo = repository('0.1.0', '\n### Added\n\n- The first skills.\n');
  repo.commit('Old history without a type');
  const r = repo.prepare();
  assert.equal(r.status, 0, r.stderr);
  assert.equal(repo.version(), '0.1.0');
  assert.match(r.stdout, /gh workflow run release\.yml -f dry_run=false/);
  const changelog = repo.at('CHANGELOG.md');
  assert.equal(section(changelog, '0.1.0'), '### Added\n\n- The first skills.');
  const facts: Facts = { event: 'workflow_dispatch', ref: 'refs/heads/main', publish: true, version: '0.1.0', before: null, changelog, tags: [] };
  assert.equal(decide(facts).publish, true);
  assert.equal(decide({ ...facts, event: 'push', before: '0.1.0' }).publish, false, 'merging it does not publish');
});

test('an explicit bump overrides what the commits say', () => {
  const repo = repository('0.1.0', '\n- By hand.\n');
  repo.git('tag', 'v0.1.0');
  repo.commit('docs: words');
  const r = repo.prepare('major');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(repo.version(), '1.0.0');
  assert.ok(!r.stdout.includes(MARKETPLACE), 'no manifest, nothing to add');
});

test('the printed git add stages everything that preparing changes', () => {
  const repo = repository('0.1.0', '\n- By hand.\n');
  const pkg = JSON.stringify({ name: 'n', description: 'd.', author: 'a', version: '0.1.0', license: 'MIT' });
  fs.writeFileSync(path.join(repo.root, 'package.json'), pkg);
  const compiled = compile(loadProject(repo.root));
  sync(repo.root, compiled.outputs, true, compiled.adapters);
  repo.git('add', '-A');
  repo.commit('chore: built');
  repo.git('tag', 'v0.1.0');
  const r = repo.prepare('major');
  assert.equal(r.status, 0, r.stderr);
  repo.git('add', ...r.stdout.match(/^ *git add (.+)$/m)![1]!.split(' '));
  assert.equal(repo.git('diff', '--name-only'), '');
});

test('the plugin manifest splits the built skills over two plugins, with nothing to bump', () => {
  const dirs = fs.readdirSync('.').filter((n) => /^\.[a-z]+-plugin$/.test(n));
  assert.deepEqual(
    dirs.flatMap((d) => fs.readdirSync(d).map((f) => `${d}/${f}`)),
    [MARKETPLACE],
  );
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8')) as { name: string; license: string; author: string };
  const manifest = JSON.parse(fs.readFileSync(MARKETPLACE, 'utf8')) as { name: string; owner: { name: string }; plugins: Record<string, unknown>[] };
  assert.deepEqual([manifest.name, manifest.owner.name], [pkg.name, pkg.author]);
  assert.deepEqual(
    manifest.plugins.map((p) => p.name),
    [pkg.name, `${pkg.name}-stack`],
  );
  const built = fs
    .readdirSync('skills', { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => `./${e.name}`);
  for (const plugin of manifest.plugins) {
    assert.deepEqual([plugin.source, plugin.license], ['./skills', pkg.license]);
    assert.equal(plugin.version, undefined, 'a version here would pin installed copies');
  }
  // Every skill is in one plugin and none in both; the catalog alone says which.
  assert.deepEqual(manifest.plugins.flatMap((p) => p.skills as string[]).sort(), built.sort());
  const catalog = JSON.parse(fs.readFileSync('shared/catalog.json', 'utf8')) as Record<string, { stack?: boolean }>;
  assert.deepEqual(
    manifest.plugins[1]!.skills,
    built.filter((s) => catalog[s.slice(2)]!.stack),
  );
  for (const dir of built) assert.equal(fs.readFileSync(path.join('skills', dir, 'LICENSE'), 'utf8'), fs.readFileSync('LICENSE', 'utf8'), dir);
  assert.ok(!fs.existsSync('skills/package.json'), 'a host would install its dependencies');
});

test('the manifest is generated: a hand edit is drift and build repairs it', () => {
  const root = project(named());
  const state = () => {
    const c = compile(loadProject(root));
    return (write: boolean) => sync(root, c.outputs, write, c.adapters).drift;
  };
  state()(true);
  assert.deepEqual(state()(false), []);
  fs.writeFileSync(path.join(root, MARKETPLACE), '{}\n');
  assert.deepEqual(state()(false), [{ path: MARKETPLACE, kind: 'changed' }]);
  state()(true);
  assert.deepEqual(state()(false), []);
});

test('an adapter is never a skill: not packed, not copied and never a reason to remove a file', () => {
  const root = project(named());
  const compiled = compile(loadProject(root));
  assert.deepEqual([...compiled.adapters.keys()], [MARKETPLACE]);
  assert.ok([...compiled.outputs.keys()].every((k) => k.startsWith('skills/')));
  fs.mkdirSync(path.join(root, '.claude-plugin'), { recursive: true });
  fs.writeFileSync(path.join(root, '.claude-plugin/theirs.json'), '{}');
  sync(root, compiled.outputs, true, compiled.adapters);
  assert.ok(fs.existsSync(path.join(root, '.claude-plugin/theirs.json')));
  assert.deepEqual([...archives(compiled.outputs, '1.2.3').keys()], ['alpha-1.2.3.zip', 'by-the-books-1.2.3.zip', 'SHA256SUMS']);
});

test('each plugin becomes one npm package that holds its own skills and a module that adds them', async () => {
  const catalog = JSON.stringify({ alpha: { scope: 'a', boundary: 'b', stack: true }, beta: { scope: 'c', boundary: 'd' } });
  const tree = { ...named(), 'shared/catalog.json': catalog };
  const p = loadProject(project(tree));
  const { outputs } = compile(p);
  const build = () => openCodePackages({ ...p, plugin: p.plugin! }, outputs, p.stack);
  const packages = build();
  assert.deepEqual([...packages.keys()], ['opencode-n-stack-1.2.3.tgz'], 'a plugin without skills is left out');
  assert.deepEqual([...packages.values()], [...build().values()]);

  const dir = project({});
  fs.writeFileSync(path.join(dir, 'p.tgz'), [...packages.values()][0]!);
  assert.equal(spawnSync('tar', ['-xzf', 'p.tgz'], { cwd: dir }).status, 0);
  assert.equal(fs.readFileSync(path.join(dir, 'package/skills/alpha/SKILL.md'), 'utf8'), outputs.get('skills/alpha/SKILL.md'));
  assert.equal(fs.readFileSync(path.join(dir, 'package/LICENSE'), 'utf8'), fs.readFileSync(path.join(p.root, 'LICENSE'), 'utf8'));
  const added: { id: string; description: string; path: string; content: string }[] = [];
  const plugin = ((await import(pathToFileURL(path.join(dir, 'package/index.js')).href)) as { default: { id: string; setup: (ctx: unknown) => Promise<void> } }).default;
  await plugin.setup({ skill: { transform: (change: (editor: unknown) => void) => Promise.resolve(change({ add: (s: (typeof added)[0]) => added.push(s) })) } });
  assert.deepEqual([plugin.id, added.length, added[0]!.id], ['opencode-n-stack', 1, 'alpha']);
  assert.ok(fs.existsSync(added[0]!.path) && added[0]!.description && !added[0]!.content.startsWith('---'));
});

test('dist/ must hold the plugin packages it is given, unchanged', () => {
  const root = project(candidate());
  const { outputs } = compile(loadProject(root));
  const extra = new Map([['p-1.2.3.tgz', Buffer.from('one')]]);
  sync(root, outputs, true);
  replaceDir(path.join(root, 'dist'), archives(outputs, '1.2.3', extra));
  assert.deepEqual(checkArchives(root, extra), []);
  assert.match(checkArchives(root).join(), /does not hold exactly/);
  assert.match(checkArchives(root, new Map([['p-1.2.3.tgz', Buffer.from('two')]])).join(), /differs from the built skills/);
});

test('a version bump changes the exact digest and leaves the content digest', () => {
  const report = (version: string) => {
    const tree = named();
    tree['package.json'] = tree['package.json'].replace('1.2.3', version);
    return compile(loadProject(project(tree))).reports[0]!;
  };
  const [a, b] = [report('1.2.3'), report('1.3.0')];
  assert.notEqual(a.digest, b.digest);
  assert.equal(a.contentDigest, b.contentDigest);
});

const PAGE = 'docs/guide/compatibility.md';

test('the compatibility page matches the agent table', () => {
  const page = fs.readFileSync(PAGE, 'utf8');
  for (const a of AGENTS) {
    const row = page.split('\n').find((l) => l.startsWith(`| ${a.label} | \`${a.id}\``));
    assert.ok(row, a.id);
    assert.ok(row.includes(`\`${a.project}/\``) && row.includes(`\`~/${a.user}/\``), a.id);
    assert.ok(row.includes(`(${a.source})`), a.id);
    assert.ok(row.endsWith('| yes | not tested |') || /\| yes \| (?!not tested)[^|]+ \|$/.test(row), a.id);
  }
  assert.ok(page.includes(CHECKED));
});

test('hosts are named only in the agent table, the compatibility page and adapter manifests', () => {
  const pages = (fs.readdirSync('docs', { recursive: true }) as string[]).map((f) => `docs/${f.replaceAll('\\', '/')}`);
  const files = [...pages, 'README.md', 'CONTRIBUTING.md', 'CHANGELOG.md', 'SECURITY.md'].filter((f) => /\.(md|html|css|svg)$/.test(f) && f !== PAGE);
  for (const file of files) assert.equal(VENDOR.exec(fs.readFileSync(file, 'utf8'))?.[0], undefined, file);
});

test('the generated site names hosts only on the rendered compatibility page', () => {
  const route = 'guide/compatibility/';
  const outputs = renderSite(process.cwd());
  const files = [...outputs.keys()].filter((f) => /\.(html|css|svg|js|json|md|txt|xml|webmanifest)$/.test(f) && f !== `site/${route}index.html`);
  assert.ok(outputs.has(`site/${route}index.html`));
  // In the search index the entry of that page has its headings, and every other entry is held to the rule.
  const search = 'site/assets/search.json';
  assert.ok(files.includes(search));
  const naming = (index: string) => (JSON.parse(index) as { url: string }[]).filter((e) => e.url !== route && VENDOR.test(JSON.stringify(e))).map((e) => e.url);
  const index = String(outputs.get(search));
  assert.deepEqual(naming(index), []);
  const changed = JSON.parse(index) as { url: string; heads?: string[][] }[];
  changed.find((e) => e.url !== route && e.heads)!.heads!.push(['x', 'For Codex']);
  assert.equal(naming(JSON.stringify(changed)).length, 1);
  for (const file of files) if (file !== search) assert.equal(VENDOR.exec(String(outputs.get(file)))?.[0], undefined, file);
});

test('the release tool imports no package, since its gate runs before anything is installed', () => {
  const seen = new Set<string>();
  const walk = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const [, from] of fs.readFileSync(file, 'utf8').matchAll(/^(?:import|export)\b[^'\n]*\bfrom '([^']+)'/gm)) {
      if (!from || from.startsWith('node:')) continue;
      assert.ok(from.startsWith('.'), `${path.relative('.', file)} imports the package ${from}`);
      walk(path.resolve(path.dirname(file), from));
    }
  };
  walk(path.resolve('tools/release.ts'));
});
