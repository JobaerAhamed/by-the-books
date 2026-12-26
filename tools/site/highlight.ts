// Colours code while the site is built, so a page needs no script for it. Six classes, whatever the language:
// hk keyword, hs text, hn number or constant, hf the name of a function, a type, a program or a key, hc comment, hp marks.
// hx puts the ink back inside a coloured part. A language that is not here stays plain, and nothing is guessed.
// Taking the tags out of what these functions give returns the source exactly; tests/site.test.ts checks it.
import hljs from 'highlight.js/lib/core';
import go from 'highlight.js/lib/languages/go';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';
import type { LanguageFn } from 'highlight.js';
import { esc } from './escape.ts';

/** The grammar has standard SQL only. These are the words of the two engines that the references write about. */
const engines: LanguageFn = (h) => {
  const grammar = sql(h);
  const words = grammar.keywords as { keyword: string[]; type: string[] };
  // `cursor` is a column in the references.
  words.keyword = [...words.keyword.filter((w) => w !== 'cursor'), 'index', 'limit', 'duplicate', 'key'];
  words.type.push('datetime', 'tinyint');
  return grammar;
};
// xml is for the elements inside TypeScript and JavaScript.
for (const [name, grammar] of Object.entries({ go, javascript, json, sql: engines, typescript, xml, yaml })) hljs.registerLanguage(name, grammar);

const GRAMMAR: Record<string, string> = { go: 'go', ts: 'typescript', tsx: 'typescript', typescript: 'typescript', js: 'javascript', jsx: 'javascript', javascript: 'javascript', json: 'json', jsonc: 'json', sql: 'sql', yaml: 'yaml', yml: 'yaml' };

/** The grammar's scopes and our classes. A scope that is not here gets no colour of its own. */
const CLASSES: Record<string, string> = { keyword: 'hk', string: 'hs', regexp: 'hs', number: 'hn', literal: 'hn', title: 'hf', type: 'hf', built_in: 'hf', name: 'hf', comment: 'hc', meta: 'hp', bullet: 'hp', punctuation: 'hp', subst: 'hx' };
/** A key is what a reader looks for in these. In code it would colour half of every line. */
const KEYED = new Set(['yaml', 'json']);

const span = (cls: string, text: string) => (text ? `<span class="${cls}">${esc(text)}</span>` : '');

function byGrammar(code: string, grammar: string): string {
  const open: string[] = [];
  // The YAML grammar cuts `25%` into a number and a text.
  const html = hljs.highlight(code, { language: grammar }).value.replace(/(<span class="hljs-number">[^<]*)<\/span><span class="hljs-string">%<\/span>/g, '$1%</span>');
  return html.replace(/<span class="(?:hljs-)?([\w-]+)[^"]*">(?=(.?))|<\/span>/g, (_, scope?: string, next?: string) => {
    if (!scope) return open.pop()!;
    // JSON calls true both a literal and a keyword, and `{id}` as the value of an attribute is code, not text.
    const plain = (scope === 'keyword' && grammar === 'json') || (scope === 'string' && next === '{');
    const cls = plain ? undefined : scope === 'attr' && KEYED.has(grammar) ? 'hf' : CLASSES[scope];
    open.push(cls ? '</span>' : '');
    return cls ? `<span class="${cls}">` : '';
  });
}

