#!/usr/bin/env node
// Prepares a release and decides whether one is due. No dependency, so the
// release workflow can ask before it installs anything.
//   node tools/release.ts prepare [patch|minor|major]   bump, draft the changelog, rebuild
//   node tools/release.ts gate                          should this workflow run publish?
//   node tools/release.ts notes <version>               that version's changelog section
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from './commits.ts';
import { MARKETPLACE } from './lib/adapters.ts';
import { quotes, QUOTING } from './lib/quoting.ts';

export const BUMPS = ['patch', 'minor', 'major'] as const;
type Bump = (typeof BUMPS)[number];

export function bump(version: string, kind: Bump): string {
  const parts = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!parts) throw new Error(`cannot bump "${version}": expected MAJOR.MINOR.PATCH`);
  const [major, minor, patch] = [Number(parts[1]), Number(parts[2]), Number(parts[3])];
  return kind === 'major' ? `${major + 1}.0.0` : kind === 'minor' ? `${major}.${minor + 1}.0` : `${major}.${minor}.${patch + 1}`;
}

/** Semantic version precedence: negative when `a` comes before `b`. Build metadata is not ordered. */
export function compareVersions(a: string, b: string): number {
  const parts = (v: string) => {
    const m = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(v);
    if (!m) throw new Error(`cannot compare the version "${v}"`);
    return { core: [m[1]!, m[2]!, m[3]!], pre: m[4]?.split('.') ?? [] };
  };
  const numeric = /^\d+$/;
  // Numbers compare as numbers and come before words.
  const part = (x: string, y: string) => (numeric.test(x) && numeric.test(y) ? Number(x) - Number(y) : numeric.test(x) !== numeric.test(y) ? (numeric.test(x) ? -1 : 1) : x < y ? -1 : x > y ? 1 : 0);
  const [left, right] = [parts(a), parts(b)];
  for (let i = 0; i < 3; i++) {
    const d = part(left.core[i]!, right.core[i]!);
    if (d) return d;
  }
  // A prerelease comes before the release it leads to.
  if (!left.pre.length || !right.pre.length) return right.pre.length - left.pre.length;
  for (let i = 0; i < Math.min(left.pre.length, right.pre.length); i++) {
    const d = part(left.pre[i]!, right.pre[i]!);
    if (d) return d;
  }
  return left.pre.length - right.pre.length;
}

/** The body under `## [name]`, or an empty string when there is no such section. */
export function section(changelog: string, name: string): string {
  const lines = changelog.split('\n');
  const start = lines.findIndex((l) => l === `## [${name}]` || l.startsWith(`## [${name}] `));
  if (start < 0) return '';
  const end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  return lines
    .slice(start + 1, end < 0 ? undefined : end)
    .join('\n')
    .trim();
}

const BREAKING = 'Breaking changes';
/** The commit types a user notices, and where their lines go. */
const GROUPS = { feat: 'Added', fix: 'Fixed', perf: 'Performance', revert: 'Reverted' } as const;

export type Plan = {
  /** Null when no commit holds anything for a user. */
  bump: Bump | null;
  /** The drafted changelog body, breaking changes first. */
  notes: string;
  /** Commits the rules could not read, which count for nothing. */
  unparsed: string[];
};

type Group = { heading: string; lines: string[] };
const render = (preamble: string, groups: Group[]) => [preamble, ...groups.map((g) => `### ${g.heading}\n\n${g.lines.join('\n')}`)].filter(Boolean).join('\n\n');

/** What the commits since a release ask for. While the version starts with 0, a breaking change is a minor one. */
export function plan(commits: { hash: string; message: string }[], version: string): Plan {
  const groups: Group[] = [BREAKING, ...Object.values(GROUPS)].map((heading) => ({ heading, lines: [] }));
  const add = (heading: string, line: string) => groups.find((g) => g.heading === heading)!.lines.push(line);
  const unparsed: string[] = [];
  for (const { hash, message } of commits) {
    const result = parse(message);
    if (!result.ok) {
      unparsed.push(`${hash.slice(0, 7)} ${message.split('\n')[0]}`);
      continue;
    }
    const { type, scope, breaking, description } = result.commit;
    const subject = `- ${scope ? `**${scope}:** ` : ''}${description}`;
    if (breaking) add(BREAKING, breaking === description ? subject : `${subject}: ${breaking}`);
    if (type && type in GROUPS) add(GROUPS[type as keyof typeof GROUPS], subject);
  }
  const has = (...headings: string[]) => groups.some((g) => headings.includes(g.heading) && g.lines.length);
  const kind: Bump | null = has(BREAKING) ? (version.startsWith('0.') ? 'minor' : 'major') : has(GROUPS.feat) ? 'minor' : has(...Object.values(GROUPS)) ? 'patch' : null;
  return {
    bump: kind,
    notes: render(
      '',
      groups.filter((g) => g.lines.length),
    ),
    unparsed,
  };
}

