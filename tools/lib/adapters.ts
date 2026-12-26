// Plugins that hosts read from this repository. Generated, so that no name or
// description has a second home.
import { tgz } from './zip.ts';

export const MARKETPLACE = '.claude-plugin/marketplace.json';

/** `repository` is what npm compares with the repository a package is published from. */
export type Plugin = { name: string; description: string; author: string; repository?: object };
type Meta = { plugin: Plugin; version: string; license: string | null };
type Split = { name: string; description: string; skills: string[] };

/**
 * The disciplines, then the technology skills when there are any. Both are
 * lists over the one built `skills/` folder: nothing is copied to split them.
 */
export function plugins({ plugin, version }: Meta, skills: string[], stack: ReadonlySet<string>): Split[] {
  const say = (text: string) => (version.startsWith('0.') ? `${text} Experimental.` : text);
  const own = skills.filter((s) => stack.has(s));
  const technologies = own.map((s) => s.replace(/-engineering$/, '')).join(', ');
  return [
    { name: plugin.name, description: say(plugin.description), skills: skills.filter((s) => !stack.has(s)) },
    { name: `${plugin.name}-stack`, description: say(`Skills for one technology each, to add beside ${plugin.name}: ${technologies}.`), skills: own },
  ].filter((p) => p.skills.length);
}

/**
 * Two hosts read this file. Each plugin's root is the built skills folder, so an
 * install holds nothing else, and each loads only the skills its entry lists.
 * `pnpm run test:install` checks that. No version, so hosts that can follow
 * commits do.
 */
export function marketplace(meta: Meta, skills: string[], stack: ReadonlySet<string>): string {
  const list = plugins(meta, skills, stack);
  const entries = list.map((p) => ({ name: p.name, source: './skills', skills: p.skills.map((s) => `./${s}`), description: p.description, ...(meta.license ? { license: meta.license } : {}) }));
  const about = plugins(meta, skills, new Set())[0]?.description ?? meta.plugin.description;
  return JSON.stringify({ name: meta.plugin.name, description: about, owner: { name: meta.plugin.author }, plugins: entries }, null, 2) + '\n';
}

/** What an OpenCode plugin has to be: a module that adds each skill. It has no dependency and changes nothing else. */
const module = (id: string, skills: { name: string; description: string }[]) => `// Generated. Adds the skills in this package to OpenCode and does nothing else.
import fs from 'node:fs';
import path from 'node:path';

const skills = ${JSON.stringify(skills, null, 2)};

export default {
  id: ${JSON.stringify(id)},
  async setup(ctx) {
    await ctx.skill.transform((editor) => {
      for (const { name, description } of skills) {
        const file = path.join(import.meta.dirname, 'skills', name, 'SKILL.md');
        const content = fs.readFileSync(file, 'utf8').replace(/^---\\n[\\s\\S]*?\\n---\\n/, '');
        editor.add({ id: name, name, description, path: file, content });
      }
    });
  },
};
`;

/** One npm package for each plugin, named so that it can be published as it is. `outputs` holds the built `skills/`. */
export function openCodePackages(meta: Meta, outputs: ReadonlyMap<string, string>, stack: ReadonlySet<string>): Map<string, Buffer> {
  const index = JSON.parse(outputs.get('skills/index.json')!) as { skills: { name: string; description: string }[] };
  const out = new Map<string, Buffer>();
  for (const { name, description, skills } of plugins(
    meta,
    index.skills.map((s) => s.name),
    stack,
  )) {
    const id = `opencode-${name}`;
    const manifest = { name: id, version: meta.version, description, author: meta.plugin.author, ...(meta.license ? { license: meta.license } : {}), ...(meta.plugin.repository ? { repository: meta.plugin.repository } : {}), type: 'module', exports: { '.': './index.js' } };
    const listed = index.skills.filter((s) => skills.includes(s.name)).map((s) => ({ name: s.name, description: s.description }));
    const files = new Map([
      ['package/package.json', JSON.stringify(manifest, null, 2) + '\n'],
      ['package/index.js', module(id, listed)],
      ['package/README.md', `# ${id}\n\n${description}\n\nAn OpenCode plugin that adds these skills:\n\n${skills.map((s) => `- \`${s}\``).join('\n')}\n`],
    ]);
    for (const [rel, text] of outputs) if (skills.includes(rel.split('/')[1]!)) files.set(`package/${rel}`, text);
    // Every skill carries the terms; npm looks for them at the top.
    const terms = files.get(`package/skills/${skills[0]}/LICENSE`);
    if (terms) files.set('package/LICENSE', terms);
    out.set(`${id}-${meta.version}.tgz`, tgz(files));
  }
  return out;
}
