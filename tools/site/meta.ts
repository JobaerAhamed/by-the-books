// What a page tells machines about itself: titles and descriptions of a useful length, structured data, and the
// files search engines, answer engines and phones look for. All of it comes from the skills and the pages, so a
// new skill needs no edit here.
import { esc, plain } from './markdown.ts';
import { MOTTO, REPO, SITE_NAME, SITE_URL, SUMMARY } from './layout.ts';
import type { Page } from './layout.ts';

/** The published address of a route. */
const absolute = (route: string) => SITE_URL + route;
/** Every page but the 404 page is for search engines. */
const isIndexed = (page: { route: string }) => page.route !== '404.html';

/** Search results cut a title near 60 characters and a description near 160. A description below 70 says too little. */
const TITLE = 60;
const LEAST = 70;
const MOST = 160;

/** The first of these titles that fits, or else the last, whole. */
export const fitTitle = (...titles: string[]) => titles.find((t) => t.length <= TITLE) ?? titles.at(-1)!;

const sentences = (text: string) => plain(text).split(/(?<=[.!?]["”’)]?)\s+(?=["“‘(\p{Lu}\d])/u);

/** As many whole sentences of a text as fit. A first sentence that is too long ends after a word. */
function fitText(text: string, most: number): string {
  // A last sentence such as "In order of preference:" leads into a list that is not here.
  const all = sentences(text);
  const said = all.length > 1 && all.at(-1)!.endsWith(':') ? all.slice(0, -1) : all;
  let out = said[0]!.replace(/:$/, '.').replace(/(?<![.!?]["”’)]?)$/, '.');
  if (out.length > most) return `${out.slice(0, most).replace(/[\s,;:(–-]*\s\S*$/, '')}…`;
  for (const next of said.slice(1)) {
    if (`${out} ${next}`.length > most) break;
    out += ` ${next}`;
  }
  return out;
}

/** Descriptions for one build. `tail` says where the page belongs. It is added to a short text, and to one another page already has. */
export function describer(): (text: string, tail: string) => string {
  const taken = new Set<string>();
  return (text, tail) => {
    let out = fitText(text || tail, MOST);
    if (text && (out.length < LEAST || taken.has(out))) out = `${fitText(text, MOST - tail.length - 1)} ${tail}`;
    taken.add(out);
    return out;
  };
}

const fitWhole = (text: string) => (text.length <= MOST ? text : undefined);

/** "When you write Go." stands beside the name of a skill. In running text it needs a verb. */
export const useText = (use: string) => use.replace(/^(?:When|Before) /, (w) => `Use it ${w.toLowerCase()}`);

/** What a skill page says of itself to a person. The skill's own description is written for an agent. */
export function skillText(s: { label?: string; question: string; scope: string; use: string }): string {
  const scope = s.scope.replace(/\.$/, '');
  // Inside a sentence the scope starts small, unless it starts with a name, as "React structure" does for React engineering.
  const covers = s.label?.split(' ', 1)[0] === scope.split(' ', 1)[0] ? scope : scope.replace(/^./, (c) => c.toLowerCase());
  const fits = (...parts: string[]) => fitWhole(parts.filter(Boolean).join(' '));
  const full = `This skill for coding agents covers ${covers}.`;
  const use = s.use === s.scope ? '' : useText(s.use);
  return fits(s.question, full, use) ?? fits(s.question, full) ?? fits(s.question, `This skill covers ${covers}.`) ?? fits(s.question, `${scope}.`) ?? fits(full) ?? `${scope}.`;
}

/** One thing in the words of schema.org. */
export type Thing = Record<string, unknown> & { '@type': string };
const LICENSE = `${REPO}/blob/main/LICENSE`;
const WEBSITE = { '@type': 'WebSite', '@id': absolute('#website'), url: SITE_URL, name: SITE_NAME };

/** The landing page: the site with its search, and the project. */
export const projectData = (version: string): Thing[] => [
  {
    ...WEBSITE,
    description: SUMMARY,
    inLanguage: 'en',
    potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: absolute('?search={search_term_string}') }, 'query-input': 'required name=search_term_string' },
  },
  { '@type': 'SoftwareSourceCode', '@id': absolute('#code'), name: SITE_NAME, description: SUMMARY, url: SITE_URL, codeRepository: REPO, license: LICENSE, version },
];

export const articleData = (route: string, headline: string, description: string): Thing => ({ '@type': 'TechArticle', '@id': absolute(`${route}#article`), url: absolute(route), headline, description, inLanguage: 'en', license: LICENSE, isPartOf: WEBSITE });

/** The way to a page, itself included. */
export const crumbData = (trail: [route: string, name: string][]): Thing => ({ '@type': 'BreadcrumbList', itemListElement: trail.map(([route, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absolute(route) })) });

/** Only for questions and answers a reader sees on the page. */
export const faqData = (faq: { question: string; answer: string }[] = []): Thing[] =>
  faq.length ? [{ '@type': 'FAQPage', mainEntity: faq.map((q) => ({ '@type': 'Question', name: q.question, acceptedAnswer: { '@type': 'Answer', text: q.answer } })) }] : [];

/** As a script element. No text in it can end the element or open a comment, because `<` is written as an escape. */
const dataScript = (data: Thing[]) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': data }).replaceAll('<', '\\u003c')}</script>\n`;

/** The part of the head that is for search engines and link previews. */
export function metaTags(page: Page, theme: { light: string; dark: string }): string {
  const image = absolute('assets/social-card.png');
  const alt = `${SITE_NAME}. ${MOTTO}`;
  const both = (name: string, value: string) => `<meta property="og:${name}" content="${esc(value)}">\n<meta name="twitter:${name}" content="${esc(value)}">\n`;
  const address = isIndexed(page) ? `<link rel="canonical" href="${esc(absolute(page.route))}">\n<meta property="og:url" content="${esc(absolute(page.route))}">\n` : '<meta name="robots" content="noindex">\n';
  return `<meta name="description" content="${esc(page.description)}">
${address}<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
${both('title', page.title)}${both('description', page.description)}${both('image', image)}<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
${both('image:alt', alt)}<meta name="theme-color" content="${esc(theme.light)}" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="${esc(theme.dark)}" media="(prefers-color-scheme: dark)">
${page.data?.length ? dataScript(page.data) : ''}`;
}

export const sitemap = (pages: Page[]) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .filter(isIndexed)
  .map((p) => `<url><loc>${esc(absolute(p.route))}</loc></url>`)
  .join('\n')}
</urlset>
`;

export const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${absolute('sitemap.xml')}\n`;

/** Its paths are relative to the file, so it works under any base path. */
export const manifest = (field: string) =>
  `${JSON.stringify(
    {
      name: SITE_NAME,
      short_name: SITE_NAME,
      description: SUMMARY,
      start_url: './',
      theme_color: field,
      background_color: field,
      icons: [192, 512].map((n) => ({ src: `assets/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })),
    },
    null,
    2,
  )}\n`;

type Entry = { route: string; title: string; text: string };
/** `llms.txt`. A skill leads to its Markdown, which is what an agent reads. The guide is on the site as pages only. */
export function llms(about: { version: string; license: string; command: string; line: string }, sections: { title: string; entries: Entry[] }[]): string {
  const flat = (text: string) => text.replace(/\s+/g, ' ').trim();
  const link = (e: Entry) => `- [${flat(e.title).replace(/[\\[\]]/g, '\\$&')}](${absolute(e.route)}): ${flat(e.text)}`;
  return `# ${SITE_NAME}

> ${SUMMARY}

Version ${flat(about.version)}, ${flat(about.license)} license.${about.version.startsWith('0.') ? ' Experimental.' : ''}

Install with \`${about.command}\`, then add this line to the instructions your agent reads: "${flat(about.line)}"

Each skill below is its Markdown file. The references it links are Markdown too, and their links resolve on this site. Without \`SKILL.md\` the address is the same skill as a page for people.

${sections.map((s) => `## ${flat(s.title)}\n\n${s.entries.map(link).join('\n')}\n`).join('\n')}`;
}