/** A section body as its opening text and its `###` groups. */
function split(body: string): { preamble: string; groups: Group[] } {
  const [preamble = '', ...parts] = body.split(/^### /m);
  return {
    preamble: preamble.trim(),
    groups: parts.map((part) => {
      const [heading = '', ...lines] = part.trim().split('\n');
      return { heading: heading.trim(), lines: lines.join('\n').trim().split('\n') };
    }),
  };
}

/** Adds drafted lines to what a person wrote. Nothing of theirs is dropped or reworded. */
function join(written: string, drafted: string): string {
  const { preamble, groups } = split(written);
  for (const draft of split(drafted).groups) {
    const same = groups.find((g) => g.heading.toLowerCase() === draft.heading.toLowerCase());
    if (same) same.lines.push(...draft.lines.filter((l) => !same.lines.includes(l)));
    else if (draft.heading === BREAKING) groups.unshift(draft);
    else groups.push(draft);
  }
  groups.sort((a, b) => Number(b.heading === BREAKING) - Number(a.heading === BREAKING));
  return render(preamble, groups);
}

/** Gives what is under Unreleased, with any drafted lines, to `version` and leaves Unreleased empty. */
export function moveUnreleased(changelog: string, version: string, date: string, drafted = ''): string {
  const written = section(changelog, 'Unreleased');
  if (!written && !drafted) throw new Error('CHANGELOG.md: nothing under "## [Unreleased]" to release');
  if (section(changelog, version)) throw new Error(`CHANGELOG.md: there is already a section for ${version}`);
  const lines = changelog.split('\n');
  const start = lines.indexOf('## [Unreleased]');
  if (start < 0) throw new Error('CHANGELOG.md: no "## [Unreleased]" heading');
  const end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  const rest = end < 0 ? [] : lines.slice(end);
  return [...lines.slice(0, start), '## [Unreleased]', '', `## [${version}] - ${date}`, '', join(written, drafted), '', ...rest].join('\n').replace(/\n*$/, '\n');
}

export type Facts = {
  event: string;
  ref: string;
  /** A manual run that was asked to publish, not only to rehearse. */
  publish: boolean;
  version: string;
  /** The version before the push, or null when it cannot be known. */
  before: string | null;
  changelog: string;
  tags: string[];
};

/**
 * Publishing answers an event, never a state left lying around: a push to main
 * that raises the version, or a manual run that asks for it, which may be a backport. Either way the
 * version needs a changelog section and no tag yet.
 */
export function decide(f: Facts): { publish: boolean; reason: string } {
  const no = (reason: string) => ({ publish: false, reason });
  if (f.ref !== 'refs/heads/main') return no(`${f.ref} is not main`);
  if (f.event === 'push') {
    if (f.before === null) return no('the version before this push is unknown');
    if (f.before === f.version) return no(`the version stays ${f.version}`);
    if (compareVersions(f.version, f.before) <= 0) return no(`${f.version} is not higher than ${f.before}. Publish a backport with a manual run`);
  } else if (f.event !== 'workflow_dispatch') return no(`a ${f.event} event never publishes`);
  else if (!f.publish) return no('dry run');
  if (f.tags.includes(`v${f.version}`)) return no(`v${f.version} is already tagged`);
  if (!section(f.changelog, f.version)) return no(`CHANGELOG.md has no section for ${f.version}`);
  return { publish: true, reason: `publish v${f.version}` };
}

const git = (root: string, ...args: string[]): string | null => {
  const r = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout : null;
};
const read = (root: string, file: string) => fs.readFileSync(path.join(root, file), 'utf8');
const versionIn = (json: string | null): string | null => (json ? ((JSON.parse(json) as { version?: string }).version ?? null) : null);

/** The commits since the last release tag, or null before the first. */
function sinceLastTag(root: string): { hash: string; message: string }[] | null {
  if (!git(root, 'tag', '--list', 'v*')?.trim()) return null;
  const missing = 'Fetch the whole history and its tags: `git fetch --unshallow --tags`';
  if (git(root, 'rev-parse', '--is-shallow-repository')?.trim() === 'true') throw new Error(`this clone is shallow. ${missing}`);
  const tag = git(root, 'describe', '--tags', '--match', 'v*', '--abbrev=0')?.trim();
  if (!tag) throw new Error(`no release tag is in the history of this branch. ${missing}`);
  const log = git(root, 'log', '-z', '--reverse', '--format=%H%n%B', `${tag}..HEAD`);
  if (log === null) throw new Error(`cannot read the commits since ${tag}`);
  return log
    .split('\0')
    .filter(Boolean)
    .map((entry) => ({ hash: entry.slice(0, entry.indexOf('\n')), message: entry.slice(entry.indexOf('\n') + 1) }));
}

/** What to do with a prepared release, as commands to copy. */
function nextSteps(version: string, first: boolean, built: string[]): string {
  const title = `chore(release): ${version}`;
  return [
    'Review CHANGELOG.md, then:',
    '',
    `  git switch -c release/${version}`,
    `  git add package.json CHANGELOG.md ${built.join(' ')}`,
    `  git commit -m "${title}"`,
    '  pnpm run release:check',
    `  git push -u origin release/${version}`,
    `  gh pr create --title "${title}" --body "Release ${version}."`,
    '',
    first ? 'Merging it publishes nothing, because the version does not change. After the merge:\n\n  gh workflow run release.yml -f dry_run=false' : 'Squash merge the pull request. The merge publishes the release.',
  ].join('\n');
}

function prepare(root: string, asked: Bump | undefined): void {
  const current = versionIn(read(root, 'package.json'))!;
  const commits = sinceLastTag(root);
  const tagged = git(root, 'tag', '--list', `v${current}`)?.trim();
  if (!asked && commits && !tagged) throw new Error(`${current} is prepared but not tagged. Release it, or name a bump: pnpm run release:prepare patch`);
  const planned = commits ? plan(commits, current) : null;
  if (planned?.unparsed.length) console.log(`These commits could not be read and count for nothing:\n${planned.unparsed.map((u) => `  ${u}`).join('\n')}\n`);

  // Before the first tag there is nothing to bump from: what package.json says is what ships.
  const kind = asked ?? planned?.bump;
  if (!kind && commits) {
    console.log(`Nothing to release: no commit since the last tag changes anything for a user. To release anyway, name a bump: pnpm run release:prepare patch`);
    return;
  }
  const next = kind ? bump(current, kind) : current;
  const changelog = moveUnreleased(read(root, 'CHANGELOG.md'), next, new Date().toISOString().slice(0, 10), planned?.notes);
  const json = JSON.parse(read(root, 'package.json')) as { version: string };
  json.version = next;
  fs.writeFileSync(path.join(root, 'package.json'), `${JSON.stringify(json, null, 2)}\n`);
  fs.writeFileSync(path.join(root, 'CHANGELOG.md'), changelog);
  const built = spawnSync(process.execPath, [path.join(import.meta.dirname, 'btb.ts'), 'build', '--root', root], { stdio: 'inherit' });
  if (built.status !== 0) throw new Error(`the version is now ${next}, but the build failed. Fix it and run \`pnpm run build\``);
  console.log(`\nPrepared ${next}. ${nextSteps(next, !commits, ['skills', ...(fs.existsSync(path.join(root, MARKETPLACE)) ? [MARKETPLACE] : []), ...(quotes(root) ? QUOTING : [])])}`);
}

/** Reads the workflow's environment and writes `publish`, `build` and `version` for later jobs. */
function gate(root: string, env: NodeJS.ProcessEnv): void {
  const version = versionIn(read(root, 'package.json'))!;
  const before = /^0*$/.test(env.BEFORE ?? '') ? null : versionIn(git(root, 'show', `${env.BEFORE}:package.json`));
  const result = decide({
    event: env.GITHUB_EVENT_NAME ?? '',
    ref: env.GITHUB_REF ?? '',
    publish: env.DRY_RUN === 'false',
    version,
    before,
    changelog: read(root, 'CHANGELOG.md'),
    tags: git(root, 'tag', '--list')?.split('\n') ?? [],
  });
  console.log(result.reason);
  // A manual run always builds, so that the dry run rehearses both systems.
  const out = `publish=${result.publish}\nbuild=${result.publish || env.GITHUB_EVENT_NAME === 'workflow_dispatch'}\nversion=${version}\n`;
  if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, out);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, value, ...rest] = process.argv.slice(2);
  const usage = () => {
    console.error('Usage: node tools/release.ts prepare [patch|minor|major] | gate | notes <version>');
    process.exit(2);
  };
  try {
    if (rest.length) usage();
    if (command === 'prepare' && (value === undefined || (BUMPS as readonly string[]).includes(value))) prepare(process.cwd(), value as Bump | undefined);
    else if (command === 'gate' && !value) gate(process.cwd(), process.env);
    else if (command === 'notes' && value) console.log(section(read(process.cwd(), 'CHANGELOG.md'), value));
    else usage();
  } catch (e) {
    console.error(`error: ${(e as Error).message}`);
    process.exit(1);
  }
}
