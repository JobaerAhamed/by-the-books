// Validates one installed package with no access to the sources. Nothing here
// calls a model or the network.
import path from 'node:path';
import { ID, read, str, walk } from './project.ts';
import type { Issue } from './project.ts';
import { localLinks, parseFrontmatter } from './text.ts';

/** The frontmatter keys the Agent Skills specification defines. */
const SPEC_KEYS = ['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools'];

/**
 * Validates one installed By the Books package with no access to the source
 * tree. This is what a user gets after copying a folder. It is stricter than
 * the Agent Skills format: a package holds Markdown only.
 */
export function validatePackage(dir: string): Issue[] {
  const issues: Issue[] = [];
  const name = path.basename(path.resolve(dir));
  const err = (code: string, file: string, message: string) => issues.push({ level: 'error', code, file, message });
  const files = walk(dir, '.', issues)
    .map((f) => f.replace(/^\.\//, ''))
    .filter((f) => path.posix.basename(f) !== '.DS_Store');
  if (!files.includes('SKILL.md')) {
    err('missing-entry', 'SKILL.md', 'SKILL.md is missing');
    return issues;
  }
  if (!files.includes('LICENSE')) err('missing-license', 'LICENSE', 'LICENSE is missing');
  for (const f of files) if (f !== 'SKILL.md' && f !== 'LICENSE' && !/^references\/[a-z0-9-]+\.md$/.test(f)) err('unexpected-file', f, 'only SKILL.md, LICENSE and references/*.md belong in an installed folder');
  let body = '';
  try {
    const parsed = parseFrontmatter(read(dir, 'SKILL.md'));
    body = parsed.body;
    for (const key of Object.keys(parsed.data)) if (!SPEC_KEYS.includes(key)) err('frontmatter', 'SKILL.md', `"${key}" is not a frontmatter key of the Agent Skills specification`);
    const n = str(parsed.data.name);
    const d = str(parsed.data.description);
    if (n !== name) err('skill-name', 'SKILL.md', `name "${n}" must match the folder "${name}"`);
    if (!ID.test(n) || n.length > 64) err('skill-name', 'SKILL.md', 'name must be lowercase letters, digits and single hyphens, at most 64 characters');
    if (!d || d.length > 1024) err('description', 'SKILL.md', 'description must be 1 to 1024 characters');
    if (!body.trim()) err('empty-entry', 'SKILL.md', 'the entry has no body');
  } catch (e) {
    err('frontmatter', 'SKILL.md', (e as Error).message);
  }
  const linked = new Set(localLinks(body));
  for (const target of linked) {
    const resolved = path.resolve(dir, target);
    if (!resolved.startsWith(path.resolve(dir) + path.sep)) err('path-escape', 'SKILL.md', `link ${target} leaves the package`);
    else if (!files.includes(target)) err('broken-link', 'SKILL.md', `link ${target} does not resolve inside the package`);
  }
  for (const f of files.filter((x) => x.startsWith('references/'))) {
    if (!linked.has(f)) err('unreachable-reference', f, 'SKILL.md never links to this file');
    if (localLinks(read(dir, f)).length) err('nested-reference', f, 'references must not link to other local files');
  }
  return issues;
}
