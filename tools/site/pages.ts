// The bodies of the designed pages: home, skills index, skill, reference, docs
// overview and 404. Pages for plain Markdown are assembled in
// site.ts.
import { Marked } from 'marked';
import type { Tokens } from 'marked';
import { targetFile } from '../lib/text.ts';
import { copyButton, icon } from './icons.ts';
import type { Section as GuideSection } from './guide.ts';
import { shell } from './highlight.ts';
import { crumbs, filterBox, MOTTO, pager, placesOf, REPO, withSide } from './layout.ts';
import type { Side, Url } from './layout.ts';
import { esc, plain } from './markdown.ts';
import type { Rendered } from './markdown.ts';

export type Reference = { slug: string; title: string; lead: string; tokens: number; page: Rendered };
export type Skill = {
  name: string;
  label: string;
  scope: string;
  phrase: string;
  use: string;
  question: string;
  description: string;
  /** A technology skill, for projects on that stack. */
  stack: boolean;
  tokens: number;
  refs: Reference[];
  /** Every file in the skill's folder, the entry first. */
  files: string[];
  /** `SKILL.md`, rendered to sit inside the page. */
  entry: Rendered;
  /** The situations in the entry and the references each one names, by slug. */
  sets: { title: string; refs: { slug: string; text: string }[] }[];
  /** The guide: written for the skill, or drawn from its own files. */
  guide: GuideSection[];
};

/** A group of skills by the job in front of the reader. Navigation only; every skill installs alone. */
export type Group = { id: string; title: string; for: string; skills: Skill[] };

type Section = { eyebrow: string; title: string; text: string };
/** `shared/site/home.json`: the words on the landing page that no other source holds. */
export type HomeCopy = {
  hero: { eyebrow: string; text: string; needs: string };
  offer: Section;
  changes: Section & { note: string; questions: { skill: string; checks: string[] }[] };
  rules: Section;
  install: Section;
};
/** The two texts a reader copies, both read from the install guide. */
export type Install = { command: string; line: string };

