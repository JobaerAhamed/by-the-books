// The installer writes and removes only what it can recognise. Every run here
// happens in temporary folders, with the home folder pointed at one of them.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { AGENTS, CHECKED } from '../tools/lib/agents.ts';
import { exportTracked } from '../tools/lib/export.ts';
import { compile } from '../tools/lib/compile.ts';
import { loadProject } from '../tools/lib/project.ts';
import { sync } from '../tools/lib/sync.ts';
import { validatePackage } from '../tools/lib/validate.ts';
import { install, installed, loadCollection, RECEIPT, resolveTarget, uninstall } from '../tools/lib/install.ts';
import type { Options, Target } from '../tools/lib/install.ts';
import { candidate, project } from './helpers.ts';
import type { Tree } from './helpers.ts';

const build = (tree: Tree = candidate()) => {
  const root = project(tree);
  sync(root, compile(loadProject(root)).outputs, true);
  return root;
};
const collectionOf = (root = build()) => loadCollection(root);
const NAME = 'alpha';
const posixOnly = { skip: process.platform === 'win32' };

const run = (fn: typeof install, root: string, target: Target, options: Options = {}, names = [NAME]) => {
  const lines: string[] = [];
  const code = fn(loadCollection(root), target, names, { ...options, log: (l) => lines.push(l) });
  return { code, out: lines.join('\n') };
};
const at = (work: string, dir = '.agents/skills') => resolveTarget({ dir, cwd: work, home: work });
/** Every path below `dir`, links not followed. */
const tree = (dir: string): string[] =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? tree(path.join(dir, e.name)) : [path.join(dir, e.name)]))
    .sort();

test('every agent row is cited, dated and relative', () => {
  assert.match(CHECKED, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(new Set(AGENTS.map((a) => a.id)).size, AGENTS.length);
  assert.ok(AGENTS.some((a) => a.project === '.agents/skills' && a.user === '.agents/skills'));
  for (const a of AGENTS) {
    assert.match(a.source, /^https:\/\//, a.id);
    for (const dir of [a.project, a.user]) assert.ok(!path.isAbsolute(dir) && !dir.split('/').includes('..'), a.id);
  }
});

test('each agent row installs under the project and under the home folder', () => {
  const root = build();
  for (const agent of AGENTS) {
    for (const global of [false, true]) {
      const cwd = project({});
      const home = project({});
      const target = resolveTarget({ agent: agent.id, global, cwd, home });
      assert.equal(target.dir, path.join(global ? home : cwd, ...(global ? agent.user : agent.project).split('/')));
      assert.equal(run(install, root, target).code, 0, agent.id);
      assert.deepEqual(validatePackage(path.join(target.dir, NAME)), []);
      assert.deepEqual(tree(global ? cwd : home), [], 'the other folder stays empty');
    }
  }
});

test('install writes the package, the license and a receipt, and prints each file', () => {
  const root = build();
  const work = project({});
  const { code, out } = run(install, root, at(work));
  assert.equal(code, 0);
  const files = tree(work);
  assert.deepEqual(
    files.map((f) => path.relative(work, f).split(path.sep).join('/')),
    [`.agents/skills/${RECEIPT}`, `.agents/skills/${NAME}/LICENSE`, `.agents/skills/${NAME}/SKILL.md`, `.agents/skills/${NAME}/references/rule.md`],
  );
  for (const file of files) assert.ok(out.includes(`wrote  ${file}`), file);
  assert.deepEqual(installed(collectionOf(root), at(work)), [{ name: NAME, state: 'current', version: '1.2.3' }]);
});

test('an upgrade needs no force and leaves no old reference behind', () => {
  const work = project({});
  assert.equal(run(install, build(), at(work)).code, 0);
  const next = candidate();
  next['package.json'] = JSON.stringify({ version: '2.0.0', license: 'MIT' });
  next['src/alpha/references/renamed.md'] = next['src/alpha/references/rule.md']!;
  delete next['src/alpha/references/rule.md'];
  next['src/alpha/skill.template.md'] = next['src/alpha/skill.template.md']!.replace('references/rule.md', 'references/renamed.md');
  const root = build(next);
  assert.equal(installed(collectionOf(root), at(work))[0]!.state, 'older');
  const { code, out } = run(install, root, at(work));
  assert.equal(code, 0, out);
  assert.match(out, /removed {2}.*rule\.md/);
  assert.ok(!fs.existsSync(path.join(work, '.agents/skills', NAME, 'references/rule.md')));
  assert.equal(installed(collectionOf(root), at(work))[0]!.version, '2.0.0');
});

test('a changed license does not turn an installed copy into an edited one', () => {
  const root = build();
  const work = project({});
  run(install, root, at(work));
  fs.writeFileSync(path.join(root, 'LICENSE'), 'new terms\n');
  assert.equal(installed(collectionOf(root), at(work))[0]!.state, 'older');
  assert.equal(run(install, root, at(work)).code, 0);
  assert.equal(fs.readFileSync(path.join(work, '.agents/skills', NAME, 'LICENSE'), 'utf8'), 'new terms\n');
});

// Other people publish skills under the same plain names. None of them is ours.
const STRANGER = '---\nname: alpha\ndescription: theirs\nmetadata:\n  version: "9.0.0"\n---\n\nTheirs.\n';

test("a stranger's skill with one of our names is never claimed, replaced or removed without force", () => {
  const root = build();
  for (const before of ['nothing', 'our own copy, then removed by hand']) {
    const work = project({});
    const folder = path.join(work, '.agents/skills', NAME);
    if (before !== 'nothing') run(install, root, at(work)); // leaves a receipt entry behind
    fs.rmSync(folder, { recursive: true, force: true });
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, 'SKILL.md'), STRANGER);
    assert.deepEqual(installed(collectionOf(root), at(work)), [{ name: NAME, state: 'foreign', version: null }], before);
    for (const fn of [install, uninstall]) {
      const { code, out } = run(fn, root, at(work));
      assert.equal(code, 1, out);
      assert.match(out, /does not come from this collection/);
    }
    assert.equal(fs.readFileSync(path.join(folder, 'SKILL.md'), 'utf8'), STRANGER);
  }
});

