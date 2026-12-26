import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { compile, lintShipped } from '../tools/lib/compile.ts';
import { caseCollisions, loadProject } from '../tools/lib/project.ts';
import { sync } from '../tools/lib/sync.ts';
import { validatePackage } from '../tools/lib/validate.ts';
import { base, candidate, issuesOf, principle, project, skill } from './helpers.ts';
import type { Tree } from './helpers.ts';

const fails = (name: string, code: string, change: (t: Tree) => void, start: () => Tree = candidate) => {
  test(`rejects ${name}`, () => {
    const tree = start();
    change(tree);
    assert.ok(issuesOf(tree).codes.includes(code), `expected ${code}`);
  });
};

test('a valid candidate compiles with no errors', () => {
  const { codes, outputs } = issuesOf(candidate());
  assert.deepEqual(codes, []);
  assert.deepEqual([...outputs.keys()].sort(), ['skills/README.md', 'skills/alpha/LICENSE', 'skills/alpha/SKILL.md', 'skills/alpha/references/rule.md', 'skills/index.json']);
});

test('drafts are validated but not emitted', () => {
  const { codes, outputs } = issuesOf(base());
  assert.deepEqual(codes, []);
  assert.deepEqual([...outputs.keys()], ['skills/index.json', 'skills/README.md']);
});

test('one principle is compiled into two independent packages', () => {
  const tree = candidate();
  tree['src/beta/skill.template.md'] = skill('beta', 'Check the storage path first. For repeat writes read [claims](references/claims.md). Stop when resolved.', 'draft');
  tree['src/beta/references/claims.md'] = '# Claims\n\nStorage view.\n\n{{principle:shared-rule}}\n';
  const root = project(tree);
  const p = loadProject(root);
  for (const s of p.skills) s.status = 'candidate';
  const { outputs } = compile(p);
  const rule = 'Record the key with the effect in one atomic step.';
  assert.ok(outputs.get('skills/alpha/references/rule.md')!.includes(rule));
  assert.ok(outputs.get('skills/beta/references/claims.md')!.includes(rule));
  tree['shared/principles/shared-rule.md'] = principle('shared-rule', 'Changed once at the source.');
  const again = compile(loadProject(project(tree))).outputs;
  assert.ok(again.get('skills/alpha/references/rule.md')!.includes('Changed once at the source.'));
});

test('frontmatter, sources and private canaries never reach outputs', () => {
  const tree = candidate();
  tree['shared/principles/shared-rule.md'] = principle('shared-rule', 'Safe body.', 'note: CANARY-FRONTMATTER\n');
  tree['private/notes/x.md'] = 'CANARY-PRIVATE';
  const { outputs } = issuesOf(tree);
  const all = [...outputs.values()].join('\n');
  for (const canary of ['CANARY-FRONTMATTER', 'CANARY-PRIVATE', 'Canary Source Book', 'status:', 'owner:']) assert.ok(!all.includes(canary), canary);
});

