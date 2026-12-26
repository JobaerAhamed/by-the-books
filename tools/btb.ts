#!/usr/bin/env node
// By the Books factory CLI. Run `node tools/btb.ts help`.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import type { Compiled } from './lib/compile.ts';
import type { Issue, Project } from './lib/project.ts';

// Everything below needs the dependencies, so a fresh clone gets an instruction instead of a stack.
try {
  for (const name of ['gpt-tokenizer/encoding/o200k_base', 'marked', 'highlight.js/lib/core']) import.meta.resolve(name);
} catch {
  console.error('error: dependencies are missing. Run `pnpm install --frozen-lockfile` in the By the Books clone');
  process.exit(1);
}
const { AGENTS } = await import('./lib/agents.ts');
const { changesSince, formatChanges } = await import('./lib/changes.ts');
const { install, installed, loadCollection, resolveTarget, uninstall } = await import('./lib/install.ts');
const { checkArchives } = await import('./lib/release.ts');
const { lintEvals } = await import('./lib/evals.ts');
const { compile, LIMITS } = await import('./lib/compile.ts');
const { loadProject } = await import('./lib/project.ts');
const { sync } = await import('./lib/sync.ts');
const { validatePackage } = await import('./lib/validate.ts');
const { countTokens, TOKENIZER } = await import('./lib/text.ts');
const { openCodePackages } = await import('./lib/adapters.ts');
const { archives, replaceDir } = await import('./lib/zip.ts');
const { quotes, syncPages } = await import('./lib/figures.ts');
const { renderSite, site } = await import('./site.ts');

const HELP = `By the Books factory

  build            regenerate skills/, the plugin manifest, the figures in the README and the guide, and the local site/
  check            validate sources and fail on stale generated files
  budget           report context cost per skill (${TOKENIZER})
  evals            lint eval fixtures and promotion evidence (runs no model)
  validate <dir>   check an installed By the Books package on its own
  pack             write reproducible archives and checksums to dist/ (generated, replaced whole)
  verify           every deterministic gate, no model calls
  release-check    verify, pack and check the archives. Publishes nothing
  changes [<ref>]  skills changed since a git ref (default: latest v* tag, else the root commit)

  install <skill...|--all>    copy built skills into a skills directory
  uninstall <skill...|--all>  remove them
  installed                   list what is there
      (--agent <name> | --dir <path>) [--global] [--dry-run] [--force]
      agents: ${AGENTS.map((a) => a.id).join(', ')}

  --root <dir>     operate on another project tree`;

/** A mistyped option must not fall back to the current directory: some commands remove files. */
function usage(message: string): never {
  console.error(`${message}\n\n${HELP}`);
  process.exit(2);
}

/** Install commands run from the user's project, so the sources are this clone and the destination is the current folder. */
function installCommand(command: string, argv: string[]): number {
  const options = { agent: { type: 'string' }, dir: { type: 'string' }, root: { type: 'string' }, global: { type: 'boolean' }, all: { type: 'boolean' }, 'dry-run': { type: 'boolean' }, force: { type: 'boolean' } } as const;
  const parse = () => parseArgs({ args: argv, options, allowPositionals: true });
  let parsed: ReturnType<typeof parse>;
  try {
    parsed = parse();
  } catch (e) {
    usage((e as Error).message);
  }
  const { values, positionals: names } = parsed;
  try {
    const collection = loadCollection(path.resolve(values.root ?? fileURLToPath(new URL('..', import.meta.url))));
    const target = resolveTarget({ agent: values.agent, dir: values.dir, global: values.global, cwd: process.cwd(), home: os.homedir() });
    const flags = { force: values.force, dryRun: values['dry-run'] };
    if (command === 'installed') {
      if (names.length || values.all || values.force || values['dry-run']) usage('installed takes a target and nothing else');
      const rows = installed(collection, target);
      for (const r of rows) console.log(`${r.name}  ${r.state}${r.version ? `  ${r.version}` : ''}`);
      console.log(`${rows.length} found in ${target.dir}`);
      return 0;
    }
    if (values.all ? names.length : !names.length) usage(`${command} needs skill names or --all, not both`);
    if (command === 'install') return install(collection, target, values.all ? [...collection.skills.keys()] : names, flags);
    // --all removes what is there and leaves other people's folders alone.
    const present = () =>
      installed(collection, target)
        .filter((r) => r.state === 'current' || r.state === 'older' || (values.force && r.state === 'modified'))
        .map((r) => r.name);
    return uninstall(collection, target, values.all ? present() : names, flags);
  } catch (e) {
    console.error(`error: ${(e as Error).message}`);
    return 1;
  }
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(HELP);
  process.exit(0);
}
if (['install', 'uninstall', 'installed'].includes(args[0]!)) process.exit(installCommand(args[0]!, args.slice(1)) ? 1 : 0);
const rootFlag = args.indexOf('--root');
let rootArg = '.';
if (rootFlag >= 0) {
  const value = args.splice(rootFlag, 2)[1];
  if (!value || value.startsWith('-')) usage('--root needs a directory');
  rootArg = value;
}
const unknown = args.find((a) => a.startsWith('-'));
if (unknown) usage(unknown === '--root' ? '--root may be given only once' : `Unknown option "${unknown}".`);
const root = path.resolve(rootArg);
const [command = 'help', target, ...rest] = args;

