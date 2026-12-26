#!/usr/bin/env node
// The commit rules, in one place: conventional commits, as the commit-msg hook,
// the pull request title check and release:prepare read them. No dependency,
// so the hook and the workflow run it without an install.
//   node tools/commits.ts <file>     check a commit message file
//   node tools/commits.ts --title    check the pull request title in $TITLE
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const TYPES = ['feat', 'fix', 'docs', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert'] as const;
export type Type = (typeof TYPES)[number];

/** Parts of the repository that are not one skill. A change to several skills is `skills`. */
export const AREAS = ['skills', 'shared', 'evals', 'tools', 'installer', 'release', 'site', 'docs', 'ci', 'hooks', 'deps', 'deps-dev'];

const EXAMPLE = 'fix(installer): refuse a linked skill folder';
const skillNames = () => Object.keys(JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../shared/catalog.json'), 'utf8')) as object);

export type Commit = {
  /** Null for a merge, fixup or squash, which git writes and no release reads. */
  type: Type | null;
  scope: string | null;
  /** What breaks, or null. */
  breaking: string | null;
  description: string;
};
export type Parsed = { ok: true; commit: Commit } | { ok: false; reason: string };

const unix = (text: string) => text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');

/** A commit message file as git will keep it: no comment lines, and nothing below the scissors of a verbose commit. */
export function clean(text: string, comment = '#'): string {
  const lines = unix(text).split('\n');
  const scissors = lines.indexOf(`${comment} ------------------------ >8 ------------------------`);
  return lines
    .slice(0, scissors < 0 ? undefined : scissors)
    .filter((l) => !l.startsWith(comment))
    .join('\n')
    .trim();
}

/** The `BREAKING CHANGE:` footer's text, outside HTML comments and code fences. */
function footer(body: string): string | null {
  const lines = body
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^(```|~~~)[\s\S]*?^\1.*$/gm, '')
    .split('\n');
  const start = lines.findIndex((l) => /^BREAKING[ -]CHANGE: /.test(l));
  if (start < 0) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => !l.trim() || /^([A-Za-z-]+|BREAKING CHANGE)(: | #)/.test(l));
  return [lines[start]!.replace(/^[^:]+: /, ''), ...rest.slice(0, end < 0 ? undefined : end)].map((l) => l.trim()).join(' ');
}

/** Reads one message. `title` is a pull request title, which becomes the commit on main. */
export function parse(message: string, { title = false } = {}): Parsed {
  const no = (reason: string): Parsed => ({ ok: false, reason });
  const [header = '', second, ...rest] = unix(message).trimEnd().split('\n');
  if (!header.trim()) return no('the message is empty');

  const reverted = /^(?:Revert|Reapply) "(.*)"( \(#\d+\))?$/.exec(header);
  if (reverted) return { ok: true, commit: { type: 'revert', scope: null, breaking: null, description: `${reverted[1]}${reverted[2] ?? ''}` } };
  if (/^(Merge |fixup! |squash! |amend! )/.test(header)) {
    if (title) return no('a merge, fixup or squash message cannot be a pull request title');
    return { ok: true, commit: { type: null, scope: null, breaking: null, description: header } };
  }

  const match = /^([A-Za-z]+)(?:\(([^()]*)\))?(!)?:(.*)$/.exec(header);
  if (!match) return no(`no type. Start with "<type>: " or "<type>(<scope>): ", where the type is one of ${TYPES.join(', ')}`);
  const [, type, scope, bang, after] = match as unknown as [string, string, string | undefined, string | undefined, string];
  if (!(TYPES as readonly string[]).includes(type)) return no(`unknown type "${type}". Use one of ${TYPES.join(', ')}`);
  if (scope === '') return no('empty scope. Name one or leave the parentheses out');
  if (scope !== undefined && !AREAS.includes(scope) && !skillNames().includes(scope)) return no(`unknown scope "${scope}". Use a skill name or one of ${AREAS.join(', ')}, or leave it out`);
  if (!after.trim()) return no('no description after the colon');
  if (!/^ \S/.test(after)) return no('put one space after the colon');
  if (second?.trim()) return no('leave a blank line after the first line');
  const description = after.trim();
  return { ok: true, commit: { type: type as Type, scope: scope ?? null, breaking: footer(rest.join('\n')) ?? (bang ? description : null), description } };
}

/** The refusal a person reads. The message is indented, so that a workflow runner takes no command from it. */
export function refusal(message: string, reason: string): string {
  return [`Commit message rejected.`, `  message: ${message.split('\n')[0]}`, `  reason:  ${reason}`, `  example: ${EXAMPLE}`].join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [what, ...rest] = process.argv.slice(2);
  if (!what || rest.length) {
    console.error('Usage: node tools/commits.ts <message file> | --title');
    process.exit(2);
  }
  const title = what === '--title';
  const comment = () => {
    const set = spawnSync('git', ['config', '--get', 'core.commentChar'], { encoding: 'utf8' }).stdout?.trim();
    // "auto" picks a character for each message, and "#" is its first choice.
    return set && set !== 'auto' ? set : '#';
  };
  const message = title ? unix(process.env.TITLE ?? '') : clean(fs.readFileSync(what, 'utf8'), comment());
  const result = parse(message, { title });
  if (!result.ok) {
    console.error(refusal(message, result.reason));
    process.exit(1);
  }
}
