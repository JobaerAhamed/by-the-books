// Copies built packages into a skills directory, and takes them out again.
// It only ever writes inside the chosen directory, and it does not replace a
// folder it cannot recognise unless told to. Skill names are plain words that
// others use too, so a name never shows that a folder is ours. Its content
// does: a digest we know, or the collection mark in its frontmatter.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { AGENTS } from './agents.ts';
import { packageDigest } from './compile.ts';
import { COLLECTION, ID } from './project.ts';
import { parseFrontmatter, readText } from './text.ts';

/** Records what this installer put in a skills directory, so that an older copy is still recognised. */
export const RECEIPT = '.by-the-books.json';

export type Collection = { root: string; version: string; license: string; skills: Map<string, { digest: string; files: string[] }> };
export type Target = { dir: string /** Trusted as given: no part of `dir` below it may be a link. */; base: string };
type Receipt = Record<string, { version: string; digest: string; license: string }>;
export type State = 'absent' | 'current' | 'older' | 'modified' | 'foreign' | 'link' | 'not-a-folder';

const lstat = (p: string) => fs.lstatSync(p, { throwIfNoEntry: false });
const sha256 = (content: string | Buffer) => crypto.createHash('sha256').update(content).digest('hex');

export function loadCollection(root: string): Collection {
  const index = JSON.parse(readText(path.join(root, 'skills', 'index.json'))) as { version: string; skills: { name: string; digest: string; files: { path: string }[] }[] };
  const skills = new Map(
    index.skills.map((s) => {
      const files = s.files.map((f) => f.path);
      // Names and paths become file system paths, so nothing else is accepted.
      if (!ID.test(s.name) || !files.every((f) => f === 'SKILL.md' || /^references\/[a-z0-9-]+\.md$/.test(f))) throw new Error(`skills/index.json: unsafe entry ${s.name}`);
      return [s.name, { digest: s.digest, files }];
    }),
  );
  return { root, version: index.version, license: readText(path.join(root, 'LICENSE')), skills };
}

export function resolveTarget(opts: { agent?: string; dir?: string; global?: boolean; cwd: string; home: string }): Target {
  if (!opts.agent === !opts.dir) throw new Error('give exactly one of --agent <name> or --dir <path>');
  if (opts.dir) {
    if (opts.global) throw new Error('--global goes with --agent, not with --dir');
    const dir = path.resolve(opts.cwd, opts.dir);
    return { dir, base: trustedRoot(dir, [opts.cwd, opts.home]) };
  }
  const agent = AGENTS.find((a) => a.id === opts.agent);
  if (!agent) throw new Error(`unknown agent "${opts.agent}". Known: ${AGENTS.map((a) => a.id).join(', ')}. Or use --dir <path>`);
  const base = opts.global ? opts.home : opts.cwd;
  return { dir: path.join(base, ...(opts.global ? agent.user : agent.project).split('/')), base };
}

/**
 * The project and home folders are the caller's own, so they are trusted as they
 * are. Elsewhere only the folder at the top of the file system is, because some
 * systems make `/tmp` or `/home` a link themselves.
 */
function trustedRoot(dir: string, own: string[]): string {
  const holds = (folder: string) => {
    const rel = path.relative(folder, dir);
    return rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
  };
  const nearest = own
    .map((folder) => path.resolve(folder))
    .filter(holds)
    .sort((a, b) => b.length - a.length)[0];
  if (nearest) return nearest;
  const { root } = path.parse(dir);
  return path.join(root, dir.slice(root.length).split(path.sep)[0]!);
}

/** A link on the way would send writes somewhere the caller did not choose. */
function checkTarget({ dir, base }: Target): void {
  let at = base;
  for (const part of path.relative(base, dir).split(path.sep).filter(Boolean)) {
    at = path.join(at, part);
    const stat = lstat(at);
    if (!stat) return;
    if (!stat.isDirectory()) throw new Error(`${at}: ${stat.isSymbolicLink() ? 'is a symbolic link' : 'is not a folder'}, refusing to use it`);
  }
}

function readReceipt(dir: string): Receipt {
  const file = path.join(dir, RECEIPT);
  const stat = lstat(file);
  if (!stat) return {};
  if (!stat.isFile()) throw new Error(`${file}: is not a regular file`);
  try {
    const { skills } = JSON.parse(readText(file)) as { skills?: unknown };
    if (skills && typeof skills === 'object' && !Array.isArray(skills) && Object.values(skills).every((v) => v && typeof v === 'object')) return skills as Receipt;
  } catch {
    /* reported below, with the file name */
  }
  throw new Error(`${file}: is not a receipt this installer wrote. Fix or delete it`);
}

