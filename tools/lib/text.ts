// Text primitives shared by every factory command: strict reading,
// normalisation, a deliberately small frontmatter subset and the pinned
// token estimate.
import fs from 'node:fs';
import path from 'node:path';
import { encode } from 'gpt-tokenizer/encoding/o200k_base';

export const TOKENIZER = 'o200k_base via gpt-tokenizer (estimate, not host usage)';

/** Counts tokens of literal text. Strings that look like special tokens are counted as text. */
export const countTokens = (text: string): number => encode(text, { disallowedSpecial: new Set() }).length;

/** Reads a file as strict UTF-8. Invalid bytes and NUL fail loudly instead of shipping as U+FFFD. */
export function readText(file: string): string {
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(file));
  } catch (e) {
    throw new Error((e as NodeJS.ErrnoException).code ? (e as Error).message : 'not valid UTF-8 text', { cause: e });
  }
  if (text.includes('\0')) throw new Error('contains a NUL byte');
  return text;
}

/** LF endings, no BOM, no trailing spaces, exactly one final newline. */
export function normalize(text: string): string {
  const lines = text
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd());
  return (
    lines
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim() + '\n'
  );
}

export type FrontValue = string | string[] | Record<string, string>;
export type Parsed = { data: Record<string, FrontValue>; body: string };

const scalar = (raw: string, where: string): string => {
  const v = raw.trim();
  if (v.startsWith('"')) {
    try {
      const parsed: unknown = JSON.parse(v);
      if (typeof parsed === 'string') return parsed;
    } catch {
      /* fall through */
    }
    throw new Error(`${where}: malformed quoted value`);
  }
  if (/^['|>&*!%@`[{#]/.test(v)) throw new Error(`${where}: unsupported YAML syntax, use a plain or double-quoted value`);
  if (/: | #|:$/.test(v)) throw new Error(`${where}: a value containing ": " or " #" must be double-quoted`);
  return v;
};

/**
 * Parses the small YAML subset the factory allows: `key: value`, a list of
 * `- item` lines, or one level of `sub: value` pairs. Anything else is an
 * error, so a file never means one thing here and another in a host.
 */
export function parseFrontmatter(text: string): Parsed {
  const src = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  if (!src.startsWith('---\n')) throw new Error('missing frontmatter: the file must start with ---');
  const close = /\n---[ \t]*(\n|$)/.exec(src.slice(3));
  if (!close) throw new Error('unterminated frontmatter: add a closing --- line');
  const end = 3 + close.index;
  const data: Record<string, FrontValue> = Object.create(null) as Record<string, FrontValue>;
  let key = '';
  for (const [i, line] of src.slice(4, end).split('\n').entries()) {
    const where = `frontmatter line ${i + 2}`;
    if (!line.trim()) continue;
    if (/^\s*\t/.test(line)) throw new Error(`${where}: indent with spaces, not tabs`);
    const top = /^([A-Za-z][\w-]*):(?: +(.*))?$/.exec(line);
    if (top) {
      key = top[1]!;
      if (key in data) throw new Error(`${where}: duplicate key ${key}`);
      const rest = (top[2] ?? '').trim();
      data[key] = rest ? scalar(rest, where) : '';
      continue;
    }
    const item = /^ *- +(.+)$/.exec(line);
    const pair = /^ +([A-Za-z][\w-]*): +(.+)$/.exec(line);
    const current = data[key];
    if (!key || (!item && !pair)) throw new Error(`${where}: cannot parse "${line.trim()}"`);
    if (item) {
      if (current === '') data[key] = [scalar(item[1]!, where)];
      else if (Array.isArray(current)) current.push(scalar(item[1]!, where));
      else throw new Error(`${where}: ${key} mixes value kinds`);
    } else if (pair) {
      if (current === '') data[key] = { [pair[1]!]: scalar(pair[2]!, where) };
      else if (typeof current === 'object' && !Array.isArray(current)) current[pair[1]!] = scalar(pair[2]!, where);
      else throw new Error(`${where}: ${key} mixes value kinds`);
    }
  }
  return { data: { ...data }, body: src.slice(end + close[0].length) };
}

const YAML_WORD = /^(true|false|yes|no|on|off|null|y|n)$/i;

/** Emits a scalar every YAML parser reads as the same string: plain when provably safe, else double-quoted. */
export const yamlScalar = (value: string): string => (/^[A-Za-z][A-Za-z0-9 ,.;()'/?!-]*$/.test(value) && value === value.trim() && !YAML_WORD.test(value) ? value : JSON.stringify(value).replace(/[\u007f-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`));

/**
 * Relative Markdown link targets as written, anchors included: inline links with
 * optional titles or angle brackets, reference definitions and images. URLs and
 * code are ignored.
 */
export function linkTargets(markdown: string): string[] {
  const prose = markdown.replace(/^(```|~~~)[\s\S]*?^\1.*$/gm, '').replace(/`[^`\n]*`/g, '');
  const inline = [...prose.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+["'(][^)]*)?\s*\)/g)].map((m) => m[1]!);
  const defs = [...prose.matchAll(/^ {0,3}\[[^\]]+\]:\s*<?(\S+?)>?(?:\s|$)/gm)].map((m) => m[1]!);
  return [...inline, ...defs].filter((t) => !/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(t));
}

/** The file a relative target names, without its anchor. */
export const targetFile = (target: string): string => path.posix.normalize(target.split('#')[0]!.replace(/\\/g, '/'));

/** The files those targets name, normalized. Links within the same file are left out. */
export function localLinks(markdown: string): string[] {
  return linkTargets(markdown)
    .filter((t) => !t.startsWith('#'))
    .map(targetFile)
    .filter((t) => t !== '.');
}
