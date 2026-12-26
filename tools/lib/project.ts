// Loads the skill sources: the shared types, a tree walk that follows no link and
// loadProject. Nothing here calls a model or the network.
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from './adapters.ts';
import { normalize, parseFrontmatter, readText } from './text.ts';
import type { FrontValue } from './text.ts';

export type Issue = { level: 'error' | 'warn'; code: string; file: string; message: string; fix?: string };
export type Status = 'draft' | 'candidate' | 'released';

export const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** Stamped into every package, so that a copy of ours is told apart from someone else's skill of the same name. */
export const COLLECTION = 'by-the-books';
/** Whether `text` uses the skill name `id` as a whole word. A longer hyphenated word that contains it does not count. */
export const namesSkill = (text: string, id: string): boolean => new RegExp(`(?<![a-z0-9-])${id}(?![a-z0-9-])`, 'i').test(text);
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const STATUSES: readonly string[] = ['draft', 'candidate', 'released'];

type Principle = { id: string; title: string; owner: string; status: string; sources: string[]; body: string; file: string };
export type Skill = { name: string; description: string; status: Status; entry: string; references: Map<string, string>; dir: string };
export type Project = {
  root: string;
  version: string;
  /** SPDX identifier from package.json, stamped into every package so it travels with a copied folder. */
  license: string | null;
  /** The LICENSE text, which ships beside the built skills. */
  licenseText: string | null;
  /** What the plugin manifest says, when package.json names the project. */
  plugin: Plugin | null;
  catalog: Record<string, { scope: string; boundary: string }>;
  /** Skills about one technology, marked `stack` in the catalog. They ship as a plugin of their own. */
  stack: ReadonlySet<string>;
  principles: Map<string, Principle>;
  skills: Skill[];
  issues: Issue[];
};

export const posix = (...parts: string[]) => parts.join('/');
export const str = (v: FrontValue | undefined): string => (typeof v === 'string' ? v : '');

/**
 * Lists files under `dir` as sorted POSIX paths relative to `root`. Symlinks
 * and names that collide on case-insensitive disks are reported, never followed.
 */
export function walk(root: string, dir: string, issues: Issue[]): string[] {
  const out: string[] = [];
  const parts = dir.split('/').filter((p) => p && p !== '.');
  for (let i = 1; i < parts.length; i++) {
    const rel = parts.slice(0, i).join('/');
    if (fs.lstatSync(path.join(root, ...parts.slice(0, i)), { throwIfNoEntry: false })?.isSymbolicLink()) {
      issues.push({ level: 'error', code: 'symlink', file: rel, message: 'symlinks are not allowed in factory trees', fix: 'replace the link with a real directory' });
      return out;
    }
  }
  const visit = (rel: string) => {
    const abs = path.join(root, ...rel.split('/'));
    const stat = fs.lstatSync(abs, { throwIfNoEntry: false });
    if (!stat) return;
    if (stat.isSymbolicLink()) {
      issues.push({ level: 'error', code: 'symlink', file: rel, message: 'symlinks are not allowed in factory trees', fix: 'replace the link with a real file' });
    } else if (stat.isDirectory()) {
      for (const name of fs.readdirSync(abs).sort()) visit(posix(rel, name));
    } else if (stat.isFile()) out.push(rel);
    else issues.push({ level: 'error', code: 'special-file', file: rel, message: 'only regular files and directories are allowed', fix: 'remove it' });
  };
  visit(dir);
  issues.push(...caseCollisions(out));
  return out;
}

/** Paths that differ only in case, which a case-insensitive disk cannot hold side by side. */
export function caseCollisions(files: string[]): Issue[] {
  const issues: Issue[] = [];
  const seen = new Map<string, string>();
  for (const file of files) {
    const key = file.toLowerCase();
    const other = seen.get(key);
    if (other) issues.push({ level: 'error', code: 'case-collision', file, message: `collides with ${other} on case-insensitive file systems`, fix: 'rename one of the files' });
    seen.set(key, file);
  }
  return issues;
}

export const read = (root: string, rel: string) => {
  try {
    return readText(path.join(root, ...rel.split('/')));
  } catch (e) {
    throw new Error(`${rel}: ${(e as Error).message}`, { cause: e });
  }
};

