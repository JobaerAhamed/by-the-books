// Reconciles the generated tree on disk with the compiled outputs. Nothing here
// calls a model or the network.
import fs from 'node:fs';
import path from 'node:path';
import { read, walk } from './project.ts';
import type { Issue } from './project.ts';

export type Drift = { path: string; kind: 'missing' | 'changed' | 'obsolete' };

/**
 * Compares compiled outputs with the files on disk and optionally writes them.
 * Under skills/ whatever is not an output is stale and removed. An adapter is
 * one named file: written and compared, never a reason to remove anything.
 */
export function sync(root: string, outputs: Map<string, string>, write: boolean, adapters: Map<string, string> = new Map()): { drift: Drift[]; issues: Issue[] } {
  const issues: Issue[] = [];
  const drift: Drift[] = [];
  const top = fs.lstatSync(path.join(root, 'skills'), { throwIfNoEntry: false });
  if (top && !top.isDirectory()) {
    issues.push({ level: 'error', code: 'unsafe-output', file: 'skills', message: 'skills must be a real directory', fix: 'remove the link or file' });
    return { drift, issues };
  }
  const existing = new Set(walk(root, 'skills', issues));
  for (const rel of adapters.keys()) {
    for (const part of [path.posix.dirname(rel), rel]) if (fs.lstatSync(path.join(root, part), { throwIfNoEntry: false })?.isSymbolicLink()) issues.push({ level: 'error', code: 'symlink', file: part, message: 'a generated file may not be a link' });
  }
  if (issues.length) return { drift, issues };
  for (const [rel, text] of outputs) {
    if (!rel.startsWith('skills/') || rel.split('/').some((part) => part === '..' || part === '')) throw new Error(`refusing to write outside skills/: ${rel}`);
    if (!existing.has(rel)) drift.push({ path: rel, kind: 'missing' });
    else if (read(root, rel) !== text) drift.push({ path: rel, kind: 'changed' });
  }
  for (const rel of existing) if (!outputs.has(rel)) drift.push({ path: rel, kind: 'obsolete' });
  for (const [rel, text] of adapters) {
    if (!fs.existsSync(path.join(root, rel))) drift.push({ path: rel, kind: 'missing' });
    else if (read(root, rel) !== text) drift.push({ path: rel, kind: 'changed' });
  }
  const emitted = [...outputs.keys()].filter((k) => k.split('/').length > 2).length;
  if (!emitted && [...existing].some((rel) => rel.split('/').length > 2)) {
    issues.push({ level: 'error', code: 'empty-output', file: 'skills', message: 'the sources emit no package but skills/ holds some', fix: 'check that src/ is intact. Delete skills/ by hand if removing every package is intended' });
    return { drift, issues };
  }
  if (write) {
    const skillsRoot = path.join(root, 'skills');
    for (const d of drift.filter((x) => x.kind === 'obsolete')) fs.rmSync(path.join(root, ...d.path.split('/')));
    for (const d of drift.filter((x) => x.kind !== 'obsolete')) {
      const abs = path.join(root, ...d.path.split('/'));
      // A directory where a file belongs, or a file where a directory belongs, is stale output.
      if (fs.lstatSync(abs, { throwIfNoEntry: false })?.isDirectory()) fs.rmSync(abs, { recursive: true });
      for (let parent = path.dirname(abs); parent.length > skillsRoot.length; parent = path.dirname(parent)) {
        const st = fs.lstatSync(parent, { throwIfNoEntry: false });
        if (st && !st.isDirectory()) fs.rmSync(parent);
      }
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, outputs.get(d.path) ?? adapters.get(d.path)!);
    }
    const prune = (abs: string) => {
      for (const e of fs.readdirSync(abs, { withFileTypes: true })) if (e.isDirectory()) prune(path.join(abs, e.name));
      if (abs !== path.join(root, 'skills') && !fs.readdirSync(abs).length) fs.rmdirSync(abs);
    };
    if (fs.existsSync(path.join(root, 'skills'))) prune(path.join(root, 'skills'));
  }
  return { drift, issues };
}
