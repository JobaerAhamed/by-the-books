// The guide on the page of a skill. It is written by hand in `shared/site/skills/<id>.md`, with eight
// sections in a fixed order and three link forms. Four of its blocks are laid out here: the defaults, the
// example requests, the questions and the chain of skills. Everything else is plain Markdown. A skill
// without that file gets the same sections from its own files, see derive.ts.
import { copyButton, icon } from './icons.ts';
import { esc, plain, renderMarkdown, slug } from './markdown.ts';
import type { Resolve } from './markdown.ts';

export const SECTIONS = ['What it does', 'When to reach for it', 'How it works', 'What it will tell you', 'Get the most from it', 'Common questions', "It's working if", 'Where it fits'];

export type Section = { id: string; title: string; html: string; /** Its words, for search. */ text: string; /** The questions and answers in it, as text. */ faq?: Faq[] };
export type Faq = { question: string; answer: string };

/** A page the guide may link to, with the ids of its headings. */
export type Target = { href: string; ids: string[] };
/** What each kind of link may name. */
export type Targets = {
  skill: Map<string, { label: string; phrase: string; href: string }>;
  ref: Map<string, Target>;
  doc: Map<string, Target>;
};

/** The blocks both kinds of guide share. */
export const defaultsList = (items: string[]) => `<ul class="defaults">\n${items.map((i) => `<li>${i}</li>`).join('\n')}\n</ul>\n`;
export const requests = (lines: string[]) => `<ul class="asks">\n${lines.map((l) => `<li><code>${esc(l)}</code>${copyButton('Copy request')}</li>`).join('\n')}\n</ul>\n`;
export const questionList = (rows: { id: string; question: string; answer: string }[]) => `<div class="qa">\n${rows.map((r) => `<div><h3 id="${esc(r.id)}">${esc(r.question)}</h3><div>${r.answer}</div></div>`).join('\n')}\n</div>\n`;
export const markOwn = (html: string) => html.replaceAll('<td>This skill</td>', '<td class="own">This skill</td>');

const FENCE = /^```text\n([\s\S]*?)\n```$/m;

/** `file` names the source in an error, and `id` is the skill it is about. */
export function renderGuide(source: string, file: string, id: string, targets: Targets): Section[] {
  const fail = (why: string): never => {
    throw new Error(`${file}: ${why}`);
  };
  const [before, ...parts] = source.split(/^## /m);
  const titles = parts.map((p) => p.split('\n', 1)[0]!);
  if (before!.trim() || titles.join('\n') !== SECTIONS.join('\n')) fail(`needs exactly these sections, in this order: ${SECTIONS.join(', ')}`);

  // Every bad link is collected, so one run of the build names them all.
  const bad = new Set<string>();
  const resolve: Resolve = (target, use) => {
    if (use === 'image') {
      bad.add(`the image "${target}" has no place here: a guide has words only. Take it out`);
      return '';
    }
    const [, kind, name, hash] = /^(skill|ref|doc):([\w-]+)(?:#([\w-]+))?$/.exec(target) ?? [];
    if (!kind || (kind === 'skill' && hash)) {
      bad.add(`"${target}" is not a link such as skill:<id>, ref:<name> or doc:<page>. Write it as one of those`);
      return '';
    }
    const found = targets[kind as keyof Targets].get(name!);
    if (!found) {
      const what = { skill: 'no skill', ref: `no reference of ${id}`, doc: 'no page in docs/guide/' }[kind];
      bad.add(`the link "${target}" names ${what}. Remove it, or name one of: ${[...targets[kind as keyof Targets].keys()].join(', ')}`);
    } else if (hash && !(found as Target).ids.includes(hash)) {
      bad.add(`the link "${target}" names no section of ${name}. Remove "#${hash}", or name one of: ${(found as Target).ids.join(', ')}`);
    }
    return found ? found.href + (hash ? `#${hash}` : '') : '';
  };
  const md = (text: string) => {
    const { intro, html } = renderMarkdown(text, resolve);
    return intro + html;
  };
  /** The section with its one `text` block drawn by `draw`. */
  const withBlock = (body: string, draw: (lines: string[]) => string) => {
    const [block, inside] = FENCE.exec(body) ?? fail('a section with a text block has none');
    const [above, below] = body.split(block!) as [string, string];
    return md(above) + draw(inside!.split('\n')) + md(below);
  };

  const defaults = (body: string) => {
    const items = body.split('\n').map((line) => /^- (\*\*.+?\*\*) - (.+)$/.exec(line) ?? fail(`"${line}" is not "- **default** - what reverses it"`));
    return defaultsList(items.map(([, rule, reversal]) => md(rule!) + md(reversal!.replace(/^[a-z]/, (c) => c.toUpperCase()))));
  };
  const asked = (body: string): Faq[] => {
    const [first, ...found] = body.split(/^\*\*(.+\?)\*\*\n\n/m);
    if (first || !found.length) fail('each question is a bold line, then a blank line, then its answer');
    return found.flatMap((q, i) => (i % 2 ? [] : [{ question: plain(q), answer: found[i + 1]! }]));
  };
  const questions = (body: string) => questionList(asked(body).map((q) => ({ id: slug(q.question), question: q.question, answer: md(q.answer) })));
  /** One line such as `a → b → c`: skills in the order their work comes, with this one among them. */
  const chain = (lines: string[]) => {
    const names = lines.join('\n').split(' → ');
    if (!names.includes(id)) fail(`the chain "${names.join(' → ')}" leaves out ${id}`);
    const steps = names.flatMap((name) => {
      const step = targets.skill.get(name);
      if (!step) bad.add(`the chain names "${name}", which is no skill. Remove it, or name one of: ${[...targets.skill.keys()].join(', ')}`);
      return step ? [{ name, ...step }] : [];
    });
    const row = (s: (typeof steps)[number]) => `<b>${esc(s.label)}</b><span>${esc(s.phrase)}</span>`;
    return `<ol class="chain">\n${steps.map((s) => (s.name === id ? `<li aria-current="true"><div>${row(s)}</div></li>` : `<li><a href="${esc(s.href)}">${row(s)}${icon('arrow', 'go')}</a></li>`)).join('\n')}\n</ol>\n`;
  };

  const draw: Record<string, (body: string) => string> = {
    'When to reach for it': (body) => markOwn(md(body)),
    'How it works': (body) => md(body).replace('<ol>', '<ol class="steps">'),
    'What it will tell you': defaults,
    'Get the most from it': (body) => withBlock(body, requests),
    'Common questions': questions,
    "It's working if": (body) => md(body).replace('<ul>', '<ul class="checks">'),
    'Where it fits': (body) => withBlock(body, chain),
  };
  const sections = parts.map((part, i) => {
    const title = SECTIONS[i]!;
    const body = part.slice(title.length).trim();
    return { id: slug(title), title, html: (draw[title] ?? md)(body), text: wordsOf(body), ...(title === 'Common questions' && { faq: asked(body).map((q) => ({ ...q, answer: wordsOf(q.answer) })) }) };
  });
  if (bad.size) throw new Error([...bad].map((why) => `${file}: ${why}`).join('\n'));
  return sections;
}

/** The words of a piece of Markdown, for search. */
export const wordsOf = (body: string) => plain(body.replace(/```\w*|\| --- .*|\|/g, ' '));
