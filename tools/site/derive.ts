// The guide of a skill that has none written by hand. Every sentence in it is the skill's own, from its
// entry, its references or its line in the catalog, set in the same sections as a written guide. A section
// the sources cannot fill is left out.
import { Marked } from 'marked';
import type { Token, Tokens } from 'marked';
import { defaultsList, markOwn, questionList, requests, wordsOf } from './guide.ts';
import type { Section } from './guide.ts';
import { definitions, plain, renderMarkdown, slug } from './markdown.ts';
import type { Resolve } from './markdown.ts';

type Neighbour = { name: string; label: string; phrase: string };
type Sources = {
  /** `SKILL.md` without its front matter. */
  entry: string;
  tokens: number;
  refs: { slug: string; title: string; tokens: number; source: string }[];
  scope: string;
  boundary: string;
  use?: string;
  question?: string;
  /** Every other skill, and the ones in the same group. */
  others: Neighbour[];
  group: { title: string; beside: Neighbour[] };
};

const isParagraph = (t?: Token): t is Tokens.Paragraph => t?.type === 'paragraph';
const items = (tokens: Token[]) => tokens.flatMap((t) => (t.type === 'list' ? (t as Tokens.List).items.map((i) => i.text) : []));
/** An estimate, to two figures. */
const about = (n: number) => `about ${Number(n.toPrecision(2)).toLocaleString('en-US')} tokens`;

export function deriveGuide(s: Sources, resolve: Resolve): Section[] {
  // The entry by its sections. What stands before the first one, less the title, is the opening.
  const parts: { title: string; body: Token[] }[] = [{ title: '', body: [] }];
  const tokens = new Marked().lexer(s.entry);
  for (const t of tokens) {
    if (t.type === 'heading' && (t as Tokens.Heading).depth === 2) parts.push({ title: plain((t as Tokens.Heading).text), body: [] });
    else if (t.type !== 'space' && !(t.type === 'heading' && (t as Tokens.Heading).depth === 1)) parts.at(-1)!.body.push(t);
  }
  const [opening, ...rest] = parts as [(typeof parts)[number], ...typeof parts];
  const paragraphs = (part?: { body: Token[] }) => (part?.body ?? []).filter(isParagraph).map((t) => t.text);

  const defined = definitions(tokens);
  const md = (text: string, links = defined) => {
    const { intro, html } = renderMarkdown(text + links, resolve, { fragment: true });
    return intro + html;
  };
  const quote = (texts: string[]) => texts.join('\n\n').replace(/^/gm, '> ');
  const link = (n: Neighbour) => `[${n.label}](/skills/${n.name}/SKILL.md)`;
  const sections: Section[] = [];
  const add = (title: string, body: string, html = md(body)) => sections.push({ id: slug(title), title, html, text: wordsOf(body) });

  const said = paragraphs(opening);
  add('What it does', `**Scope:** ${s.scope.replace(/\.$/, '')}.${said.length ? `\n\nIts entry opens with:\n\n${quote(said)}` : ''}`);

  const rules = rest.find((p) => p.body.some((t) => t.type === 'list' && (t as Tokens.List).ordered && (t as Tokens.List).items.every((i) => i.text.startsWith('**'))));
  // An entry has a line for each situation, "**What the user is facing:** what to do". The first of each section comes first.
  // One word, such as "Tests", names a subject and no situation.
  const situations = rest.filter((p) => p !== rules).map((p) => items(p.body).flatMap((i) => /^\*\*(\S+ .+?):\*\*/.exec(i)?.[1] ?? []));
  const rows = [0, 1, 2, 3, 4].flatMap((n) => situations.flatMap((l) => l[n] ?? [])).slice(0, 5);
  // "goes to API engineering": a skill the boundary names by its label becomes a link.
  const named = new Map(s.others.map((n) => [n.label.toLowerCase(), n]));
  const labels = [...named.keys()].map((l) => l.replace(/[^\w ]/g, '\\$&')).join('|');
  const boundary = labels ? s.boundary.replace(new RegExp(`\\b(?:${labels})(?!\\w)`, 'gi'), (words) => link({ ...named.get(words.toLowerCase())!, label: words })) : s.boundary;
  const when = [s.use, rows.length && `| What you have | Reach for |\n| --- | --- |\n${rows.map((r) => `| ${r.replaceAll('|', '\\|')} | This skill |`).join('\n')}`, `${boundary.replace(/\.$/, '')}.`].filter(Boolean).join('\n\n');
  add('When to reach for it', when, markOwn(md(when)));

  const largest = Math.max(0, ...s.refs.map((r) => r.tokens));
  const steps = [`Your agent reads the entry, \`SKILL.md\`, ${about(s.tokens)}.`, ...(s.refs.length ? [`It opens the reference that fits the case. ${s.refs.length === 1 ? `There is 1, ${about(largest)}` : `There are ${s.refs.length}, up to ${about(largest)} each`}.`] : [])];
  const how = `${steps.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\nMore on this is in [how skills load](/docs/guide/how-skills-load.md).`;
  add('How it works', how, md(how).replace('<ol>', '<ol class="steps">'));

  if (rules) add('What it will tell you', items(rules.body).join('\n\n'), defaultsList(items(rules.body).map((i) => md(i))));

  if (s.question) {
    const line = 'With [the instruction line](/docs/guide/install.md#tell-your-agent-to-use-them) in your project instructions, the skill is more likely to be opened.';
    add('Get the most from it', `${s.question}\n\n${line}`, md('Ask in your own words, for example:') + requests([s.question]) + md(line));
  }

  // A reference titled with a question opens with its answer, unless that only leads into a list.
  const answers = s.refs
    .toSorted((a, b) => s.entry.indexOf(`references/${a.slug}.md`) - s.entry.indexOf(`references/${b.slug}.md`))
    .flatMap((r) => {
      const all = new Marked().lexer(r.source);
      const first = all.filter((t) => t.type !== 'space')[1];
      return r.title.endsWith('?') && isParagraph(first) && !first.text.endsWith(':') ? [{ ...r, answer: first.text, links: definitions(all) }] : [];
    })
    .slice(0, 4);
  if (answers.length) {
    add('Common questions', answers.map((r) => `${r.title}\n\n${r.answer}`).join('\n\n'), questionList(answers.map((r) => ({ id: `about-${r.slug}`, question: r.title, answer: md(`${r.answer}\n\n[Read the reference](references/${r.slug}.md)`, r.links) }))));
    sections.at(-1)!.faq = answers.map((r) => ({ question: r.title, answer: wordsOf(r.answer) }));
  }

  const finish = paragraphs(rest.find((p) => p.title === 'Finish'));
  if (finish.length) add("It's working if", `The agent does what the entry asks of it last:\n\n${quote(finish)}`);

  if (s.group.beside.length) add('Where it fits', `These skills are in the same group, "${s.group.title}":\n\n${s.group.beside.map((n) => `- ${link(n)}: ${n.phrase}`).join('\n')}`);
  return sections;
}
