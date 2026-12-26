#!/usr/bin/env node
// Installs this repository through each agent command line found on this
// machine and checks what arrives. Everything happens in temporary folders,
// with the home folder pointed there and nothing logged in. It is not part of
// verify: it depends on other people's programs, and `npx` needs the network.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MARKETPLACE, openCodePackages } from './lib/adapters.ts';
import { compile } from './lib/compile.ts';
import { exportTracked } from './lib/export.ts';
import { loadProject } from './lib/project.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
/** Bytes one plugin may put on disk. A host copies the whole built folder for each, about 2 MB, so this leaves room to grow. */
const CEILING = 3_000_000;
const NAMES = (JSON.parse(fs.readFileSync(path.join(ROOT, 'skills/index.json'), 'utf8')) as { skills: { name: string }[] }).skills.map((s) => s.name).sort();
/** Each plugin and the skills it must bring, without the other's. */
const PLUGINS = (JSON.parse(fs.readFileSync(path.join(ROOT, MARKETPLACE), 'utf8')) as { plugins: { name: string; skills: string[] }[] }).plugins.map((p) => ({ name: p.name, skills: p.skills.map((s) => s.replace('./', '')) }));
/** Never a real address: git rewrites it to the local clone. */
const URL = 'https://example.invalid/rehearsal/by-the-books.git';
const address = (plugin: string) => `${plugin}@by-the-books`;

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'btb-install-'));
const home = path.join(work, 'home');
const cwd = path.join(work, 'project');
// Only what the programs need to start: no token, key or configuration of the caller's.
const env: NodeJS.ProcessEnv = {
  ...Object.fromEntries(['PATH', 'SystemRoot', 'TEMP', 'TMP', 'TMPDIR'].flatMap((k) => (process.env[k] ? [[k, process.env[k]]] : []))),
  HOME: home,
  USERPROFILE: home,
  XDG_CONFIG_HOME: path.join(home, '.config'),
  XDG_DATA_HOME: path.join(home, '.local/share'),
  XDG_STATE_HOME: path.join(home, '.local/state'),
  XDG_CACHE_HOME: path.join(home, '.cache'),
  CLAUDE_CONFIG_DIR: path.join(home, '.claude'),
  CODEX_HOME: path.join(home, '.codex'),
  GH_CONFIG_DIR: path.join(home, '.gh'),
  GH_TELEMETRY: 'false',
  DISABLE_TELEMETRY: '1',
  DO_NOT_TRACK: '1',
  CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
};

