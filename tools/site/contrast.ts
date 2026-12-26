// WCAG contrast for every pairing of text on the surface it sits on, and of the
// marks that carry meaning, computed from docs/brand/tokens.css. A surface is solid;
// what lies on it, such as a fill or the edge of a control, can be a tint.
type Rgba = [number, number, number, number];

export function parseTokens(css: string, theme: 'light' | 'dark'): Record<string, string> {
  const block = (selector: string) => {
    const start = css.indexOf(selector);
    if (start < 0) throw new Error(`tokens.css: no ${selector} block`);
    return css.slice(start, css.indexOf('}', start));
  };
  const read = (text: string) => Object.fromEntries([...text.matchAll(/--btb-([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
  const light = read(block(':root {'));
  return theme === 'light' ? light : { ...light, ...read(block(':root[data-theme="dark"] {')) };
}

function colour(value: string): Rgba {
  const hex = /^#([0-9a-f]{6})$/i.exec(value)?.[1];
  if (hex) return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)).concat(1) as Rgba;
  const parts = /^rgba?\(([^)]+)\)/.exec(value)?.[1]?.split(',').map(Number);
  if (!parts) throw new Error(`not a colour: ${value}`);
  return [parts[0]!, parts[1]!, parts[2]!, parts[3] ?? 1];
}

const over = (top: Rgba, base: Rgba): Rgba => [0, 1, 2].map((i) => top[i]! * top[3] + base[i]! * (1 - top[3])).concat(1) as Rgba;

const luminance = (c: Rgba) => {
  const [r, g, b] = [c[0], c[1], c[2]].map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

export const ratio = (a: Rgba, b: Rgba) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

/** Surfaces as stacks of token names, bottom first. A surface used on several grounds has a stack for each. */
export const SURFACES: Record<string, string[][]> = {
  Field: [['field']],
  Plane: [['pl1']],
  Raised: [['raised']],
  'Raised, hovered': [['raised-hover']],
  Input: [['input-bg']],
  Fill: [
    ['field', 'fill'],
    ['pl1', 'fill'],
    ['raised', 'fill'],
  ],
  // A block on the page, and the same block as a well in the file viewer.
  Code: [['raised'], ['raised', 'fill']],
  Hovered: [['field', 'fill2']],
  'View switch': [['raised', 'fill2']],
  'Chosen view': [['raised', 'fill2', 'thumb']],
  // The current page, file, reference or skill, the chosen result, and the number of a step.
  'Accent tint': [['accent-tint']],
  Search: [['overlay']],
  'Main button': [['accent'], ['accent-hover']],
};

export const PAIRS: [string, string][] = [
  ...['Field', 'Plane', 'Raised', 'Input', 'Fill', 'Hovered', 'Accent tint', 'Search'].flatMap((s): [string, string][] => [
    ['tx', s],
    ['tx2', s],
  ]),
  ['tx', 'Raised, hovered'],
  ['tx', 'View switch'],
  ['tx', 'Chosen view'],
  ['on-accent', 'Main button'],
  ...['tx', 'tx2', 'code-key', 'code-text', 'code-name', 'code-number'].map((t): [string, string] => [t, 'Code']),
  // A filled square, the mark on the section being read, and the square of this skill in a chain.
  ...['Field', 'Plane', 'Raised', 'Accent tint'].map((s): [string, string] => ['accent', s]),
  ...['Field', 'Plane', 'Raised', 'Input', 'Search', 'Accent tint'].map((s): [string, string] => ['focus', s]),
  // The line under a link, which is all that marks one in a text.
  ...['Field', 'Plane', 'Raised'].map((s): [string, string] => ['accent-line', s]),
  // An empty square and the edge of a field.
  ...['Field', 'Plane', 'Raised', 'Input'].map((s): [string, string] => ['ctl-line', s]),
];

/** What a colour needs: 3:1 when it draws a mark, a ring or an edge, 4.5:1 when it is text. */
export const needs = (name: string) => (['accent', 'accent-line', 'focus', 'ctl-line'].includes(name) ? 3 : 4.5);

function worst(tokens: Record<string, string>, text: string, surface: string): number {
  return Math.min(
    ...SURFACES[surface]!.map((stack) => {
      const bg = stack.map((name) => colour(tokens[name]!)).reduce((base, layer) => over(layer, base));
      return ratio(over(colour(tokens[text]!), bg), bg);
    }),
  );
}

export function contrastTable(css: string): { text: string; surface: string; light: number; dark: number }[] {
  const light = parseTokens(css, 'light');
  const dark = parseTokens(css, 'dark');
  return PAIRS.map(([text, surface]) => ({ text, surface, light: worst(light, text, surface), dark: worst(dark, text, surface) }));
}