test('an edited copy that no receipt records is still known as ours', () => {
  const root = build();
  const work = project({});
  const folder = path.join(work, '.agents/skills', NAME);
  fs.cpSync(path.join(root, 'skills', NAME), folder, { recursive: true });
  fs.appendFileSync(path.join(folder, 'SKILL.md'), 'my note\n');
  assert.equal(installed(collectionOf(root), at(work))[0]!.state, 'modified');
  assert.equal(run(install, root, at(work)).code, 1);
});

const refused: [string, (folder: string) => void, string][] = [
  ['an edited file', (f) => fs.appendFileSync(path.join(f, 'SKILL.md'), 'my note\n'), 'modified'],
  ['an added file', (f) => fs.writeFileSync(path.join(f, 'notes.txt'), 'mine'), 'modified'],
  ['an edited license', (f) => fs.writeFileSync(path.join(f, 'LICENSE'), 'other terms'), 'modified'],
  ['another skill under the same folder name', (f) => fs.writeFileSync(path.join(f, 'SKILL.md'), '---\nname: someone-else\ndescription: d\n---\n\nTheirs.\n'), 'foreign'],
  ['a folder with no SKILL.md', (f) => fs.rmSync(path.join(f, 'SKILL.md')), 'foreign'],
];
for (const [what, damage, state] of refused) {
  test(`${what} is neither replaced nor removed without force`, () => {
    const root = build();
    const work = project({});
    run(install, root, at(work));
    const folder = path.join(work, '.agents/skills', NAME);
    damage(folder);
    const before = tree(work).map((f) => [f, fs.readFileSync(f, 'utf8')]);
    assert.equal(installed(collectionOf(root), at(work))[0]!.state, state);
    for (const fn of [install, uninstall]) {
      const { code, out } = run(fn, root, at(work));
      assert.equal(code, 1, out);
      assert.match(out, /refused/);
    }
    assert.deepEqual(
      tree(work).map((f) => [f, fs.readFileSync(f, 'utf8')]),
      before,
    );
    assert.equal(run(install, root, at(work), { force: true }).code, 0);
    assert.equal(installed(collectionOf(root), at(work))[0]!.state, 'current');
  });
}

