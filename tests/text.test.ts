import assert from 'node:assert/strict';
import { test } from 'node:test';
import { localLinks, normalize, parseFrontmatter, yamlScalar } from '../tools/lib/text.ts';
import { archives, unzip, zip } from '../tools/lib/zip.ts';

test('frontmatter parses scalars, lists and one-level maps', () => {
  const { data, body } = parseFrontmatter('---\nname: a\ndescription: "x: y"\nsources:\n  - one\n  - two\nmetadata:\n  version: "1.0"\n---\nBody\n');
  assert.deepEqual(data, { name: 'a', description: 'x: y', sources: ['one', 'two'], metadata: { version: '1.0' } });
  assert.equal(body, 'Body\n');
});

test('frontmatter rejects what it cannot represent', () => {
  for (const bad of ['no start', '---\nname: a\n', '---\nname: a\nname: b\n---\n', '---\nname: |\n  x\n---\n', '---\n  - orphan\n---\n', '---\nname: "broken\n---\n']) assert.throws(() => parseFrontmatter(bad), Error, bad);
});

test('emitted scalars survive a round trip', () => {
  for (const value of ['Plain words. More words.', 'Has: colon', 'Has #hash', '"quoted"', "it's", ' padded ', '-dash']) {
    assert.equal(parseFrontmatter(`---\nd: ${yamlScalar(value)}\n---\n`).data.d, value);
  }
});

test('normalize yields LF text with one final newline', () => {
  assert.equal(normalize('\uFEFFa  \r\nb\r\n\r\n\r\n\r\nc'), 'a\nb\n\nc\n');
});

test('localLinks ignores URLs, anchors and code', () => {
  assert.deepEqual(localLinks('[a](references/a.md) [b](https://x.y) [c](#h) `[d](d.md)`\n```\n[e](e.md)\n```\n[f](f.md#part)'), ['references/a.md', 'f.md']);
});

test('archives are deterministic, checksummed and reject unsafe entries', () => {
  const files = new Map([
    ['skills/a/LICENSE', 'L\n'],
    ['skills/a/SKILL.md', 'héllo\n'],
    ['skills/a/references/r.md', 'r\n'],
    ['skills/index.json', '{}\n'],
  ]);
  const a = archives(files, '1.0.0');
  const b = archives(new Map([...files].reverse()), '1.0.0');
  assert.deepEqual([...a.keys()], ['a-1.0.0.zip', 'by-the-books-1.0.0.zip', 'SHA256SUMS']);
  for (const [name, bytes] of a) assert.ok(b.get(name)!.equals(bytes), name);
  assert.deepEqual(
    [...unzip(a.get('a-1.0.0.zip')!)],
    [
      ['a/LICENSE', 'L\n'],
      ['a/SKILL.md', 'héllo\n'],
      ['a/references/r.md', 'r\n'],
    ],
  );
  for (const bad of ['../x', '/abs', 'a//b', 'a\\b']) assert.throws(() => zip(new Map([[bad, 'x']])), /unsafe/);
});
