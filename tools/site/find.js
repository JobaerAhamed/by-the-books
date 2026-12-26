// What the search finds and in which order. The build puts this in front of app.js, without the word `export`.
const KIND_ORDER = ['skill', 'skills', 'reference', 'docs'];

const wordsOf = (text) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const singular = (w) => (w.length > 3 ? w.replace(/ies$/, 'y').replace(/s$/, '') : w);
/** Each word with a space before it, so a query matches from the start of a word. A plural is there in both forms. */
const spaced = (text) => wordsOf(text).map((w) => ` ${w} ${singular(w)}`).join('');

/** An entry of the index, ready to be searched. The name of a page's folder counts too: a reference is known by its file name, such as lost-reply. */
export const readyPage = (p) => ({ ...p, inTitle: spaced(p.title), inNote: spaced(p.note), inText: spaced(`${p.text ?? ''} ${p.url.split('/').at(-2)}`), heads: (p.heads ?? []).map(([id, text, body]) => ({ id, text, in: spaced(text), body: body && spaced(body) })) });

/** Nothing for a query without a word. Every word must match. The title itself comes first, then titles with the words, then headings, then the rest, then the text of the guides; skills come before references, and a title with a word near its start before one with it further on. */
export function findPages(pages, query) {
  const asked = wordsOf(query).map((w) => ` ${singular(w)}`);
  if (!asked.length) return undefined;
  const all = (text) => asked.every((w) => text.includes(w));
  const hits = pages.flatMap((p) => {
    if (all(p.inTitle)) return { ...p, tier: p.inTitle === spaced(query) ? 0 : 1 };
    // A reference also goes by its skill, as in "go error". A heading has to add a word that this name lacks.
    const name = p.inTitle + (p.kind === 'reference' ? p.inNote : '');
    if (all(name)) return { ...p, tier: 2 };
    const spot = (h, tier) => ({ kind: p.kind, url: `${p.url}#${h.id}`, title: h.text, note: p.kind === 'reference' ? `${p.note} · ${p.title}` : p.title, tier });
    // Every skill has the same section titles, so one of those counts only beside a word from the name of the skill.
    const heads = p.heads.filter((h) => asked.some((w) => h.in.includes(w)) && all(h.in + name) && (!h.body || asked.some((w) => name.includes(w))));
    if (heads.length) return heads.map((h) => spot(h, 2));
    if (all(p.inTitle + p.inNote + p.inText)) return { ...p, tier: 3 };
    return p.heads.filter((h) => h.body && asked.some((w) => h.body.includes(w)) && all(h.body + name)).map((h) => spot(h, asked.some((w) => name.includes(w)) ? 4 : 5));
  });
  const place = (h) => {
    const at = wordsOf(h.title).findIndex((t) => asked.some((w) => ` ${t} ${singular(t)}`.includes(w)));
    return at < 0 ? h.title.length : at;
  };
  return hits.sort((a, b) => a.tier - b.tier || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || place(a) - place(b));
}
