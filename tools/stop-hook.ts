#!/usr/bin/env node
// An agent's stop hook. It reads the hook input on stdin and, when files have
// changed, lints them and checks that generated files match their sources. It
// asks the agent to continue at most once per stop, and never runs a model.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { lint } from './lint.ts';

/** Changes under these can leave skills/ or the plugin manifest behind. */
const SOURCES = /^(src|shared|skills|evals|\.claude-plugin)\/|^(package\.json|LICENSE)$/;

function input(): { stop_hook_active?: boolean; cwd?: string } {
  try {
    return JSON.parse(fs.readFileSync(0, 'utf8')) as { stop_hook_active?: boolean; cwd?: string };
  } catch {
    return {};
  }
}

const git = (cwd: string, ...args: string[]) => spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8', timeout: 5000 });

function problems(cwd: string): string[] {
  const top = git(cwd, 'rev-parse', '--show-toplevel');
  if (top.status !== 0) return [];
  const root = top.stdout.trim();
  // -z keeps names as they are. A renamed file is followed by its old name, which no longer exists.
  const changed = git(root, 'status', '--porcelain', '-z', '--untracked-files=all')
    .stdout.split('\0')
    .map((entry) => (entry[2] === ' ' ? entry.slice(3) : entry))
    .filter(Boolean);
  if (!changed.length) return [];
  const found: string[] = [];
  const present = changed.filter((f) => fs.statSync(path.join(root, f), { throwIfNoEntry: false })?.isFile());
  // Without this repository's config or the installed linters there is nothing to hold the files to.
  if (present.length && fs.existsSync(path.join(root, '.oxlintrc.json')) && fs.existsSync(path.join(import.meta.dirname, '../node_modules'))) {
    const result = lint(root, { files: present });
    if (!result.ok) found.push(`Lint failed on changed files. Run \`pnpm run fix\`, then fix what is left.\n${result.output.trim().slice(0, 3000)}`);
  }
  if (changed.some((f) => SOURCES.test(f))) {
    // A worktree may be on a branch that changed the build, so its own tools check it.
    const own = path.join(root, 'tools/btb.ts');
    const r = spawnSync(process.execPath, [fs.existsSync(own) ? own : path.join(import.meta.dirname, 'btb.ts'), 'check', '--root', root], { encoding: 'utf8', timeout: 15_000 });
    const lines = `${r.stdout}${r.stderr}`.split('\n').filter((l) => /^(stale|error)|^ {6}/.test(l));
    if (r.status !== 0) found.push(`The source check failed. Run \`pnpm run build\`, then \`pnpm run check\`.\n${lines.slice(0, 20).join('\n')}`);
  }
  return found;
}

const { stop_hook_active, cwd } = input();
if (!stop_hook_active) {
  const found = problems(cwd ?? process.cwd());
  if (found.length) console.log(JSON.stringify({ decision: 'block', reason: found.join('\n\n') }));
}