function run(cmd: string, args: string[], at = cwd): string {
  const r = spawnSync(cmd, args, { cwd: at, env, encoding: 'utf8', timeout: 300_000, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
  const out = `${r.stdout ?? ''}${r.stderr ?? ''}`;
  if (r.error || r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${r.error?.message ?? out.trim().slice(-400)}`);
  return out;
}

function expect(what: string, found: string[], wanted = NAMES): void {
  const got = [...new Set(found)].sort();
  if (got.join() !== [...wanted].sort().join()) throw new Error(`${what}: ${got.length} of ${wanted.length} skills, got ${got.join(', ') || 'none'}`);
}

function filesIn(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? filesIn(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

/** `dir` holds every skill, and each file of each is the source's. */
function checkCopies(what: string, source: string, dir: string): void {
  expect(what, fs.existsSync(dir) ? fs.readdirSync(dir) : []);
  const contents = (folder: string) =>
    filesIn(folder)
      .map((f) => `${path.relative(folder, f)}\0${fs.readFileSync(f, 'base64')}`)
      .sort()
      .join('\n');
  const differ = NAMES.filter((name) => contents(path.join(source, name)) !== contents(path.join(dir, name)));
  if (differ.length) throw new Error(`${what}: differs from the source in ${differ.join(', ')}`);
}

/** The one installed copy holds the built collection and nothing else. `own` names what the host itself adds. */
function checkCache(cache: string, own: string[]): string {
  const files = filesIn(cache).map((f) => path.relative(cache, f).split(path.sep));
  const bytes = filesIn(cache).reduce((n, f) => n + fs.lstatSync(f).size, 0);
  if (files.some((f) => f.includes('node_modules'))) throw new Error('the install holds node_modules');
  // Paths are <marketplace>/<plugin>/<version>/<entry>.
  const stray = [...new Set(files.map((f) => f[3] ?? f.join('/')))].filter((e) => ![...NAMES, ...own, 'LICENSE', 'README.md', 'index.json'].includes(e));
  if (stray.length) throw new Error(`the install holds more than the skills: ${stray.join(', ')}`);
  if (bytes > CEILING * PLUGINS.length) throw new Error(`the install is ${bytes} bytes, ceiling ${CEILING} for each plugin`);
  return `${bytes} bytes in the cache, no node_modules`;
}

/**
 * OpenCode has no command that lists skills, so ask a private server of its own.
 * It loads them after it starts listening, hence the polling.
 */
async function listedByOpenCode(project: string, under = project, wanted = NAMES.length): Promise<{ path: string; name: string }[]> {
  const server = spawn('opencode', ['serve', '--port', '0'], { cwd: project, env: { ...env, OPENCODE_SERVER_PASSWORD: 'rehearsal' }, stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    let out = '';
    server.stdout.on('data', (d) => (out += d));
    server.stderr.on('data', (d) => (out += d));
    const headers = { authorization: `Basic ${Buffer.from('opencode:rehearsal').toString('base64')}` };
    let found: { path: string; name: string }[] = [];
    for (let attempt = 0; attempt < 60; attempt++) {
      await new Promise((done) => setTimeout(done, 500));
      const url = /listening on (http:\/\/\S+)/.exec(out)?.[1];
      if (!url) continue;
      const reply = await fetch(`${url}/api/skill?${new URLSearchParams({ 'location[directory]': project })}`, { headers, signal: AbortSignal.timeout(10_000) });
      if (!reply.ok) throw new Error(`opencode: the skill list answered ${reply.status}`);
      found = ((await reply.json()) as { data: { path: string; name: string }[] }).data.filter((s) => s.path.startsWith(under + path.sep));
      if (found.length >= wanted) return found;
    }
    if (!out.includes('listening on')) throw new Error(`opencode serve did not start: ${out.trim().slice(-400)}`);
    return found;
  } finally {
    server.kill();
  }
}

const HOSTS: [string, () => string | Promise<string>][] = [
  [
    'claude',
    () => {
      run('claude', ['plugin', 'marketplace', 'add', URL]);
      for (const { name, skills } of PLUGINS) {
        run('claude', ['plugin', 'install', address(name)]);
        const listed = /Skills \(\d+\) +([^\n]*)/.exec(run('claude', ['plugin', 'details', address(name)]))?.[1] ?? '';
        expect(
          `claude, ${name}`,
          listed
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          skills,
        );
      }
      return checkCache(path.join(home, '.claude/plugins/cache'), ['.in_use']);
    },
  ],
  [
    'codex',
    () => {
      run('codex', ['plugin', 'marketplace', 'add', URL]);
      for (const { name } of PLUGINS) run('codex', ['plugin', 'add', address(name)]);
      // What the model would be given, not what sits on disk.
      const given = run('codex', ['debug', 'prompt-input', 'hello']);
      for (const { name, skills } of PLUGINS)
        expect(
          `codex, ${name}`,
          [...given.matchAll(new RegExp(`\\b${name}:([a-z-]+)`, 'g'))].map((m) => m[1]!),
          skills,
        );
      return checkCache(path.join(home, '.codex/plugins/cache'), ['.codex-plugin']);
    },
  ],
  [
    'npx',
    () => {
      const project = path.join(work, 'npx-project');
      fs.mkdirSync(project);
      run('git', ['init', '-q'], project);
      const source = path.join(work, 'source');
      run('npx', ['--yes', 'skills@1', 'add', source, '--skill', '*', '--agent', 'claude-code', 'codex', 'cursor', '-y', '--copy'], project);
      for (const dir of ['.claude/skills', '.agents/skills']) checkCopies(`npx skills, ${dir}`, path.join(source, 'skills'), path.join(project, dir));
      return 'copied by `skills add`, byte for byte, into .claude/skills and .agents/skills';
    },
  ],
  [
    'gh',
    () => {
      const dir = path.join(work, 'gh-skills');
      run('gh', ['skill', 'install', path.join(work, 'source'), '--from-local', '--all', '--dir', dir]);
      expect(
        'gh',
        filesIn(dir)
          .filter((f) => path.basename(f) === 'SKILL.md')
          .map((f) => path.basename(path.dirname(f))),
      );
      return 'installed by `gh skill install --from-local`';
    },
  ],
  [
    'opencode',
    async () => {
      const project = path.join(work, 'opencode-project');
      fs.mkdirSync(path.join(env.XDG_CONFIG_HOME!, 'opencode'), { recursive: true });
      fs.writeFileSync(path.join(env.XDG_CONFIG_HOME!, 'opencode/opencode.json'), '{ "autoupdate": false }\n');
      fs.mkdirSync(project);
      run('git', ['init', '-q'], project);
      run(process.execPath, [path.join(ROOT, 'tools/btb.ts'), 'install', '--all', '--agent', 'opencode'], project);
      expect(
        'opencode',
        (await listedByOpenCode(fs.realpathSync(project))).map((s) => s.name),
      );
      return 'installed by `btb install`, listed by the OpenCode server';
    },
  ],
  [
    'opencode',
    async () => {
      const project = path.join(work, 'opencode-plugins');
      const config = path.join(env.XDG_CONFIG_HOME!, 'opencode/opencode.json');
      fs.mkdirSync(project);
      run('git', ['init', '-q'], project);
      const source = loadProject(ROOT);
      const packed = openCodePackages({ ...source, plugin: source.plugin! }, compile(source).outputs, source.stack);
      for (const [file, bytes] of packed) {
        const dir = path.join(work, 'packages', file);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(`${dir}.tgz`, bytes);
        // npm reads the archive as it would when publishing it.
        run('npm', ['publish', '--dry-run', '--offline', `${dir}.tgz`], project);
        run('tar', ['-xzf', `${dir}.tgz`, '-C', dir]);
        const { skills } = PLUGINS.find((p) => file === `opencode-${p.name}-${source.version}.tgz`)!;
        fs.writeFileSync(config, JSON.stringify({ autoupdate: false, plugins: [path.join(dir, 'package')] }));
        const under = fs.realpathSync(dir);
        expect(
          `opencode, ${file}`,
          (await listedByOpenCode(fs.realpathSync(project), under, skills.length)).map((s) => s.name),
          skills,
        );
      }
      return `added by ${packed.size} packages built for npm, each on its own`;
    },
  ],
];

/** A repository of the tracked files, so nothing untracked, ignored or private can travel. */
function exportSource(): void {
  const source = path.join(work, 'source');
  exportTracked(ROOT, source);
  for (const dir of [home, cwd]) fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(env.CODEX_HOME!);
  run('git', ['init', '-q'], source);
  run('git', ['add', '-A'], source);
  run('git', ['-c', 'user.name=rehearsal', '-c', 'user.email=rehearsal@example.invalid', 'commit', '-qm', 'rehearsal'], source);
  run('git', ['clone', '-q', '--bare', source, path.join(work, 'bare.git')]);
  run('git', ['config', '--global', `url.file://${path.join(work, 'bare.git')}.insteadOf`, URL]);
}

let failed = 0;
let ran = 0;
try {
  exportSource();
  for (const [cli, check] of HOSTS) {
    if (spawnSync(cli, ['--version'], { env, stdio: 'ignore' }).error) {
      console.log(`skip  ${cli}: not found`);
      continue;
    }
    ran++;
    try {
      const summary = await check();
      console.log(`ok    ${cli}: ${NAMES.length} skills, ${summary}`);
    } catch (e) {
      failed++;
      console.log(`FAIL  ${cli}: ${(e as Error).message}`);
    }
  }
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
console.log(failed ? 'Install rehearsal FAILED' : ran ? `Install rehearsal OK · ${ran} of ${HOSTS.length} programs found` : 'No program found, nothing was tested');
process.exit(failed || !ran ? 1 : 0);
