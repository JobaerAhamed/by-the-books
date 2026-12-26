// The search index, `assets/search.json`: one entry for each page, with its title,
// its headings and a line of text. Of the bodies, only the guide of a skill is in it. The script fetches it when the
// panel first opens. URLs are routes from the root of the site.
import type { Rendered } from './markdown.ts';
import { refRoute, skillRoute } from './pages.ts';
import type { Group } from './pages.ts';

export type Entry = {
  kind: 'skill' | 'skills' | 'reference' | 'docs';
  url: string;
  title: string;
  /** The line under the title. */
  note: string;
  /** More words to match, not shown. */
  text?: string;
  /** Heading ids and their text. A section of a skill's guide also has the words in it, each once. */
  heads?: [id: string, text: string, words?: string][];
  /** One of the main pages, which the empty panel lists with the groups. */
  main?: true;
};

/** A page the empty panel lists, with the words it uses for it. */
export type Main = { route: string; title: string; for: string };

const short = (text: string) => (text.length > 160 ? text.slice(0, 160).replace(/\s+\S*$/, '') : text);
const bag = (text: string) => [...new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu))].join(' ');
const heads = (page: Rendered) => page.headings.map((h): [string, string] => [h.id, h.text]);

/** `main` is in the order the empty panel shows. `docs` is every documentation page, and one in both is listed once. */
export function searchIndex(groups: Group[], main: Main[], docs: { route: string; title: string; section: string; page: Rendered }[]): Entry[] {
  const doc = new Map(docs.map((d) => [d.route, d]));
  const entry = (d: (typeof docs)[number]): Entry => ({ kind: 'docs', url: d.route, title: d.title, note: short(d.page.lead) || d.section, text: d.section, heads: heads(d.page) });
  return [
    ...main.map((m): Entry => {
      const d = doc.get(m.route);
      return { ...(d ? entry(d) : { kind: m.route === 'skills/' ? ('skills' as const) : ('docs' as const), url: m.route }), title: m.title, note: m.for, main: true };
    }),
    ...groups.map((g): Entry => ({ kind: 'skills', url: `skills/#${g.id}`, title: g.title, note: g.for })),
    ...groups.flatMap((g) => g.skills).map((s): Entry => ({ kind: 'skill', url: skillRoute(s), title: s.label, note: s.phrase, text: `${s.name} ${s.use} ${s.question} ${s.scope} ${s.description}`, heads: s.guide.map((g) => [g.id, g.title, bag(g.text)]) })),
    ...groups.flatMap((g) => g.skills).flatMap((s) => s.refs.map((r): Entry => ({ kind: 'reference', url: refRoute(s, r), title: r.title, note: s.label, heads: heads(r.page) }))),
    ...docs.filter((d) => !main.some((m) => m.route === d.route)).map(entry),
  ];
}