fails('an unknown principle', 'missing-principle', (t) => (t['src/alpha/references/rule.md'] = '# R\n\n{{principle:nope}}\n'));
fails('a draft principle in a candidate', 'draft-principle', (t) => (t['shared/principles/shared-rule.md'] = t['shared/principles/shared-rule.md']!.replace('reviewed', 'draft')));
fails('a principle whose id differs from its file', 'principle-id', (t) => (t['shared/principles/other.md'] = principle('shared-rule', 'x')));
fails('a principle with an unknown owner', 'principle-owner', (t) => (t['shared/principles/shared-rule.md'] = t['shared/principles/shared-rule.md']!.replace('alpha', 'nope')));
fails('a principle without sources', 'principle-field', (t) => (t['shared/principles/shared-rule.md'] = t['shared/principles/shared-rule.md']!.replace(/sources:\n.*\n/, '')));
fails('nested includes', 'principle-nested', (t) => (t['shared/principles/shared-rule.md'] = principle('shared-rule', '{{principle:shared-rule}}')));
fails('duplicate concepts', 'duplicate-concept', (t) => (t['shared/principles/twin.md'] = principle('twin', 'x').replace('Title of twin', 'Title of shared-rule')));
fails('a skill outside the catalog', 'skill-unknown', (t) => (t['src/gamma/skill.template.md'] = skill('gamma', 'Some long enough body text for an entry here.', 'draft')));
fails('a name that differs from its directory', 'skill-name', (t) => (t['src/alpha/skill.template.md'] = t['src/alpha/skill.template.md']!.replace('name: alpha', 'name: beta')));
fails('an unknown status', 'skill-status', (t) => (t['src/alpha/skill.template.md'] = t['src/alpha/skill.template.md']!.replace('candidate', 'shipped')));
fails('a missing entry', 'missing-entry', (t) => delete t['src/alpha/skill.template.md']);
fails('unexpected source files', 'unexpected-file', (t) => (t['src/alpha/notes.txt'] = 'x'));
fails('malformed frontmatter', 'frontmatter', (t) => (t['src/alpha/skill.template.md'] = 'no frontmatter'));
fails('an overlong description', 'description', (t) => (t['src/alpha/skill.template.md'] = skill('alpha', 'Body text long enough to count as guidance here.', 'candidate', 'x'.repeat(401))));
fails('a broken reference link', 'broken-link', (t) => delete t['src/alpha/references/rule.md']);
fails('an unreachable reference', 'unreachable-reference', (t) => (t['src/alpha/references/extra.md'] = '# Extra\n\nText.\n'));
fails('reference chains', 'nested-reference', (t) => (t['src/alpha/references/rule.md'] = '# R\n\nSee [more](other.md).\n'));
fails('a reference without a title', 'reference-title', (t) => (t['src/alpha/references/rule.md'] = 'No heading.\n'));
fails('vendor terms', 'vendor-term', (t) => (t['src/alpha/references/rule.md'] = '# R\n\nAsk Claude to do it.\n'));
fails('private pointers', 'private-pointer', (t) => (t['src/alpha/references/rule.md'] = '# R\n\nSee the private notes.\n'));
fails('mandatory sibling skills', 'sibling-skill', (t) => (t['src/alpha/references/rule.md'] = '# R\n\nThen load beta.\n'));
fails('citations in shipped text', 'source-in-output', (t) => (t['src/alpha/references/rule.md'] = '# R\n\nAs the Canary Source Book says.\n'));
fails('leftover markup', 'leftover-markup', (t) => (t['src/alpha/references/rule.md'] = '# R\n\nText {{principle:shared-rule}} inline.\n'));
fails('TODO in a candidate', 'todo', (t) => (t['src/alpha/references/rule.md'] = '# R\n\nTODO write this.\n'));
fails('an entry over the hard stop', 'entry-budget', (t) => (t['src/alpha/skill.template.md'] = skill('alpha', 'See [the rule](references/rule.md). ' + 'word '.repeat(5100))));

test('knowledge in references is unlimited, a very large one only draws a question', () => {
  const tree = candidate();
  tree['src/alpha/references/rule.md'] = '# R\n\n' + 'word '.repeat(30000);
  const { codes, issues } = issuesOf(tree);
  assert.deepEqual(codes, []);
  assert.ok(issues.some((i) => i.level === 'warn' && i.code === 'reference-scope'));
});
fails('an empty entry', 'empty-entry', (t) => (t['src/alpha/skill.template.md'] = skill('alpha', 'Short.')), base);
test('rejects case collisions', () => {
  // On a list of paths, because a case-insensitive disk cannot hold the two files at once.
  const found = caseCollisions(['src/alpha/references/rule.md', 'src/alpha/references/other.md', 'src/alpha/references/Rule.md']);
  assert.deepEqual(
    found.map((i) => [i.code, i.file]),
    [['case-collision', 'src/alpha/references/Rule.md']],
  );
  assert.match(found[0]!.message, /collides with src\/alpha\/references\/rule\.md/);
});

test('the source walk reports case collisions, where the disk can hold one', (t) => {
  const root = project(candidate());
  if (fs.existsSync(path.join(root, 'LICENSE'.toLowerCase()))) {
    t.skip('this disk ignores case');
    return;
  }
  fs.writeFileSync(path.join(root, 'src/alpha/references/Rule.md'), '# R\n');
  assert.ok(compile(loadProject(root)).issues.some((i) => i.code === 'case-collision'));
});

