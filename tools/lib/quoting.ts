// The pages that quote the collection. It imports no package, because the release gate reads it before anything is installed.
import fs from 'node:fs';
import path from 'node:path';

/** The pages that quote the collection. */
export const QUOTING = ['README.md', 'docs/guide/how-skills-load.md'];

/** Whether the tree has the pages. One made for a test may have none. */
export const quotes = (root: string) => QUOTING.every((f) => fs.existsSync(path.join(root, ...f.split('/'))));