test('one refusal stops the whole run before anything is written', () => {
  const two = candidate();
  two['src/beta/skill.template.md'] = two['src/alpha/skill.template.md']!.replace('name: alpha', 'name: beta').replace('Decide alpha', 'Decide beta');
  two['src/beta/references/rule.md'] = two['src/alpha/references/rule.md']!;
  const root = build(two);
  const work = project({ '.agents/skills/beta/SKILL.md': '---\nname: beta\ndescription: theirs\n---\n\nTheirs.\n' });
  const { code, out } = run(install, root, at(work), {}, [NAME, 'beta']);
  assert.equal(code, 1);
  assert.match(out, /Nothing was written/);
  assert.ok(!fs.existsSync(path.join(work, '.agents/skills', NAME)));
});

test('a dry run writes and removes nothing', () => {
  const root = build();
  const work = project({});
  const planned = run(install, root, at(work), { dryRun: true });
  assert.match(planned.out, /would write .*SKILL\.md/);
  assert.deepEqual(fs.readdirSync(work), []);
  run(install, root, at(work));
  const before = tree(work);
  assert.match(run(uninstall, root, at(work), { dryRun: true }).out, /would remove .*SKILL\.md/);
  assert.deepEqual(tree(work), before);
});

test('uninstall removes the skill and the receipt and nothing else', () => {
  const root = build();
  const work = project({ '.agents/skills/theirs/SKILL.md': 'x' });
  run(install, root, at(work));
  assert.equal(run(uninstall, root, at(work)).code, 0);
  assert.deepEqual(fs.readdirSync(path.join(work, '.agents/skills')), ['theirs']);
});

test('names that are not in the collection never become paths', () => {
  const root = build();
  const work = project({ 'victim/SKILL.md': '---\nname: victim\ndescription: d\n---\n\nx\n' });
  for (const name of ['../../victim', '..', 'alpha/../..', path.join(work, 'victim'), 'victim']) {
    for (const fn of [install, uninstall]) assert.throws(() => run(fn, root, at(work), { force: true }, [name]), /not in this collection/, name);
  }
  assert.ok(fs.existsSync(path.join(work, 'victim/SKILL.md')));
});

test('a forged receipt or index cannot steer a write outside the directory', () => {
  const root = build();
  const work = project({ 'victim/keep.txt': 'x', [`.agents/skills/${RECEIPT}`]: JSON.stringify({ schemaVersion: 1, skills: { '../../victim': { version: '1', digest: 'd' } } }) });
  assert.throws(() => run(uninstall, root, at(work), { force: true }, ['../../victim']), /not in this collection/);
  assert.deepEqual(installed(collectionOf(root), at(work)), []);
  const file = path.join(root, 'skills/index.json');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('references/rule.md', '../../escape.md'));
  assert.throws(() => loadCollection(root), /unsafe entry/);
});

test('a receipt this installer did not write is reported with its file name', () => {
  const root = build();
  for (const bad of ['{}', 'not json', '{"skills":[]}', 'null']) {
    const work = project({ [`.agents/skills/${RECEIPT}`]: bad });
    assert.throws(() => installed(collectionOf(root), at(work)), /\.by-the-books\.json: is not a receipt/, bad);
  }
});

test('a source that differs from the index is not installed', () => {
  const root = build();
  fs.appendFileSync(path.join(root, 'skills', NAME, 'SKILL.md'), 'patched\n');
  const work = project({});
  assert.throws(() => run(install, root, at(work)), /differs from skills\/index\.json/);
  assert.deepEqual(fs.readdirSync(work), []);
});