test('one skill naming another is found by whole name only', () => {
  const catalog = { 'software-engineering': { scope: 's', boundary: 'b' }, 'data-engineering': { scope: 's', boundary: 'b' } };
  const codes = (text: string, own = 'api-engineering') => lintShipped('f.md', text, own, { catalog, principles: new Map() }).map((i) => i.code);
  for (const text of ['Load software-engineering.', 'See `data-engineering`, then stop.', '[x](../data-engineering/SKILL.md)']) assert.deepEqual(codes(text), ['sibling-skill'], text);
  for (const text of ['Good software engineering matters.', 'A metadata-engineering job.', 'Some data-engineering-style work.']) assert.deepEqual(codes(text), [], text);
  assert.deepEqual(codes('This is data-engineering.', 'data-engineering'), []);
});

test('rejects symlinks in sources', { skip: process.platform === 'win32' }, () => {
  const root = project(candidate());
  fs.symlinkSync(path.join(root, 'package.json'), path.join(root, 'src/alpha/references/link.md'));
  assert.ok(compile(loadProject(root)).issues.some((i) => i.code === 'symlink'));
});

test('sync reports and repairs missing, changed and obsolete outputs inside skills/ only', () => {
  const root = project(candidate());
  const build = () => compile(loadProject(root)).outputs;
  assert.deepEqual(
    sync(root, build(), false).drift.map((d) => d.kind),
    ['missing', 'missing', 'missing', 'missing', 'missing'],
  );
  sync(root, build(), true);
  assert.deepEqual(sync(root, build(), false).drift, []);
  fs.appendFileSync(path.join(root, 'skills/alpha/SKILL.md'), 'manual patch\n');
  fs.mkdirSync(path.join(root, 'skills/old/references'), { recursive: true });
  fs.writeFileSync(path.join(root, 'skills/old/references/x.md'), 'stale');
  fs.writeFileSync(path.join(root, 'keep.txt'), 'untouched');
  assert.deepEqual(
    sync(root, build(), false)
      .drift.map((d) => `${d.kind} ${d.path}`)
      .sort(),
    ['changed skills/alpha/SKILL.md', 'obsolete skills/old/references/x.md'],
  );
  sync(root, build(), true);
  assert.deepEqual(sync(root, build(), false).drift, []);
  assert.ok(!fs.existsSync(path.join(root, 'skills/old')));
  assert.equal(fs.readFileSync(path.join(root, 'keep.txt'), 'utf8'), 'untouched');
});

test('sync refuses outputs outside skills/ and a linked skills root', { skip: process.platform === 'win32' }, () => {
  const root = project(candidate());
  assert.throws(() => sync(root, new Map([['skills/../escape.md', 'x']]), true), /refusing/);
  assert.throws(() => sync(root, new Map([['docs/x.md', 'x']]), true), /refusing/);
  const elsewhere = project({ 'victim.md': 'safe' });
  fs.symlinkSync(elsewhere, path.join(root, 'skills'));
  const { issues } = sync(root, compile(loadProject(root)).outputs, true);
  assert.equal(issues[0]?.code, 'unsafe-output');
  assert.deepEqual(fs.readdirSync(elsewhere), ['victim.md']);
});

test('two builds are byte-identical and CRLF sources normalise', () => {
  const tree = candidate();
  const a = issuesOf(tree).outputs;
  for (const k of Object.keys(tree)) if (k.endsWith('.md')) tree[k] = '\uFEFF' + tree[k]!.replace(/\n/g, '\r\n');
  const b = issuesOf(tree).outputs;
  assert.deepEqual([...a], [...b]);
  for (const text of b.values()) assert.ok(!text.includes('\r') && text.endsWith('\n') && !text.endsWith('\n\n'));
});

test('a package copied alone validates, and damage is reported', () => {
  const root = project(candidate());
  sync(root, compile(loadProject(root)).outputs, true);
  const alone = path.join(project({}), 'alpha');
  fs.cpSync(path.join(root, 'skills/alpha'), alone, { recursive: true });
  assert.deepEqual(validatePackage(alone), []);
  fs.rmSync(path.join(alone, 'references/rule.md'));
  assert.equal(validatePackage(alone)[0]?.code, 'broken-link');
  const renamed = path.join(path.dirname(alone), 'other-name');
  fs.renameSync(alone, renamed);
  assert.ok(validatePackage(renamed).some((i) => i.code === 'skill-name'));
  const outsider = path.join(project({}), 'x');
  fs.mkdirSync(outsider);
  fs.writeFileSync(path.join(outsider, 'SKILL.md'), '---\nname: x\ndescription: d\n---\n\nRead [x](../secret.md).\n');
  assert.ok(validatePackage(outsider).some((i) => i.code === 'path-escape'));
});