function writeReceipt(dir: string, skills: Receipt): void {
  const file = path.join(dir, RECEIPT);
  if (!Object.keys(skills).length) {
    fs.rmSync(file, { force: true });
    return;
  }
  const tmp = fs.mkdtempSync(path.join(dir, '.btb-'));
  const sorted = Object.fromEntries(Object.entries(skills).sort(([a], [b]) => (a < b ? -1 : 1)));
  fs.writeFileSync(path.join(tmp, RECEIPT), JSON.stringify({ schemaVersion: 1, skills: sorted }, null, 2) + '\n');
  fs.renameSync(path.join(tmp, RECEIPT), file);
  fs.rmdirSync(tmp);
}

/** Every entry below `dir` that is not a folder, as sorted relative paths. Links are listed, never followed. */
function filesIn(dir: string, rel = ''): string[] {
  return fs
    .readdirSync(path.join(dir, rel), { withFileTypes: true })
    .flatMap((e) => {
      const name = rel ? `${rel}/${e.name}` : e.name;
      return e.isDirectory() ? filesIn(dir, name) : [name];
    })
    .sort();
}

/** The digest of an installed folder, or null when it holds anything a package does not. `licenses` are the accepted LICENSE hashes. */
function installedDigest(dir: string, licenses: (string | undefined)[]): string | null {
  const files = new Map<string, Buffer>();
  for (const rel of filesIn(dir)) {
    if (path.posix.basename(rel) === '.DS_Store') continue;
    const abs = path.join(dir, rel);
    if (!lstat(abs)!.isFile()) return null;
    const bytes = fs.readFileSync(abs);
    if (rel === 'LICENSE' && licenses.includes(sha256(bytes))) continue;
    if (rel !== 'SKILL.md' && !/^references\/[a-z0-9-]+\.md$/.test(rel)) return null;
    files.set(rel, bytes);
  }
  const entry = files.get('SKILL.md');
  if (!entry) return null;
  files.delete('SKILL.md');
  return packageDigest([['SKILL.md', entry], ...files]);
}

function frontmatter(dir: string): { name?: unknown; metadata?: unknown } {
  try {
    return parseFrontmatter(readText(path.join(dir, 'SKILL.md'))).data;
  } catch {
    return {};
  }
}

export function stateOf(collection: Collection, dir: string, name: string, receipt: Receipt): State {
  const folder = path.join(dir, name);
  const stat = lstat(folder);
  if (!stat) return 'absent';
  if (stat.isSymbolicLink()) return 'link';
  if (!stat.isDirectory()) return 'not-a-folder';
  // Asked before either file is read.
  if (['SKILL.md', 'LICENSE'].some((file) => lstat(path.join(folder, file))?.isSymbolicLink())) return 'link';
  const front = frontmatter(folder);
  if (front.name !== name) return 'foreign';
  const license = sha256(collection.license);
  const digest = installedDigest(folder, [license, receipt[name]?.license]);
  // A copy with the license recorded at its installation, since changed, is an older copy and not an edited one.
  const stale = fs.existsSync(path.join(folder, 'LICENSE')) && sha256(fs.readFileSync(path.join(folder, 'LICENSE'))) !== license;
  if (digest && !stale && digest === collection.skills.get(name)?.digest) return 'current';
  if (digest && digest === receipt[name]?.digest) return 'older';
  return (front.metadata as { collection?: unknown } | undefined)?.collection === COLLECTION ? 'modified' : 'foreign';
}

const REFUSALS: Partial<Record<State, string>> = {
  foreign: "it does not come from this collection, so it may be someone else's skill with the same name. --force replaces or removes it",
  modified: 'it comes from this collection and has been changed since. --force replaces or removes it',
  link: 'it is a symbolic link, or its SKILL.md or LICENSE is one. Remove the link yourself',
  'not-a-folder': 'it is not a folder. Remove it yourself',
};

/** Refusals are collected before anything is written, so a refused run changes nothing. */
function refusals(collection: Collection, target: Target, names: string[], receipt: Receipt, force: boolean): string[] {
  return names.flatMap((name) => {
    const state = stateOf(collection, target.dir, name, receipt);
    const forced = force && (state === 'foreign' || state === 'modified');
    return REFUSALS[state] && !forced ? [`refused  ${path.join(target.dir, name)}: ${REFUSALS[state]}`] : [];
  });
}

export type Options = { force?: boolean; dryRun?: boolean; log?: (line: string) => void };