test('links are refused, even with force', posixOnly, () => {
  const root = build();
  const outside = project({ 'keep.txt': 'safe' });
  const cases: [string, string, RegExp][] = [
    ['the skill folder', `.agents/skills/${NAME}`, /symbolic link/],
    ['the skills directory', '.agents/skills', /symbolic link/],
    ['a folder above it', '.agents', /symbolic link/],
    ['the receipt', `.agents/skills/${RECEIPT}`, /not a regular file/],
  ];
  for (const [what, link, message] of cases) {
    const work = project({});
    fs.mkdirSync(path.dirname(path.join(work, link)), { recursive: true });
    fs.symlinkSync(link.endsWith('.json') ? path.join(outside, 'keep.txt') : outside, path.join(work, link));
    for (const fn of [install, uninstall]) {
      let output = '';
      try {
        const r = run(fn, root, at(work), { force: true });
        assert.equal(r.code, 1, what);
        output = r.out;
      } catch (e) {
        output = (e as Error).message;
      }
      assert.match(output, message, what);
    }
    assert.deepEqual(fs.readdirSync(outside), ['keep.txt'], what);
    assert.equal(fs.readFileSync(path.join(outside, 'keep.txt'), 'utf8'), 'safe');
  }
});

test('a target is exactly one of an agent or a directory', () => {
  const base = { cwd: process.cwd(), home: process.cwd() };
  assert.throws(() => resolveTarget(base), /exactly one/);
  assert.throws(() => resolveTarget({ ...base, agent: 'shared', dir: 'x' }), /exactly one/);
  assert.throws(() => resolveTarget({ ...base, dir: 'x', global: true }), /--global goes with --agent/);
  assert.throws(() => resolveTarget({ ...base, agent: 'nope' }), /unknown agent/);
});

test('uninstall --all --force leaves a skill that is not ours', () => {
  const work = project({ '.agents/skills/api-engineering/SKILL.md': '---\nname: api-engineering\ndescription: theirs\n---\n\nTheirs.\n' });
  const cli = (...args: string[]) => spawnSync(process.execPath, [path.resolve('tools/btb.ts'), ...args, '--dir', '.agents/skills'], { cwd: work, encoding: 'utf8' });
  assert.equal(cli('install', 'data-engineering').status, 0);
  fs.appendFileSync(path.join(work, '.agents/skills/data-engineering/SKILL.md'), 'edit');
  const r = cli('uninstall', '--all', '--force');
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(fs.readdirSync(path.join(work, '.agents/skills')), ['api-engineering']);
});

test('the command reads sources from its own clone and writes where it is run', () => {
  const work = project({});
  const home = project({});
  const cli = (...args: string[]) => spawnSync(process.execPath, [path.resolve('tools/btb.ts'), ...args], { cwd: work, encoding: 'utf8', env: { ...process.env, HOME: home, USERPROFILE: home } });
  const added = cli('install', 'api-engineering', '--dir', '.agents/skills');
  assert.equal(added.status, 0, added.stderr);
  assert.deepEqual(validatePackage(path.join(work, '.agents/skills/api-engineering')), []);
  assert.match(cli('installed', '--dir', '.agents/skills').stdout, /api-engineering {2}current/);
  assert.equal(cli('uninstall', '--all', '--dir', '.agents/skills').status, 0);
  assert.equal(cli('install', '--all', '--agent', 'shared', '--global').status, 0);
  assert.equal(fs.readdirSync(path.join(home, '.agents/skills')).filter((n) => !n.startsWith('.')).length, fs.readdirSync(path.resolve('src')).length);
  assert.equal(cli('install', 'api-engineering', '--dir', '.agents/skills').status, 0);
  fs.appendFileSync(path.join(work, '.agents/skills/api-engineering/SKILL.md'), 'edit');
  const refusal = cli('install', 'api-engineering', '--dir', '.agents/skills');
  assert.equal(refusal.status, 1);
  assert.match(refusal.stdout, /^refused {2}[^\n]*\nNothing was written\.\n$/);
  for (const bad of [
    ['install', '--dir', 'x'],
    ['install', 'api-engineering'],
    ['install', '--all', '--dir', 'x', '--froce'],
  ])
    assert.notEqual(cli(...bad).status, 0, bad.join(' '));
  assert.ok(!fs.existsSync(path.join(work, 'x')));
});

