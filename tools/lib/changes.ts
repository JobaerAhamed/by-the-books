// What changed in the built collection since a git ref. A version bump alone
// rewrites every SKILL.md, so the version line is ignored when comparing.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

type Index = { version: string; skills: { name: string; files: { path: string; sha256: string }[] }[] };
export type Change = { name: string; entry: boolean; added: string[]; removed: string[]; changed: string[] };
export type Changes = { ref: string; from: string | null; to: string; added: string[]; removed: string[]; changed: Change[] };

function git(root: string, ...args: string[]): string | null {
  const r = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw new Error(`git: ${r.error.message}`);
  return r.status === 0 ? r.stdout : null;
}

/** The latest `v*` tag behind HEAD, or the root commit when there is none. */
export function defaultRef(root: string): string {
  const tag = git(root, 'tag', '--list', 'v*', '--merged', 'HEAD', '--sort=-v:refname')?.split('\n')[0];
  const first = tag || git(root, 'rev-list', '--max-parents=0', 'HEAD')?.split('\n')[0];
  if (!first) throw new Error('no commit to compare with: is this a git repository with a history?');
  return first;
}

const withoutVersion = (text: string | null) => text?.replace(/^  version: "[^"\n]*"$/m, '');

export function changesSince(root: string, ref = defaultRef(root)): Changes {
  if (ref.startsWith('-') || git(root, 'rev-parse', '--verify', '--quiet', `${ref}^{commit}`) === null) throw new Error(`not a commit: ${ref}`);
  const now = JSON.parse(fs.readFileSync(path.join(root, 'skills', 'index.json'), 'utf8')) as Index;
  const stored = git(root, 'show', `${ref}:./skills/index.json`);
  const before = stored === null ? null : (JSON.parse(stored) as Index);
  const old = new Map(before?.skills.map((s) => [s.name, s]));

  const changed: Change[] = [];
  for (const skill of now.skills) {
    const was = old.get(skill.name);
    if (!was) continue;
    const refs = (files: Index['skills'][number]['files']) => new Map(files.filter((f) => f.path !== 'SKILL.md').map((f) => [f.path.replace('references/', ''), f.sha256]));
    const a = refs(was.files);
    const b = refs(skill.files);
    const entryFile = `skills/${skill.name}/SKILL.md`;
    const change: Change = {
      name: skill.name,
      entry: withoutVersion(git(root, 'show', `${ref}:./${entryFile}`)) !== withoutVersion(fs.readFileSync(path.join(root, entryFile), 'utf8')),
      added: [...b.keys()].filter((k) => !a.has(k)),
      removed: [...a.keys()].filter((k) => !b.has(k)),
      changed: [...b.keys()].filter((k) => a.has(k) && a.get(k) !== b.get(k)),
    };
    if (change.entry || change.added.length || change.removed.length || change.changed.length) changed.push(change);
  }
  const names = new Set(now.skills.map((s) => s.name));
  return { ref, from: before?.version ?? null, to: now.version, added: [...names].filter((n) => !old.has(n)), removed: [...old.keys()].filter((n) => !names.has(n)), changed };
}

/** Markdown, ready to start release notes from. */
export function formatChanges(c: Changes): string {
  const since = /^[0-9a-f]{40}$/.test(c.ref) ? c.ref.slice(0, 7) : c.ref;
  const lines = [`Changes since ${since} (${c.from ?? 'no built collection'} to ${c.to})`];
  const section = (title: string, items: string[]) => items.length && lines.push('', `### ${title}`, '', ...items.map((i) => `- ${i}`));
  section(
    'Added skills',
    c.added.map((n) => `\`${n}\``),
  );
  section(
    'Removed skills',
    c.removed.map((n) => `\`${n}\``),
  );
  section(
    'Changed skills',
    c.changed.map((s) => {
      const list = (label: string, files: string[]) => (files.length ? `references ${label}: ${files.map((f) => `\`${f}\``).join(', ')}` : '');
      return `\`${s.name}\`: ${[s.entry ? 'entry' : '', list('added', s.added), list('removed', s.removed), list('changed', s.changed)].filter(Boolean).join('; ')}`;
    }),
  );
  if (lines.length === 1) lines.push('', 'No skill changed.');
  return lines.join('\n') + '\n';
}