/** Reads a required JSON object from a real file, with a message that names the file. */
function readObject(root: string, rel: string): Record<string, unknown> {
  if (fs.lstatSync(path.join(root, ...rel.split('/')), { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error(`${rel}: must be a real file, not a link`);
  let value: unknown;
  try {
    value = JSON.parse(read(root, rel));
  } catch (e) {
    throw new Error(`${(e as Error).message.startsWith(rel) ? '' : rel + ': '}${(e as Error).message}`, { cause: e });
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${rel}: expected a JSON object`);
  return value as Record<string, unknown>;
}

export function loadProject(root: string): Project {
  const issues: Issue[] = [];
  const err = (code: string, file: string, message: string, fix?: string) => issues.push({ level: 'error', code, file, message, ...(fix ? { fix } : {}) });
  const rawCatalog = readObject(root, 'shared/catalog.json');
  const catalog: Project['catalog'] = Object.create(null) as Project['catalog'];
  const stack = new Set<string>();
  for (const [id, entry] of Object.entries(rawCatalog)) {
    const e = entry as { scope?: unknown; boundary?: unknown; stack?: unknown } | null;
    if (!ID.test(id) || id.length > 64 || !e || typeof e.scope !== 'string' || typeof e.boundary !== 'string') err('catalog', 'shared/catalog.json', `entry "${id}" needs a kebab-case id with scope and boundary text`);
    else {
      catalog[id] = { scope: e.scope, boundary: e.boundary };
      if (e.stack === true) stack.add(id);
      else if (e.stack !== undefined) err('catalog', 'shared/catalog.json', `"stack" of "${id}" must be true or left out`);
    }
  }
  const rawVersion = readObject(root, 'package.json').version;
  const version = typeof rawVersion === 'string' && SEMVER.test(rawVersion) ? rawVersion : '0.0.0';
  if (version !== rawVersion) err('version', 'package.json', 'version must be a semantic version such as 1.2.3', 'it names archives and is stamped into every package');
  const srcStat = fs.lstatSync(path.join(root, 'src'), { throwIfNoEntry: false });
  if (!srcStat?.isDirectory()) err('missing-sources', 'src', 'src must be a real directory of skill sources', 'run from the project root, or create src/<skill>/skill.template.md');

  const principles = new Map<string, Principle>();
  for (const file of walk(root, 'shared/principles', issues)) {
    const stem = /^shared\/principles\/([^/]+)\.md$/.exec(file)?.[1];
    if (!stem || !ID.test(stem)) {
      err('unexpected-file', file, 'principles are flat kebab-case .md files', 'move or rename it to shared/principles/<id>.md');
      continue;
    }
    try {
      const { data, body } = parseFrontmatter(read(root, file));
      const p: Principle = { id: str(data.id), title: str(data.title), owner: str(data.owner), status: str(data.status), sources: Array.isArray(data.sources) ? data.sources : [], body: normalize(body), file };
      if (p.id !== stem) err('principle-id', file, `id "${p.id}" must equal the file name "${stem}"`);
      if (!p.title) err('principle-field', file, 'title is required');
      if (!catalog[p.owner]) err('principle-owner', file, `owner "${p.owner}" is not a discipline in shared/catalog.json`, 'name exactly one owning discipline');
      if (p.status !== 'draft' && p.status !== 'reviewed') err('principle-field', file, 'status must be draft or reviewed');
      if (!p.sources.length) err('principle-field', file, 'sources needs at least one note', 'name the standard the rule rests on, or write "general engineering practice, not checked against a primary source" or "original judgment on ..."');
      if (!p.body.trim()) err('principle-empty', file, 'the body is empty');
      if (p.body.includes('{{')) err('principle-nested', file, 'principles cannot include other principles', 'inline the text or reference both from the skill');
      principles.set(stem, p);
    } catch (e) {
      err('frontmatter', file, (e as Error).message);
    }
  }
  const titles = new Map<string, string>();
  for (const p of principles.values()) {
    const key = p.title.toLowerCase();
    if (key && titles.has(key)) err('duplicate-concept', p.file, `same title as ${titles.get(key)}`, 'merge the records and keep one owner');
    titles.set(key, p.file);
  }

  const skills: Skill[] = [];
  const srcFiles = walk(root, 'src', issues);
  const dirs = [...new Set(srcFiles.map((f) => f.split('/')[1]!))].sort();
  for (const name of dirs) {
    const dir = posix('src', name);
    if (!ID.test(name) || name.length > 64) {
      err('skill-name', dir, 'a skill directory uses lowercase letters, digits and single hyphens, at most 64 characters');
      continue;
    }
    const entryFile = posix(dir, 'skill.template.md');
    const references = new Map<string, string>();
    for (const file of srcFiles.filter((f) => f.startsWith(dir + '/'))) {
      const ref = /^references\/([^/]+)\.md$/.exec(file.slice(dir.length + 1))?.[1];
      if (file === entryFile) continue;
      if (ref && ID.test(ref)) {
        try {
          references.set(`references/${ref}.md`, normalize(read(root, file)));
        } catch (e) {
          err('unreadable', file, (e as Error).message);
        }
      } else err('unexpected-file', file, 'a skill source holds skill.template.md and references/<kebab-name>.md only', 'remove it or move it under references/');
    }
    if (!srcFiles.includes(entryFile)) {
      err('missing-entry', dir, 'skill.template.md is missing', `create ${entryFile}`);
      continue;
    }
    try {
      const { data, body } = parseFrontmatter(read(root, entryFile));
      const status = str(data.status);
      if (str(data.name) !== name) err('skill-name', entryFile, `name "${str(data.name)}" must equal the directory "${name}"`);
      if (!catalog[name]) err('skill-unknown', entryFile, `"${name}" is not a discipline in shared/catalog.json`, 'a new discipline needs an owner decision');
      if (!STATUSES.includes(status)) err('skill-status', entryFile, 'status must be draft, candidate or released');
      skills.push({ name, description: str(data.description), status: (STATUSES.includes(status) ? status : 'draft') as Status, entry: normalize(body), references, dir });
    } catch (e) {
      err('frontmatter', entryFile, (e as Error).message);
    }
  }
  const { license: rawLicense, name, description, author, repository } = readObject(root, 'package.json');
  const plugin = typeof name === 'string' && typeof description === 'string' && typeof author === 'string' ? { name, description, author, ...(repository && typeof repository === 'object' ? { repository } : {}) } : null;
  const licenseText = fs.lstatSync(path.join(root, 'LICENSE'), { throwIfNoEntry: false })?.isFile() ? read(root, 'LICENSE') : null;
  const license = typeof rawLicense === 'string' && /^[A-Za-z0-9.+-]{1,40}$/.test(rawLicense) ? rawLicense : null;
  return { root, version, license, licenseText, plugin, stack, catalog, principles, skills, issues };
}