test('a link anywhere on the way to a folder outside the project is refused', posixOnly, () => {
  const work = project({});
  const elsewhere = project({ 'there/keep.txt': 'safe' });
  fs.symlinkSync(path.join(elsewhere, 'there'), path.join(elsewhere, 'link'));
  const target = resolveTarget({ dir: path.join(elsewhere, 'link', 'skills'), cwd: work, home: project({}) });
  for (const fn of [install, uninstall]) assert.throws(() => run(fn, build(), target, { force: true }), /symbolic link/);
  assert.deepEqual(fs.readdirSync(path.join(elsewhere, 'there')), ['keep.txt']);
});

test('a project or home folder that is itself a link still installs', posixOnly, () => {
  const real = project({ 'proj/x': '', 'home/x': '' });
  const alias = path.join(project({}), 'alias');
  fs.symlinkSync(real, alias);
  const places = { cwd: path.join(alias, 'proj'), home: path.join(alias, 'home') };
  for (const opts of [{ agent: 'shared' }, { agent: 'shared', global: true }, { dir: path.join(places.home, 'kept') }]) assert.equal(run(install, build(), resolveTarget({ ...opts, ...places })).code, 0);
});

test('a linked SKILL.md or LICENSE is refused without being read, even with force', posixOnly, () => {
  const root = build();
  for (const file of ['SKILL.md', 'LICENSE']) {
    const work = project({});
    assert.equal(run(install, root, at(work)).code, 0);
    const installedFile = path.join(work, '.agents/skills', NAME, file);
    const outside = path.join(project({ copy: fs.readFileSync(installedFile, 'utf8') }), 'copy');
    fs.rmSync(installedFile);
    fs.symlinkSync(outside, installedFile);
    for (const fn of [install, uninstall]) {
      const r = run(fn, root, at(work), { force: true });
      assert.equal(r.code, 1, file);
      assert.match(r.out, /symbolic link/, file);
    }
    assert.equal(installed(loadCollection(root), at(work))[0]?.state, 'link', file);
  }
});

test('a replacement that fails leaves the old folder in place', (t) => {
  const root = build();
  const work = project({});
  assert.equal(run(install, root, at(work)).code, 0);
  const folder = path.join(work, '.agents/skills', NAME);
  fs.appendFileSync(path.join(folder, 'SKILL.md'), 'mine\n');
  const before = fs.readFileSync(path.join(folder, 'SKILL.md'), 'utf8');
  const rename = fs.renameSync;
  let failed = false;
  t.mock.method(fs, 'renameSync', (from: fs.PathLike, to: fs.PathLike) => {
    // The first move of a new copy onto the skill's name fails; moving the old one back does not.
    if (String(to) === folder && !failed) {
      failed = true;
      throw new Error('EPERM: rename');
    }
    rename(from, to);
  });
  assert.throws(() => run(install, root, at(work), { force: true }), /EPERM/);
  assert.equal(fs.readFileSync(path.join(folder, 'SKILL.md'), 'utf8'), before);
  assert.deepEqual(fs.readdirSync(path.dirname(folder)).sort(), [RECEIPT, NAME].sort());
});

test('the install rehearsal exports tracked files only', () => {
  const root = project({ '.gitignore': 'ignored\n', 'tracked.md': 'a', 'deep/tracked.md': 'b' });
  const git = (...args: string[]) => assert.equal(spawnSync('git', ['-C', root, ...args]).status, 0);
  git('init', '-q');
  git('add', '-A');
  fs.writeFileSync(path.join(root, 'untracked.md'), 'private');
  fs.writeFileSync(path.join(root, 'ignored'), 'private');
  const dest = project({});
  exportTracked(root, dest);
  assert.deepEqual(tree(dest), [path.join(dest, '.gitignore'), path.join(dest, 'deep/tracked.md'), path.join(dest, 'tracked.md')]);
});