export function install(collection: Collection, target: Target, names: string[], { force = false, dryRun = false, log = console.log }: Options = {}): number {
  checkTarget(target);
  const unknown = names.filter((n) => !collection.skills.has(n));
  if (unknown.length) throw new Error(`not in this collection: ${unknown.join(', ')}`);
  const receipt = readReceipt(target.dir);
  const refused = refusals(collection, target, names, receipt, force);
  if (refused.length) {
    for (const line of refused) log(line);
    log('Nothing was written.');
    return refused.length;
  }
  // Read and verify every source before the first write.
  const sources = names.map((name) => {
    const { digest, files } = collection.skills.get(name)!;
    const contents = files.map((rel): [string, Buffer] => [rel, fs.readFileSync(path.join(collection.root, 'skills', name, rel))]);
    if (packageDigest(contents) !== digest) throw new Error(`skills/${name} differs from skills/index.json. Run \`pnpm run build\``);
    return { name, digest, contents: [...contents, ['LICENSE', Buffer.from(collection.license)] as [string, Buffer]] };
  });

  for (const { name, digest, contents } of sources) {
    const folder = path.join(target.dir, name);
    const old = lstat(folder) ? filesIn(folder) : [];
    const gone = old.filter((f) => !contents.some(([rel]) => rel === f));
    for (const rel of gone) log(`${dryRun ? 'would remove' : 'removed'}  ${path.join(folder, rel)}`);
    for (const [rel] of contents) log(`${dryRun ? 'would write' : 'wrote'}  ${path.join(folder, rel)}`);
    if (dryRun) continue;
    fs.mkdirSync(target.dir, { recursive: true });
    const tmp = fs.mkdtempSync(path.join(target.dir, '.btb-'));
    let aside: string | null = null;
    try {
      fs.chmodSync(tmp, 0o755);
      for (const [rel, bytes] of contents) {
        fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true });
        fs.writeFileSync(path.join(tmp, rel), bytes);
      }
      aside = swap(tmp, folder);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
    receipt[name] = { version: collection.version, digest, license: sha256(collection.license) };
    writeReceipt(target.dir, receipt);
    // Last, once the new copy is in place and recorded.
    if (aside) discard(aside, log);
  }
  if (!dryRun) log(`wrote  ${path.join(target.dir, RECEIPT)}`);
  return 0;
}

/**
 * Puts `tmp` in place of `folder` and returns where the old folder went. The old
 * one is moved rather than deleted first, so a failed move can be undone, and
 * because Windows cannot rename over an existing folder.
 */
function swap(tmp: string, folder: string): string | null {
  if (!lstat(folder)) {
    fs.renameSync(tmp, folder);
    return null;
  }
  const aside = fs.mkdtempSync(path.join(path.dirname(folder), '.btb-old-'));
  const old = path.join(aside, path.basename(folder));
  try {
    fs.renameSync(folder, old);
    fs.renameSync(tmp, folder);
  } catch (e) {
    try {
      if (lstat(old)) fs.renameSync(old, folder);
      fs.rmdirSync(aside);
    } catch {
      throw new Error(`${folder}: could not be replaced, and the old copy is now at ${old}. ${(e as Error).message}`);
    }
    throw e;
  }
  return aside;
}

/** The install has succeeded by now, so a folder that will not go is only reported. */
function discard(dir: string, log: (line: string) => void): void {
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch {
    log(`left  ${dir}: an old copy that could not be deleted`);
  }
}

/** Names this collection knows about that are present in the directory. */
export function installed(collection: Collection, target: Target): { name: string; state: State; version: string | null }[] {
  checkTarget(target);
  const receipt = readReceipt(target.dir);
  const names = [...new Set([...collection.skills.keys(), ...Object.keys(receipt)])].filter((n) => ID.test(n)).sort();
  return names.flatMap((name) => {
    const state = stateOf(collection, target.dir, name, receipt);
    if (state === 'absent') return [];
    const version = state === 'current' ? collection.version : state === 'older' ? receipt[name]!.version : null;
    return [{ name, state, version }];
  });
}

export function uninstall(collection: Collection, target: Target, names: string[], { force = false, dryRun = false, log = console.log }: Options = {}): number {
  checkTarget(target);
  const receipt = readReceipt(target.dir);
  const unknown = names.filter((n) => !ID.test(n) || (!collection.skills.has(n) && !Object.hasOwn(receipt, n)));
  if (unknown.length) throw new Error(`not in this collection and not installed by it: ${unknown.join(', ')}`);
  const refused = refusals(collection, target, names, receipt, force);
  if (refused.length) {
    for (const line of refused) log(line);
    log('Nothing was removed.');
    return refused.length;
  }
  for (const name of names) {
    const folder = path.join(target.dir, name);
    if (!lstat(folder)) log(`not installed  ${folder}`);
    else {
      for (const rel of filesIn(folder)) log(`${dryRun ? 'would remove' : 'removed'}  ${path.join(folder, rel)}`);
      if (!dryRun) fs.rmSync(folder, { recursive: true });
    }
    delete receipt[name];
    if (!dryRun && lstat(target.dir)) writeReceipt(target.dir, receipt);
  }
  return 0;
}