const digestsOf = (compiled: Compiled) => new Map(compiled.reports.map((r) => [r.name, r.contentDigest]));

/** Prints problems. The standing discovery warnings are one line, `detail` lists them. */
function show(issues: Issue[], detail = false): number {
  const thin = detail ? [] : issues.filter((i) => i.code === 'discovery-negatives');
  if (thin.length) console.error(`warn  discovery-negatives  ${thin.length} skills have too few negative discovery cases for host support. \`pnpm run evals:lint\` lists them`);
  for (const i of issues.filter((x) => !thin.includes(x))) console.error(`${i.level === 'error' ? 'error' : 'warn '} ${i.code}  ${i.file}\n      ${i.message}${i.fix ? `\n      fix: ${i.fix}` : ''}`);
  return issues.filter((i) => i.level === 'error').length;
}

function load(): { project: Project; compiled: Compiled; issues: Issue[] } {
  const project = loadProject(root);
  const compiled = compile(project);
  return { project, compiled, issues: [...compiled.issues, ...lintEvals(project, digestsOf(compiled))] };
}

function compileSkills(write: boolean): number {
  const { compiled, issues } = load();
  let errors = show(issues);
  if (errors) return errors;
  const { drift, issues: unsafe } = sync(root, compiled.outputs, write, compiled.adapters);
  errors += show(unsafe);
  if (errors) return errors;
  for (const d of drift) console.log(`${!write ? 'stale  ' : d.kind === 'obsolete' ? 'removed' : 'wrote  '}  ${d.kind.padEnd(8)} ${d.path}`);
  if (!write && drift.length) {
    console.error('Generated files differ from sources. Run `pnpm run build`, never edit generated files by hand.');
    return errors + drift.length;
  }
  console.log(`${write ? 'Build' : 'Check'} OK · ${[...compiled.outputs.keys()].filter((k) => k.split('/').length > 2).length} package files · ${compiled.reports.filter((r) => r.status !== 'draft').length} of ${compiled.reports.length} skills emitted`);
  return errors;
}

/** The figures come from the built skills, and the site is made from the pages that quote them, so this runs between the two. */
function quotedPages(write: boolean): number {
  if (!quotes(root)) return 0;
  const drift = syncPages(root, write);
  for (const d of drift) console.log(`${write ? 'wrote  ' : 'stale  '}  ${d.kind.padEnd(8)} ${d.path}`);
  if (write || !drift.length) return 0;
  console.error('These pages quote the skills as they were. Run `pnpm run build`.');
  return drift.length;
}

/** A tree without the site's inputs has no site. site/ is not committed, so it is only ever written. */
const hasSite = () => fs.existsSync(path.join(root, 'shared/site/groups.json'));
const buildSite = (): number => (hasSite() ? site(root) : 0);
/** Renders every page and keeps none, so that verify, and the push hook with it, writes nothing. */
function checkSite(): number {
  if (hasSite()) console.log(`Site OK · ${[...renderSite(root).keys()].filter((f) => f.endsWith('.html')).length} pages`);
  return 0;
}

function budget(): number {
  const { compiled, issues } = load();
  const errors = show(issues);
  const rows = compiled.reports.map((r) => [r.name, r.status, String(r.description.length), String(r.entryTokens), String(r.references.length), String(Math.max(0, ...r.references.map((f) => f.tokens))), String(r.largestLoadTokens), String(r.bundleTokens)]);
  const head = ['skill', 'status', 'desc chars', 'entry', 'refs', 'largest ref', 'entry+largest', 'package'];
  const width = head.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i]!.length)));
  for (const row of [head, ...rows]) console.log(row.map((c, i) => (i < 2 ? c.padEnd(width[i]!) : c.padStart(width[i]!))).join('  '));
  const catalog = countTokens(compiled.reports.map((r) => `${r.name}: ${r.description}`).join('\n'));
  console.log(`\nDiscovery: about ${catalog} tokens to list all ${rows.length} names and descriptions at session start.`);
  console.log(`Discovery small: description up to ${LIMITS.descriptionMax} chars. Entry guideline ${LIMITS.entryGuide} tokens, hard stop ${LIMITS.entryMax}. References and whole packages have no limit.`);
  console.log(`Tokens: ${TOKENIZER}.`);
  if (errors) console.error(`\n${errors} error(s) above. These numbers describe a tree that does not pass.`);
  return errors;
}

