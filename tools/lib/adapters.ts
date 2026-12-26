// Plugins that hosts read from this repository. Generated, so that no name or
// description has a second home.
export const MARKETPLACE = '.claude-plugin/marketplace.json';

export type Plugin = { name: string; description: string; author: string };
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