const SHELL = /(?<comment>(?<!\S)#.*)|(?<text>'[^']*'|"(?:\\.|[^"\\])*")|(?<value>\$(?:\w+|\{[^}]*\}))|(?<mark>\\\n|\$\(|&&|\|\|?|[;()<>&]+|\n)|(?<flag>(?<!\S)--?[A-Za-z][\w-]*)|(?<word>(?:\\.|[^\s'"$;()<>&|\\])+)/g;

/** A shell script or command: the program, its flags, text and comments. The rest is what the reader types, in ink. */
export function shell(code: string): string {
  let first = true;
  let at = 0;
  let html = '';
  for (const m of code.matchAll(SHELL)) {
    const { comment, text, value, mark, flag, word } = m.groups!;
    html += esc(code.slice(at, m.index));
    at = m.index + m[0].length;
    if (mark) {
      html += /^\s/.test(mark) ? mark : span('hp', mark);
      // A new command starts after these, and not after a redirection or a continued line.
      first = !/^[<>\\]/.test(mark);
    } else if (word) {
      const setting = first && /^\w+=/.test(word);
      html += first && !setting ? span('hf', word) : esc(word);
      if (!setting) first = false;
    } else {
      html += comment ? span('hc', comment) : text ? span('hs', text) : value ? span('hn', value) : span('hk', flag!);
      if (!comment) first = false;
    }
  }
  return html + esc(code.slice(at));
}

/** What someone typed after a prompt, and what came back. The output stays plain. */
const session = (code: string) =>
  code
    .split('\n')
    .map((line) => (line.startsWith('$ ') ? `${span('hp', '$')} ${shell(line.slice(2))}` : esc(line)))
    .join('\n');

/** The HTML inside a code block. Plain text for a block with no language, for `text` and for any language not listed here. */
export function highlight(code: string, lang = ''): string {
  const name = lang.toLowerCase();
  if (name === 'sh' || name === 'bash') return shell(code);
  if (name === 'console') return session(code);
  return Object.hasOwn(GRAMMAR, name) ? byGrammar(code, GRAMMAR[name]!) : esc(code);
}

const INLINE = /(?<code>(?<tick>`+)(?!`)[\s\S]*?(?<!`)\k<tick>(?!`))|(?<link>\]\()(?<target>[^)\s]*)\)|(?<note><!--.*?-->)|(?<mark>\*\*|(?<!\w)[*_](?=\S)|(?<=\S)[*_](?!\w)|!?\[|\]|(?<!\\)\|)/g;

function inline(text: string): string {
  let at = 0;
  let html = '';
  for (const m of text.matchAll(INLINE)) {
    const { code, link, target, note, mark } = m.groups!;
    html += esc(text.slice(at, m.index));
    at = m.index + m[0].length;
    html += code ? span('hf', code) : link ? `${span('hp', link)}${span('hs', target!)}${span('hp', ')')}` : note ? span('hc', note) : span('hp', mark!);
  }
  return html + esc(text.slice(at));
}

/** A Markdown file as it is written, for the raw view. A fenced block takes the colours of its own language. */
export function markdownSource(source: string): string {
  const [front = ''] = /^---\n[\s\S]*?\n---\n/.exec(source) ?? [];
  const field = (line: string) => {
    const [, pad, key, rest] = /^(\s*)([\w-]+)(:.*)$/.exec(line) ?? [];
    return line === '---' ? span('hp', line) : key ? pad + span('hf', key) + esc(rest!) : esc(line);
  };
  const out = front.split('\n').slice(0, -1).map(field);
  const lines = source.slice(front.length).split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const [, pad, fence, lang] = /^(\s*)(`{3,}|~{3,})\s*([\w+-]*)/.exec(line) ?? [];
    if (fence) {
      const end = lines.findIndex((l, j) => j > i && l.trim().startsWith(fence) && !l.trim().slice(fence.length).trim());
      const last = end < 0 ? lines.length : end;
      out.push(pad + span('hp', line.slice(pad!.length)));
      if (last > i + 1) out.push(highlight(lines.slice(i + 1, last).join('\n'), lang));
      if (end >= 0) out.push(span('hp', lines[end]!));
      i = last;
    } else if (/^#{1,6} /.test(line)) out.push(span('hk', line));
    else if (/^\|?[\s|:-]*-[\s|:-]*$/.test(line)) out.push(span('hp', line));
    else {
      const [, lead = ''] = /^(\s*(?:[-*+]|\d+[.)]|>)\s+)/.exec(line) ?? [];
      out.push(span('hp', lead) + inline(line.slice(lead.length)));
    }
  }
  return out.join('\n');
}
