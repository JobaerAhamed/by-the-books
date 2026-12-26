// Where each host reads skills. Every row cites the page its directories come
// from. This table, docs/guide/compatibility.md and adapter manifests are the
// only places that name a host. Nothing here ships in a skill.

export type Agent = {
  id: string;
  label: string;
  /** Relative to the project folder. */
  project: string;
  /** Relative to the home folder. */
  user: string;
  source: string;
  /** True when the only source is a third party, not the host's own documentation. */
  secondHand?: boolean;
};

export const CHECKED = '2026-12-24';

const INSTALLER_TABLE = 'https://github.com/vercel-labs/skills/blob/cf40f6eb937e8ec9212250622e95d59b276f6802/docs/agents.md';

export const AGENTS: Agent[] = [
  { id: 'shared', label: 'Shared convention', project: '.agents/skills', user: '.agents/skills', source: 'https://agentskills.io/client-implementation/adding-skills-support' },
  { id: 'claude-code', label: 'Claude Code', project: '.claude/skills', user: '.claude/skills', source: 'https://code.claude.com/docs/en/skills' },
  { id: 'codex', label: 'Codex', project: '.agents/skills', user: '.agents/skills', source: 'https://learn.chatgpt.com/docs/build-skills' },
  { id: 'cursor', label: 'Cursor', project: '.agents/skills', user: '.agents/skills', source: INSTALLER_TABLE, secondHand: true },
  { id: 'gemini-cli', label: 'Gemini CLI', project: '.gemini/skills', user: '.gemini/skills', source: 'https://geminicli.com/docs/cli/skills/' },
  { id: 'github-copilot', label: 'GitHub Copilot', project: '.github/skills', user: '.copilot/skills', source: 'https://docs.github.com/en/copilot/concepts/customizations/agent-skills' },
  { id: 'opencode', label: 'OpenCode', project: '.opencode/skills', user: '.config/opencode/skills', source: 'https://opencode.ai/docs/skills/' },
];
