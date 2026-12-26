// Copies the files git tracks, as they are on disk, for rehearsals that hand them
// to other programs. Nothing untracked or ignored can travel.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export function exportTracked(root: string, dest: string): void {
  const list = spawnSync('git', ['-C', root, 'ls-files', '-z', '--cached'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (list.status !== 0) throw new Error(`git ls-files failed: ${list.stderr}`);
  for (const rel of list.stdout.split('\0').filter((f) => f && fs.existsSync(path.join(root, f)))) {
    fs.mkdirSync(path.dirname(path.join(dest, rel)), { recursive: true });
    fs.copyFileSync(path.join(root, rel), path.join(dest, rel));
  }
}
