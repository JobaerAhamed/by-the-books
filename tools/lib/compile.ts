// Compiles skill packages in memory and checks the text that ships. Nothing here
// calls a model or the network.
import crypto from 'node:crypto';
import { marketplace, MARKETPLACE } from './adapters.ts';
import { COLLECTION, namesSkill, posix } from './project.ts';
import type { Issue, Project, Skill, Status } from './project.ts';
import { countTokens, localLinks, normalize, TOKENIZER, yamlScalar } from './text.ts';

/**
 * Budgets. Discovery is small, the entry has a guideline
 * and a hard stop at the format's own recommendation, and knowledge in
 * references is unlimited. A large reference only draws a question: does it
 * still answer one thing? Tokens are estimates.
 */
export const LIMITS = { descriptionMax: 400, entryGuide: 3000, entryMax: 5000, referenceAsk: 4000 };

const INCLUDE = /^\{\{principle:([^}]*)\}\}$/;

type FileStat = { path: string; tokens: number; sha256: string };
type SkillReport = {
  name: string;
  status: Status;
  description: string;
  entryTokens: number;
  references: FileStat[];
  largestLoadTokens: number;
  /** Changes with every byte that ships. The installer recognises an installed copy by it. */
  digest: string;
  /** The same without the version stamp, so that evidence outlives a version bump. */
  contentDigest: string;
  bundleTokens: number;
  principles: string[];
};
export type Compiled = {
  /** Everything under skills/. */
  outputs: Map<string, string>;
  /** Manifests that hosts read, outside skills/. Never a skill: not packed, copied or installed. */
  adapters: Map<string, string>;
  reports: SkillReport[];
  issues: Issue[];
};

const sha256 = (text: string) => crypto.createHash('sha256').update(text).digest('hex');

/** The package digest. `files` holds SKILL.md first, then references sorted by name. */
export const packageDigest = (files: [string, string | Buffer][]): string =>
  crypto
    .createHash('sha256')
    .update(files.map(([rel, content]) => `${rel}\n${crypto.createHash('sha256').update(content).digest('hex')}\n`).join(''))
    .digest('hex');

export const VENDOR = /\b(claude|anthropic|codex|openai|chatgpt|copilot|gemini|opencode|windsurf)\b/i;
const PRIVATE = /\.btb\b|private notes/i;

/** Checks text that will ship: no vendor workflow, private pointers, sibling skills, citations or leftovers. */
export function lintShipped(file: string, text: string, own: string, project: Pick<Project, 'catalog' | 'principles'>): Issue[] {
  const issues: Issue[] = [];
  const err = (code: string, message: string, fix: string) => issues.push({ level: 'error', code, file, message, fix });
  const vendor = VENDOR.exec(text);
  if (vendor) err('vendor-term', `mentions "${vendor[0]}"`, 'shipped guidance stays host-neutral');
  const priv = PRIVATE.exec(text);
  if (priv) err('private-pointer', `contains a private pointer "${priv[0]}"`, 'take it out: a skill stands on its own');
  for (const id of Object.keys(project.catalog)) if (id !== own && namesSkill(text, id)) err('sibling-skill', `names ${id}`, 'a package must work alone, describe the boundary in words');
  for (const p of project.principles.values())
    for (const source of p.sources) {
      const title = source.split(',')[0]!.trim();
      if (/\s/.test(title) && title.length > 8 && !/^(original|general)/i.test(title) && text.toLowerCase().includes(title.toLowerCase())) err('source-in-output', `cites "${title}"`, 'ship the guidance, not the citation');
    }
  if (text.includes('{{') || text.includes('<!--')) err('leftover-markup', 'contains unresolved template markup or an HTML comment', 'resolve or delete it');
  return issues;
}

