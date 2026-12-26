#!/usr/bin/env node
// Lint and format in one place: Oxlint and Oxfmt for TypeScript, JavaScript and
// JSON, rumdl for Markdown. The package scripts and the agent hook come through
// here. The git hook runs the same tools through lint-staged, see package.json.
//   node tools/lint.ts            check the whole tree
//   node tools/lint.ts --fix      repair what can be repaired
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOME = path.resolve(import.meta.dirname, '..');
const OXLINT = path.join(HOME, 'node_modules/oxlint/bin/oxlint');
const OXFMT = path.join(HOME, 'node_modules/oxfmt/bin/oxfmt');
const RUMDL = path.join(HOME, 'node_modules/rumdl/bin/rumdl');

export type Result = { ok: boolean; output: string };

// Oxlint looks for its type checker in the tree it lints, then on the path. That tree may have nothing installed.
const ENV = { ...process.env, PATH: `${path.join(HOME, 'node_modules/.bin')}${path.delimiter}${process.env.PATH ?? ''}` };

/** Runs every linter in `root`, on `files` when given and on everything otherwise. */
export function lint(root: string, { files, fix = false }: { files?: string[]; fix?: boolean } = {}): Result {
  const run = (bin: string, args: string[]) => {
    const r = spawnSync(process.execPath, [bin, ...args], { cwd: root, env: ENV, encoding: 'utf8', timeout: 60_000, maxBuffer: 64 * 1024 * 1024 });
    return { ok: r.status === 0, output: r.status === 0 ? '' : `${r.stdout ?? ''}${r.stderr ?? ''}${r.error?.message ?? ''}` };
  };
  const results: Result[] = [];
  // Oxlint and Oxfmt are told to skip what they do not handle, rumdl only takes Markdown.
  if (!files || files.length) {
    const rest = ['--no-error-on-unmatched-pattern', ...(files ?? ['.'])];
    results.push(run(OXLINT, [...(fix ? ['--fix'] : []), ...rest]), run(OXFMT, [...(fix ? [] : ['--check']), ...rest]));
  }
  const pages = files?.filter((f) => f.endsWith('.md'));
  if (!pages || pages.length) results.push(run(RUMDL, ['check', ...(fix ? ['--fix'] : []), ...(pages ?? ['.'])]));
  return { ok: results.every((r) => r.ok), output: results.map((r) => r.output).join('') };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [mode, ...rest] = process.argv.slice(2);
  if (rest.length || (mode !== undefined && mode !== '--fix')) {
    console.error('Usage: node tools/lint.ts [--fix]');
    process.exit(2);
  }
  const result = lint(process.cwd(), { fix: mode === '--fix' });
  if (!result.ok) {
    console.error(result.output.trimEnd());
    console.error(mode === '--fix' ? '\nThese need a change by hand.' : '\nRun `pnpm run fix`.');
    process.exit(1);
  }
  console.log('Lint OK');
}