/** The plugin packages that go into dist/ beside the archives. */
function packages(): Map<string, Buffer> {
  const { project, compiled } = load();
  return project.plugin ? openCodePackages({ ...project, plugin: project.plugin }, compiled.outputs, project.stack) : new Map();
}

function pack(): number {
  if (compileSkills(false)) return 1;
  const { project, compiled } = load();
  const files = archives(compiled.outputs, project.version, packages());
  replaceDir(path.join(root, 'dist'), files);
  for (const [name, bytes] of files) console.log(`dist/${name}  ${bytes.length} bytes`);
  return 0;
}

function isolation(): number {
  const { compiled } = load();
  const names = compiled.reports.filter((r) => r.status !== 'draft').map((r) => r.name);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'btb-isolated-'));
  let errors = 0;
  try {
    for (const name of names) {
      if (!fs.existsSync(path.join(root, 'skills', name, 'SKILL.md'))) {
        errors += show([{ level: 'error', code: 'not-built', file: `skills/${name}`, message: 'the package is not built', fix: 'run pnpm run build' }]);
        continue;
      }
      fs.cpSync(path.join(root, 'skills', name), path.join(tmp, name, name), { recursive: true });
      errors += show(validatePackage(path.join(tmp, name, name)).map((i) => ({ ...i, file: `${name}/${i.file}` })));
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  if (!errors) console.log(`Isolation OK · ${names.length} packages valid when copied alone`);
  return errors;
}

function run(label: string, cmd: string, cmdArgs: string[]): number {
  const r = spawnSync(cmd, cmdArgs, { cwd: root, stdio: 'inherit' });
  if (r.status !== 0) console.error(`${label} failed`);
  return r.status === 0 ? 0 : 1;
}

function verify(): number {
  const node = process.execPath;
  const steps: [string, () => number][] = [
    ['docs', () => run('docs', node, ['tools/lib/docs.ts'])],
    ['lint', () => (fs.existsSync(path.join(root, '.oxlintrc.json')) ? run('lint', node, [path.join(import.meta.dirname, 'lint.ts')]) : 0)],
    ['typecheck', () => run('typecheck', node, ['node_modules/typescript/bin/tsc', '--noEmit'])],
    // The site's script ships as written, so nothing else would parse it.
    ['script', () => ['tools/site/find.js', 'tools/site/app.js'].filter((f) => fs.existsSync(path.join(root, f))).reduce((failed, f) => failed + run('script', node, ['--check', f]), 0)],
    ['check', () => compileSkills(false) || quotedPages(false)],
    ['site', checkSite],
    ['isolation', isolation],
    ['test', () => run('test', node, ['--test', 'tests/**/*.test.ts'])],
  ];
  const attempt = (step: () => number): number => {
    try {
      return step();
    } catch (e) {
      console.error(`error: ${(e as Error).message}`);
      return 1;
    }
  };
  const failed = steps.filter(([name, step]) => (console.log(`\n── ${name}`), attempt(step) !== 0)).map(([name]) => name);
  console.log(failed.length ? `\nVerify FAILED · ${failed.join(', ')}` : '\nVerify OK · deterministic gates only. This says nothing about model behaviour.');
  return failed.length;
}

function releaseCheck(): number {
  if (verify() || pack()) return 1;
  const problems = checkArchives(root, packages());
  for (const p of problems) console.error(`error  ${p}`);
  console.log(problems.length ? '\nRelease check FAILED' : '\nRelease check OK · archives match SHA256SUMS and every skill folder validates alone. Nothing was published.');
  return problems.length;
}

const commands: Record<string, () => number> = {
  'release-check': releaseCheck,
  changes: () => (process.stdout.write(formatChanges(changesSince(root, target))), 0),
  build: () => compileSkills(true) || quotedPages(true) || buildSite(),
  check: () => compileSkills(false) || quotedPages(false),
  budget,
  evals: () => {
    const errors = show(
      load().issues.filter((i) => i.file.startsWith('evals/') || i.code === 'unproven-release'),
      true,
    );
    if (!errors) console.log('Eval fixtures OK · structure only, no model was run');
    return errors;
  },
  validate: () => {
    if (!target) usage('validate needs a skill folder');
    const errors = show(validatePackage(path.resolve(target)));
    if (!errors) console.log(`${path.basename(path.resolve(target))} passes the By the Books package checks`);
    return errors;
  },
  pack,
  verify,
  help: () => (console.log(HELP), 0),
};

const chosen = Object.hasOwn(commands, command) ? commands[command] : undefined;
if (!chosen) usage(`Unknown command "${command}".`);
const takes = command === 'validate' || command === 'changes' ? 1 : 0;
const extra = [target, ...rest].filter((a) => a !== undefined).slice(takes);
if (extra.length) usage(`${command} does not take "${extra.join(' ')}"`);
try {
  process.exit(chosen() ? 1 : 0);
} catch (e) {
  console.error(`error: ${(e as Error).message}`);
  process.exit(1);
}