function expand(text: string, file: string, skill: Skill, project: Project, issues: Issue[], used: Set<string>): string {
  return text
    .split('\n')
    .map((line) => {
      const id = INCLUDE.exec(line.trim())?.[1];
      if (id === undefined) return line;
      const p = project.principles.get(id);
      if (!p) {
        issues.push({ level: 'error', code: 'missing-principle', file, message: `includes unknown principle "${id}"`, fix: `create shared/principles/${id}.md or fix the ID` });
        return '';
      }
      if (p.status === 'draft' && skill.status !== 'draft') issues.push({ level: 'error', code: 'draft-principle', file, message: `${skill.status} skill includes draft principle "${id}"`, fix: 'review the principle first' });
      used.add(id);
      return p.body.trimEnd();
    })
    .join('\n');
}

/** Compiles every skill in memory. Drafts are validated but only candidates and releases are emitted. */
export function compile(project: Project): Compiled {
  const issues = [...project.issues];
  const outputs = new Map<string, string>();
  const reports: SkillReport[] = [];
  const consumed = new Set<string>();
  const push = (level: Issue['level'], code: string, file: string, message: string, fix?: string) => issues.push({ level, code, file, message, ...(fix ? { fix } : {}) });

  for (const skill of project.skills) {
    const entryFile = posix(skill.dir, 'skill.template.md');
    const used = new Set<string>();
    const d = skill.description;
    if (!d) push('error', 'description', entryFile, 'description is required');
    if (/[\u0000-\u001f\u007f\u0085\u2028\u2029]/.test(d)) push('error', 'description', entryFile, 'description contains a line break or control character', 'keep it to one plain line');
    else if (d.length > LIMITS.descriptionMax) push('error', 'description', entryFile, `description is ${d.length} characters, limit ${LIMITS.descriptionMax} on one line`, 'state the decision and its trigger phrases, cut the rest');

    const front = `---\nname: ${skill.name}\ndescription: ${yamlScalar(d)}\n${project.license ? `license: ${project.license}\n` : ''}metadata:\n  collection: ${COLLECTION}\n  version: ${JSON.stringify(project.version)}\n---\n\n`;
    const entry = normalize(front + expand(skill.entry, entryFile, skill, project, issues, used));
    const built = new Map<string, string>([['SKILL.md', entry]]);
    for (const [rel, text] of skill.references) built.set(rel, normalize(expand(text, posix(skill.dir, rel), skill, project, issues, used)));

    const linked = new Set(localLinks(entry));
    for (const target of linked) if (!built.has(target)) push('error', 'broken-link', entryFile, `links to ${target}, which this skill does not contain`, 'references live at references/<name>.md inside the same skill');
    for (const [rel, text] of built) {
      const srcFile = rel === 'SKILL.md' ? entryFile : posix(skill.dir, rel);
      if (rel !== 'SKILL.md') {
        if (!linked.has(rel)) push('error', 'unreachable-reference', srcFile, 'the entry never links to this reference', 'link it from a trigger in skill.template.md or delete it');
        if (localLinks(text).length) push('error', 'nested-reference', srcFile, 'references must not link to other local files', 'keep references one level deep');
        if (!/^# \S/.test(text)) push('error', 'reference-title', srcFile, 'a reference starts with one "# " heading naming its decision');
      }
      issues.push(...lintShipped(srcFile, text, skill.name, project));
      if (/\bTODO\b/.test(text)) push(skill.status === 'draft' ? 'warn' : 'error', 'todo', srcFile, 'contains TODO', 'finish the guidance before promotion');
    }

    const references: FileStat[] = [...built].filter(([rel]) => rel !== 'SKILL.md').map(([rel, text]) => ({ path: rel, tokens: countTokens(text), sha256: sha256(text) }));
    const entryTokens = countTokens(entry);
    if (entryTokens > LIMITS.entryMax) push('error', 'entry-budget', entryFile, `entry is ${entryTokens} tokens, limit ${LIMITS.entryMax}`, 'move procedure and detail to references');
    else if (entryTokens > LIMITS.entryGuide) push('warn', 'entry-budget', entryFile, `entry is ${entryTokens} tokens, guideline ${LIMITS.entryGuide}`, 'every activation pays for the entry. Keep defaults, reversal conditions and gotchas, move the rest');
    for (const r of references) if (r.tokens > LIMITS.referenceAsk) push('warn', 'reference-scope', posix(skill.dir, r.path), `reference is ${r.tokens} tokens and loads whole when opened`, 'no size limit applies. Check that it answers one question, and split it if a reader could need half');
    if (skill.entry.trim().length < 40) push('error', 'empty-entry', entryFile, 'the entry has no usable guidance');

    for (const id of used) consumed.add(id);
    reports.push({
      name: skill.name,
      status: skill.status,
      description: d,
      entryTokens,
      references,
      largestLoadTokens: entryTokens + Math.max(0, ...references.map((r) => r.tokens)),
      digest: packageDigest([...built]),
      contentDigest: packageDigest([...built].map(([rel, text]) => [rel, rel === 'SKILL.md' ? text.replace(/^  version: .*\n/m, '') : text])),
      bundleTokens: entryTokens + references.reduce((n, r) => n + r.tokens, 0),
      principles: [...used].sort(),
    });
    if (skill.status !== 'draft') {
      for (const [rel, text] of built) outputs.set(posix('skills', skill.name, rel), text);
      // A folder that is copied alone takes its terms with it. Not part of the digests or the index.
      if (project.licenseText !== null) outputs.set(posix('skills', skill.name, 'LICENSE'), project.licenseText);
    }
  }

  const descriptions = new Map<string, string>();
  for (const s of project.skills) {
    if (s.description && descriptions.has(s.description)) push('error', 'duplicate-description', s.dir, `same description as ${descriptions.get(s.description)}`);
    descriptions.set(s.description, s.name);
  }
  for (const p of project.principles.values()) if (p.status === 'reviewed' && !consumed.has(p.id)) push('warn', 'orphan-principle', p.file, 'reviewed but no skill includes it');

  const shipped = reports.filter((r) => r.status !== 'draft');
  const index = {
    // Shape of this file for consumers.
    schemaVersion: 1,
    version: project.version,
    tokenizer: TOKENIZER,
    skills: shipped.map((r) => ({
      name: r.name,
      description: r.description,
      status: r.status,
      digest: r.digest,
      contentDigest: r.contentDigest,
      files: [{ path: 'SKILL.md', tokens: r.entryTokens, sha256: sha256(outputs.get(posix('skills', r.name, 'SKILL.md'))!) }, ...r.references],
    })),
  };
  outputs.set('skills/index.json', JSON.stringify(index, null, 2) + '\n');
  const rows = shipped.map((r) => `| [${r.name}](${r.name}/SKILL.md) | ${r.description.replace(/\|/g, '\\|')} | ${r.entryTokens} | ${r.references.length} | ${r.largestLoadTokens} |`);
  outputs.set(
    'skills/README.md',
    normalize(
      [
        '# Skills',
        '',
        'Each folder here is one skill: a `SKILL.md` with the main guidance, a `references/` folder of notes it opens when a task needs them, and the license. A skill works on its own, so take only the ones you want.',
        '',
        'To install one by hand, copy its whole folder into the folder your agent reads skills from, such as `.agents/skills/` in a project. The [install guide](https://github.com/JobaerAhamed/by-the-books/blob/main/docs/guide/install.md) has commands that do it for you.',
        '',
        '| Skill | When to use it | Main file tokens | References | With the largest reference |',
        '| --- | --- | ---: | ---: | ---: |',
        ...rows,
        '',
        'Tokens measure how much of the model context a skill takes up. "Main file tokens" is read when the skill opens. "With the largest reference" adds the biggest single note, and a task that opens several notes reads more. These are estimates from a pinned tokenizer, not observed consumption in any particular agent.',
        '',
        `Version ${project.version}.${project.version.startsWith('0.') ? ' The collection is experimental, and the version number names the package, not its quality.' : ''} These files are generated from \`src/\` and \`shared/\` by \`pnpm run build\`, so change the sources, not the files here.`,
      ].join('\n'),
    ),
  );
  const adapters = new Map<string, string>();
  if (project.plugin)
    adapters.set(
      MARKETPLACE,
      marketplace(
        { ...project, plugin: project.plugin },
        shipped.map((r) => r.name),
        project.stack,
      ),
    );
  return { outputs, adapters, reports, issues };
}
