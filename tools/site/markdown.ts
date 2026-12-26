// Turns one repository Markdown file into page HTML. Raw HTML never passes
// through: it is shown as text.
import { Marked } from 'marked';
import type { Tokens, TokensList } from 'marked';
import { esc } from './escape.ts';
import { highlight } from './highlight.ts';
import { copyButton } from './icons.ts';

export { esc };

/** A link resolved to a site URL, or null for a page the site may not link to. An image is asked for too, so that it can be refused. */
export type Resolve = (target: string, kind: 'link' | 'image') => string | null;

export type Heading = { depth: number; id: string; text: string };
/** `intro` is a short first paragraph, kept apart so a page can set it as its lede. `html` is the rest. */
export type Rendered = { title: string; lead: string; headings: Heading[]; intro: string; html: string };

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };

/** The readable text of inline Markdown: no emphasis marks, link targets or backticks. */
export const plain = (markdown: string): string =>
  markdown
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__|`)/g, '')
    .replace(/(^|[\s(])[*_]([^*_]+)[*_](?=[\s.,;:!?)]|$)/g, '$1$2')
    .replace(/&(amp|lt|gt|quot|#39);/g, (m) => ENTITIES[m]!)
    .replace(/\s+/g, ' ')
    .trim();

/** Heading anchors in the form the repository's own links use. */
export const slug = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/\s/g, '-');

export const stripFrontmatter = (source: string) => source.replace(/^---\n[\s\S]*?\n---\n/, '');

/** The link definitions of a file, to go with a piece that is rendered apart from it. */
export const definitions = ({ links }: TokensList) =>
  Object.entries(links)
    .map(([name, { href }]) => `\n\n[${name}]: <${href}>`)
    .join('');

/** Where an image written as HTML comes from. */
const IMAGE = /<(?:img|source)\b[^<>]*?\ssrc(?:set)?\s*=\s*["']?([^"'\s>]+)/gi;

/** Before the id of a heading in a nested file. No id of the page itself can have a dot. */
const NESTED = 'entry.';

/**
 * `nested` is for a file shown inside a page: headings go two levels down, the title included, and their ids and the
 * links to them are told apart from those of the page. `fragment` is for a piece of a file. A link to another place in
 * that file would lead nowhere, so only its words stay.
 */
export function renderMarkdown(source: string, resolve: Resolve, { nested = false, fragment = false } = {}): Rendered {
  let title = '';
  const headings: Heading[] = [];
  const seen = new Map<string, number>();
  const marked = new Marked({ gfm: true });

  marked.use({
    renderer: {
      heading({ tokens, depth, text }: Tokens.Heading) {
        const label = plain(text);
        if (depth === 1 && !title && !nested) {
          title = label;
          return '';
        }
        const base = slug(label) || 'section';
        const n = seen.get(base) ?? 0;
        seen.set(base, n + 1);
        const id = (nested ? NESTED : '') + (n ? `${base}-${n}` : base);
        const level = nested ? Math.min(depth + 2, 6) : Math.max(depth, 2);
        headings.push({ depth: level, id, text: label });
        return `<h${level} id="${esc(id)}">${this.parser.parseInline(tokens)}</h${level}>\n`;
      },
      link({ href, tokens }: Tokens.Link) {
        const inner = this.parser.parseInline(tokens);
        if (href.startsWith('#') && fragment) return inner;
        if (href.startsWith('#') && nested) return `<a href="#${NESTED}${esc(href.slice(1))}">${inner}</a>`;
        const url = resolve(href, 'link');
        if (url !== null) return `<a href="${esc(url)}">${inner}</a>`;
        const bare = href.replace(/^[a-z]+:(\/\/)?/i, '');
        return inner.includes(bare) ? inner : `${inner} <span class="ext">${esc(bare)}</span>`;
      },
      image({ href, text }: Tokens.Image) {
        resolve(href, 'image');
        return esc(text);
      },
      html({ text }: Tokens.HTML | Tokens.Tag) {
        const visible = text.replace(/<!--[\s\S]*?-->/g, '');
        if (!visible.trim()) return '';
        for (const [, src] of visible.matchAll(IMAGE)) resolve(src!, 'image');
        return esc(visible);
      },
      code({ text, lang }: Tokens.Code) {
        const name = /^[a-z0-9+-]+/i.exec(lang ?? '')?.[0];
        // Recorded output is for reading. One line of plain text is prose, so it wraps.
        return `<div class="cmd block"><pre tabindex="0"${name === 'text' && !text.includes('\n') ? ' class="wraps"' : ''}><code${name ? ` class="language-${name}"` : ''}>${highlight(text, name)}\n</code></pre>${name === 'console' ? '' : copyButton('Copy code')}</div>\n`;
      },
      table(token: Tokens.Table) {
        const cell = (c: Tokens.TableCell, tag: string) => `<${tag}${c.align ? ` class="a-${c.align}"` : ''}>${this.parser.parseInline(c.tokens)}</${tag}>`;
        const head = token.header.map((c) => cell(c, 'th')).join('');
        const rows = token.rows.map((r) => `<tr>${r.map((c) => cell(c, 'td')).join('')}</tr>`).join('\n');
        const label = `Table: ${token.header.map((c) => plain(c.text)).join(', ')}`;
        return `<div class="scroll" role="region" aria-label="${esc(label)}" tabindex="0"><table>\n<thead><tr>${head}</tr></thead>\n<tbody>\n${rows}\n</tbody></table></div>\n`;
      },
    },
  });

  const tokens = marked.lexer(stripFrontmatter(source));
  const first = tokens.find((t) => t.type === 'paragraph') as Tokens.Paragraph | undefined;
  const lead = first ? plain(first.text) : '';
  const at = tokens.findIndex((t) => t.type !== 'space' && !(t.type === 'heading' && (t as Tokens.Heading).depth === 1));
  const intro = !nested && tokens[at] === first && first && lead.length <= 240 ? marked.parser(tokens.splice(at, 1)) : '';
  const html = marked.parser(tokens);
  return { title, lead, headings, intro, html };
}
