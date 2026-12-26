// Checks built archives the way a person who downloads them would use them.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validatePackage } from './validate.ts';
import { loadCollection } from './install.ts';
import { unzip } from './zip.ts';

const same = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join('\n') === [...b].sort().join('\n');

/** Returns every problem found with `dist/` against the built collection in `root`. `extra` are the plugin packages it should also hold. */
export function checkArchives(root: string, extra: ReadonlyMap<string, Buffer> = new Map()): string[] {
  const problems: string[] = [];
  const dist = path.join(root, 'dist');
  const collection = loadCollection(root);
  const skillZips = [...collection.skills.keys()].map((name) => `${name}-${collection.version}.zip`);
  const allZip = `by-the-books-${collection.version}.zip`;

  const sums = new Map(
    fs
      .readFileSync(path.join(dist, 'SHA256SUMS'), 'utf8')
      .trimEnd()
      .split('\n')
      .map((line) => [line.slice(66), line.slice(0, 64)]),
  );
  if (!same([...sums.keys()], [...skillZips, allZip, ...extra.keys()])) problems.push('SHA256SUMS does not list exactly one archive per skill and the collection');
  if (!same(fs.readdirSync(dist), [...skillZips, allZip, ...extra.keys(), 'SHA256SUMS'])) problems.push('dist/ does not hold exactly the listed archives');
  for (const [name, sum] of sums) {
    const file = path.join(dist, path.basename(name));
    if (!fs.existsSync(file)) problems.push(`${name}: listed and missing`);
    else if (crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') !== sum) problems.push(`${name}: checksum differs`);
  }
  if (problems.length) return problems;
  for (const [name, bytes] of extra) if (!fs.readFileSync(path.join(dist, name)).equals(bytes)) problems.push(`${name}: differs from the built skills`);

  const wanted = (name: string) => [...collection.skills.get(name)!.files, 'LICENSE'].map((f) => `${name}/${f}`);
  const all = unzip(fs.readFileSync(path.join(dist, allZip)));
  if (!same([...all.keys()], ['README.md', 'index.json', ...[...collection.skills.keys()].flatMap(wanted)])) problems.push(`${allZip}: unexpected or missing entries`);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'btb-release-'));
  try {
    for (const name of collection.skills.keys()) {
      const zip = `${name}-${collection.version}.zip`;
      const entries = unzip(fs.readFileSync(path.join(dist, zip)));
      if (!same([...entries.keys()], wanted(name))) {
        problems.push(`${zip}: unexpected or missing entries`);
        continue;
      }
      for (const [rel, text] of entries) {
        fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true });
        fs.writeFileSync(path.join(tmp, rel), text);
      }
      if (entries.get(`${name}/LICENSE`) !== collection.license) problems.push(`${zip}: LICENSE differs from the repository`);
      problems.push(...validatePackage(path.join(tmp, name)).map((i) => `${zip}: ${i.code} ${i.file}: ${i.message}`));
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  return problems;
}