export const skillRoute = (s: { name: string }) => `skills/${s.name}/`;
/** The name of a reference: its file without the folder and `.md`. */
export const slugOf = (file: string) => file.replace(/^references\//, '').replace(/\.md$/, '');
/** The page of a reference. The folder of a skill holds LICENSE, and a disk that ignores case has no room for `license/` beside it. No name of a file can end in `_`. */
export const refRoute = (s: { name: string }, r: { slug: string }) => `skills/${s.name}/${r.slug === 'license' ? 'license_' : r.slug}/`;

const tokens = (n: number) => `about ${n.toLocaleString('en-US')} tokens`;

/** A command to copy. `main` marks the page's primary action, with a worded button. */
const command = (text: string, main = false) => `<div class="cmd${main ? ' main' : ''}"><code><b>$</b> ${shell(text)}</code>${copyButton('Copy command', main)}</div>`;
const more = (href: string, text: string) => `<a class="more" href="${esc(href)}">${esc(text)}${icon('arrow')}</a>`;
const head = (s: Omit<Section, 'text'> & { text?: string; note?: string }) => `<div class="head"><p class="eyebrow">${esc(s.eyebrow)}</p><h2 class="h4">${esc(s.title)}</h2>${s.text ? `<p class="sub">${esc(s.text)}</p>` : ''}${s.note ? `<p class="fine">${esc(s.note)}</p>` : ''}</div>`;

export function home(copy: HomeCopy, groups: Group[], install: Install, url: Url): string {
  const skills = groups.flatMap((g) => g.skills);

  const hero = `<section class="hero"><div class="wrap">
<p class="eyebrow">${esc(copy.hero.eyebrow)}</p>
<h1 class="d2">${MOTTO}</h1>
<p class="lede">${esc(copy.hero.text)}</p>
${command(install.command, true)}
<p class="acts"><a class="btn line" href="${esc(url('skills/'))}">Browse the skills${icon('arrow')}</a><span class="after">${esc(copy.hero.needs)} Afterwards, <a href="${esc(url('install/#tell-your-agent-to-use-them'))}">add one line</a> so your agent opens them.</span></p>
</div></section>`;

  const offer = `<section id="offer"><div class="wrap">
${head(copy.offer)}
<div class="grid">
${groups
  .map(
    (g, i) => `<div class="cell"><p class="num">${String(i + 1).padStart(2, '0')}</p><h3 class="h3"><a href="${esc(url(`skills/#${g.id}`))}">${esc(g.title)}</a></h3><p class="for">${esc(g.for)}</p>
<ul>${g.skills.map((s) => `<li><a href="${esc(url(skillRoute(s)))}"><b>${esc(s.label)}</b><span>${esc(s.phrase)}</span></a></li>`).join('')}</ul></div>`,
  )
  .join('\n')}
</div>
</div></section>`;

  const question = ({ skill, checks }: { skill: string; checks: string[] }, i: number) => {
    const s = skills.find((x) => x.name === skill)!;
    const id = `ask-${s.name}`;
    return `<div class="q${i ? '' : ' open'}" id="${esc(id)}"><h3><button type="button" aria-expanded="${!i}" aria-controls="${esc(id)}-checks"><span class="h3">${esc(s.question)}</span>${icon('chevron')}</button></h3>
<div class="a" id="${esc(id)}-checks"><div><ol>${checks.map((c) => `<li>${esc(c)}</li>`).join('')}</ol><a class="code" href="${esc(url(skillRoute(s)))}">${esc(s.name)}${icon('arrow')}</a></div></div></div>`;
  };
  const changes = `<section id="changes"><div class="wrap two wide">
${head(copy.changes)}
<div class="qs">
${copy.changes.questions.map(question).join('\n')}
</div>
</div></section>`;

  const rules = `<section id="rules"><div class="wrap two wide">
${head({ ...copy.rules, text: '' })}
<div><p class="prose">${esc(copy.rules.text)}</p>
${more(`${REPO}/issues/new/choose`, 'Open an issue')}</div>
</div></section>`;

  const last = `<section id="install"><div class="wrap two wide">
${head(copy.install)}
<div>
<p class="step"><b>1</b>Run the installer in your project</p>
${command(install.command)}
<p class="step"><b>2</b><span>Add this line to the instructions your agent reads, usually <code>AGENTS.md</code></span></p>
<div class="cmd"><code>${esc(install.line)}</code>${copyButton('Copy line')}</div>
${more(url('install/'), 'Other ways to install, upgrade and remove')}
</div>
</div></section>`;

  return `<main id="main" tabindex="-1">\n${[hero, offer, changes, rules, last].join('\n\n')}\n</main>`;
}

const hay = (s: Skill) => `${s.label} ${s.name} ${s.phrase} ${s.use} ${s.question} ${s.scope} ${s.description}`.toLowerCase();

/** Every skill by group. The skills index has a filter, which filters this list too. */
export function skillsSide(groups: Group[], url: Url, at?: Skill): Side {
  const all = { href: url('skills/'), label: 'All skills', current: !at };
  return { title: 'Browse skills', groups: [{ title: '', items: [all] }, ...groups.map((g) => ({ title: g.title, items: g.skills.map((s) => ({ href: url(skillRoute(s)), label: s.label, current: s === at, ...(at ? {} : { hay: hay(s) }) })) }))] };
}

type Item = { href: string; title: string; text: string; hay?: string };
const ruled = (g: { id: string; title: string; for: string }, items: Item[]) => `<section class="group" id="${esc(g.id)}" data-g><div class="gh">${icon(g.id) || icon('more')}<h2 class="h3">${esc(g.title)}</h2><p class="for">${esc(g.for)}</p></div>
<ul>${items.map((i) => `<li${i.hay ? ` data-t="${esc(i.hay)}"` : ''}><a class="item" href="${esc(i.href)}"><span><b>${esc(i.title)}</b><em>${esc(i.text)}</em></span>${icon('arrow', 'go')}</a></li>`).join('\n')}</ul></section>`;
const top = (title: string, lede: string, install: Install) => `<div class="top"><div><h1 class="d1">${esc(title)}</h1><p class="lede">${esc(lede)}</p></div><div class="box"><p class="h1s">Install the skills</p><p class="t2">The installer asks which skills you want and where to put them.</p>${command(install.command)}</div></div>`;

export function skillsIndex(groups: Group[], install: Install, url: Url): string {
  const total = groups.reduce((n, g) => n + g.skills.length, 0);
  return withSide(
    skillsSide(groups, url),
    {
      places: groups,
      head: top('Skills', `There are ${total} skills, grouped by the kind of work. You can install all of them or only one.`, install),
      body: `${filterBox('Filter by task, such as retry or flaky')}
${groups.map((g) => ruled(g, g.skills.map((s) => ({ href: url(skillRoute(s)), title: s.label, text: s.use, hay: hay(s) })))).join('\n')}
<p class="none" hidden>No skill matches. Clear the box to see them all.</p>`,
    },
  );
}

export function docsIndex(side: Side, groups: { id: string; title: string; for: string; items: Item[] }[], lede: string, install: Install): string {
  return withSide(side, { places: groups, head: top('Docs', lede, install), body: groups.map((g) => ruled(g, g.items)).join('\n') });
}

function inspector(s: Skill, url: Url): string {
  const base = url(skillRoute(s));
  const refs = s.files.filter((f) => f.startsWith('references/'));
  const size = new Map([['SKILL.md', s.tokens], ...s.refs.map((r): [string, number] => [`references/${r.slug}.md`, r.tokens])]);
  // A reference has a page of its own. The entry is this page, and any other file is only text.
  const page = (f: string) => (f === 'SKILL.md' ? base : refs.includes(f) ? url(refRoute(s, { slug: slugOf(f) })) : `${base}${f}`);
  const leaf = (f: string) => {
    const n = size.get(f);
    return `<a href="${esc(page(f))}" data-f="${esc(f)}"${n ? ` data-n="${n}"` : ''} title="${esc(f)}"${f === 'SKILL.md' ? ' aria-current="true"' : ''}><span>${esc(f.split('/').pop()!)}</span>${n ? `<i>${n.toLocaleString('en-US')}</i>` : ''}</a>`;
  };
  return `<div class="insp" data-raw="${esc(base)}">
<nav class="tree" aria-label="Files in this skill"><p class="root">${esc(s.name)}/</p>${leaf('SKILL.md')}
${refs.length ? `<details><summary>${icon('chevron')}<span>references/</span><i>${refs.length} ${refs.length === 1 ? 'file' : 'files'}</i></summary>
${refs.map(leaf).join('\n')}
</details>
` : ''}${s.files.filter((f) => f !== 'SKILL.md' && !refs.includes(f)).map(leaf).join('\n')}</nav>
<div class="view"><div class="vh"><select class="pick js-only" aria-label="File">${s.files.map((f) => `<option>${esc(f)}</option>`).join('')}</select><p class="path">SKILL.md</p><p class="size">${tokens(s.tokens)}</p>
<div class="seg" role="group" aria-label="View"><a data-v="rendered" href="${esc(base)}" aria-current="true" aria-label="Rendered" title="Rendered">${icon('view')}</a><a data-v="raw" href="${esc(base)}SKILL.md" aria-label="Source" title="Source">${icon('code')}</a></div><button type="button" class="sq copy js-only" aria-label="Copy file">${icon('copy', 'cp')}${icon('check', 'ok')}</button></div>
<div class="vb md" tabindex="0" role="region" aria-label="File contents"><div class="desc"><p class="eyebrow">Description</p><p>${esc(s.description)}</p><p class="t2">An agent may see this part before it opens the skill.</p></div>
${s.entry.html}</div></div></div>`;
}

export function skillPage(s: Skill, groups: Group[], install: Install, url: Url): string {
  const all = groups.flatMap((g) => g.skills);
  const group = groups.find((g) => g.skills.includes(s))!;
  const near = (i: number) => all[i] && { href: url(skillRoute(all[i])), label: all[i].label };
  const at = all.indexOf(s);
  const named = s.sets.filter((x) => x.refs.length);
  const alone = s.sets.filter((x) => !x.refs.length).map((x) => x.title);
  const guide = s.guide.map((g) => `<h2 id="${esc(g.id)}">${esc(g.title)}</h2>\n${g.html}`);
  const places = [...s.guide, ...(s.refs.length ? [{ id: 'references', title: 'References' }] : []), { id: 'files', title: 'Files' }];
  return withSide(
    skillsSide(groups, url, s),
    {
      places,
      head: `${crumbs([[url('skills/'), 'Skills'], [url(`skills/#${group.id}`), group.title]])}
<h1 class="d1">${esc(s.label)}</h1><p class="lede">${esc(s.question || `${s.scope}.`)}</p>
<div id="install">${command(`${install.command} --skill ${s.name}`, true)}
<p class="after">This adds one skill. Afterwards, <a href="${esc(url('install/#tell-your-agent-to-use-them'))}">add one line</a> so your agent opens it. <a href="${esc(url('install/#other-routes'))}">Other ways to install</a></p></div>`,
      body: `<div class="md guide">
${guide.join('\n')}</div>
${s.refs.length ? `<h2 class="h4s" id="references">References</h2><p class="t2 lead">These are the situations in the skill's entry, with the references for each. Choose a reference to read it below.</p>
<div class="sets">
${named.map((x) => `<div class="set"><h3 class="h1s">${esc(x.title)}</h3><p>${x.refs.map((r) => `<a href="${esc(url(refRoute(s, r)))}">${esc(r.text)}</a>`).join('')}</p></div>`).join('\n')}
</div>${alone.length ? `\n<p class="t2 note">The entry also has these sections, which have no reference: ${esc(alone.join('; '))}.</p>` : ''}
` : ''}`,
      wide: `<h2 class="h4s" id="files">Files</h2><p class="t2 lead">These are all the files in the skill's folder. Token counts are estimates from one tokenizer. An agent reads the entry first and then the references a task needs.</p>
${inspector(s, url)}
${pager(near(at - 1), near(at + 1))}`,
    },
    'skill',
  );
}

/** A reference alone on a page: the address to share, and what the file tree opens without a script. */
export function referencePage(s: Skill, i: number, groups: Group[], url: Url): string {
  const r = s.refs[i]!;
  const near = (n: number) => s.refs[n] && { href: url(refRoute(s, s.refs[n])), label: s.refs[n].title };
  return withSide(
    skillsSide(groups, url, s),
    {
      places: placesOf(r.page.headings),
      head: `${crumbs([[url('skills/'), 'Skills'], [url(skillRoute(s)), s.label]])}
<h1 class="d1">${esc(r.title)}</h1>
<p class="after">This reference is part of ${esc(s.label)} and is ${tokens(r.tokens)} long. <a href="${esc(url(`${skillRoute(s)}#file=references/${r.slug}.md`))}">Read it beside the other files</a></p>`,
      body: `<div class="md">
${r.page.intro}${r.page.html}
</div>
${pager(near(i - 1), near(i + 1))}`,
    },
  );
}

/** The sections of an entry with the references each one links, each reference once in a section. What stands before the first section counts only when it links one. */
export function entrySets(entry: string, slugs: string[]): Skill['sets'] {
  const marked = new Marked();
  const opening: Skill['sets'][number] = { title: 'Opening', refs: [] };
  const sets = [opening];
  for (const token of marked.lexer(entry)) {
    if (token.type === 'heading' && (token as Tokens.Heading).depth === 2) sets.push({ title: plain((token as Tokens.Heading).text), refs: [] });
    const { refs } = sets.at(-1)!;
    marked.walkTokens([token], (t) => {
      if (t.type !== 'link') return;
      const file = targetFile((t as Tokens.Link).href);
      const slug = slugOf(file);
      if (file === `references/${slug}.md` && slugs.includes(slug) && !refs.some((r) => r.slug === slug)) refs.push({ slug, text: plain((t as Tokens.Link).text) });
    });
  }
  return opening.refs.length ? sets : sets.slice(1);
}

export function notFound(url: Url): string {
  return `<main id="main" class="wrap lost" tabindex="-1">
<p class="eyebrow">404</p>
<h1 class="d1">This page does not exist.</h1>
<p class="lede">It may have moved. Start from the skills or the docs.</p>
<p class="acts"><a class="btn line" href="${esc(url('skills/'))}">Browse the skills${icon('arrow')}</a><a class="btn line" href="${esc(url('docs/'))}">Read the docs${icon('arrow')}</a></p>
</main>`;
}
