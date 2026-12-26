// The project does not present its skills by where the ideas came from.
// This finds the plain cases. It compares no text, so closeness to a work it cannot name rests on review.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { test } from 'node:test';
import { parseFrontmatter } from '../tools/lib/text.ts';

type Rule = [name: string, pattern: RegExp, fixture: string];

/** Never right in anything that is public: every text that git tracks under the roots in `isPublic`. Each has an example that must be found. */
const EVERYWHERE: Rule[] = [
  ['content drawn from a source', /\b(?:distill?ed|condensed|summari[sz]ed|adapted|taken|drawn|learned) from (?:\S+ ){0,4}(?:books?|authors?|literature|classics|publications)\b/i, 'Distilled from engineering books.'],
  ['the essence of works', /\bessence of (?:\S+ ){0,3}(?:books?|authors?|literature|classics)\b/i, 'The essence of the best books.'],
  ['ideas credited to books', /\b(?:well-known|famous|classic|best|great|seminal|influential) (?:\S+ )?(?:books|textbooks|authors)\b/i, "Ideas from engineering's well-known books."],
  ['a rewriting of someone else', /\brewritten in (?:our|my|its) own words\b/i, 'Rewritten in our own words.'],
  ['a count of books, chapters or lessons', /\b(?:\d[\d,]*|dozens of|hundreds of|thousands of) (?:\S+ )?(?:books|textbooks|chapters|lessons)\b/i, 'Read 12 books in one file.'],
  ['an edition', /\b(?:\d+(?:st|nd|rd|th)|first|second|third|revised) ed(?:\.|ition\b)/i, 'Some Title 2nd ed.'],
  ['a chapter or page as a source', /\b(?:ch|chap|pp)\. ?\d|\b(?:chapters?|lessons?) \d|\btopics? \d+(?:,| and) \d/i, 'Some Title, ch. 5'],
];

/** The words of the site and the README. A skill may use them for accounts and bookings. */
const COPY: Rule[] = [['a book, a shelf or a lesson', /\b(?:books?|bookshel(?:f|ves)|shel(?:f|ves)|textbooks?|lessons?|chapters?)\b/i, 'A shelf of books.']];

/** The project's own name, and the rule in docs/brand/voice.md on how to write it. */
const NAME = /\bby[- ]the[- ]books?\b|the plural “Books”/gi;

const tracked = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter((f) => f && fs.existsSync(f));
const isPublic = (file: string) => /^(?:src|skills|shared|docs|tools|evals|\.github|\.claude-plugin)\/.*\.(?:md|json|ts|js|svg|yml)$/.test(file) || /^(?:[A-Z_]+\.md|package\.json)$/.test(file);
/** `tools/site/` is where the words in the templates are. */
const isCopy = (file: string) => /^(?:shared\/site\/|shared\/catalog\.json|tools\/site\/.*\.(?:ts|js)|docs\/(?:guide|brand)\/|README\.md|package\.json|\.claude-plugin\/)/.test(file);

/** The phrases a text may not have, with the line of each. The project's own name does not count. */
function found(text: string, rules: Rule[]): string[] {
  return text.split('\n').flatMap((line, i) => {
    const said = line.replace(NAME, '');
    return rules.flatMap(([name, pattern]) => (pattern.test(said) ? [`${i + 1}: ${name}: ${pattern.exec(said)![0]}`] : []));
  });
}

test('each rule finds its example, and leaves ordinary sentences alone', () => {
  for (const [name, pattern, fixture] of [...EVERYWHERE, ...COPY]) assert.match(fixture, pattern, name);
  for (const fine of [
    'A smaller model distilled from the hosted one runs on the device.',
    'Two more book at once.',
    'Once it is in the books, add a linked correcting entry.',
    'The first edit goes in a branch.',
    "Systems mirror who talks to whom (Conway's law).",
    'The 2025 report, with about 5,000 people, linked adoption to higher throughput.',
  ])
    assert.deepEqual(found(fine, EVERYWHERE), [], fine);
  assert.deepEqual(found('By the Books is a set of skills. npx skills add JobaerAhamed/by-the-books', COPY), []);
});

test('nothing public presents the skills by where their ideas came from', () => {
  const files = tracked.filter(isPublic);
  for (const root of ['src/', 'skills/', 'shared/principles/', 'shared/site/', 'docs/guide/', 'tools/site/'])
    assert.ok(
      files.some((f) => f.startsWith(root)),
      root,
    );
  assert.deepEqual(
    files.flatMap((f) => found(fs.readFileSync(f, 'utf8'), EVERYWHERE).map((p) => `${f}:${p}`)),
    [],
    'Say what the skill does',
  );
});

/** What a principle may say in `sources`. A title on its own looks like any other words, so only these forms pass. */
const SOURCE = /^(?:general engineering practice\b|original judgment on |(?:RFC|ISO|IEC|IEEE|NIST|WCAG|OWASP|ECMA)\b)/;

test('the sources of a principle name a standard or no work at all', () => {
  assert.doesNotMatch('Some Title, topic 5 (secondary summary, unverified)', SOURCE);
  const files = fs.readdirSync('shared/principles').map((f) => `shared/principles/${f}`);
  const wrong = files.flatMap((f) => {
    const sources = parseFrontmatter(fs.readFileSync(f, 'utf8')).data.sources;
    assert.ok(Array.isArray(sources) && sources.length > 0, f);
    return sources.filter((s) => !SOURCE.test(s)).map((s) => `${f}: ${s}`);
  });
  assert.deepEqual(wrong, []);
});

test('the words of the site and the README do not trade on books', () => {
  const files = tracked.filter(isCopy);
  assert.ok(files.includes('README.md') && files.includes('shared/site/home.json'));
  assert.deepEqual(
    files.flatMap((f) => found(fs.readFileSync(f, 'utf8'), COPY).map((p) => `${f}:${p}`)),
    [],
  );
});
