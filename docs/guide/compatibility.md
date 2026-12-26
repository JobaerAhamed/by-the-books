# Compatibility

This page says where each agent is documented to read skills, and what this project has checked itself. `pnpm run test:install` tries six routes from a local copy into temporary folders, the plugin installs in Claude Code and Codex, `skills add`, `gh skill install`, and the repository installer and the two npm packages for OpenCode, and checks that every skill is loaded or listed. No model is asked to pick one, and nothing has been installed from the public repository.

## Skills directories

Sources were read on 2026-12-24.

| Agent | `--agent` | Project directory | User directory | Source | Installer writes there (unit tests) | Rehearsed on the real program |
| --- | --- | --- | --- | --- | --- | --- |
| Shared convention | `shared` | `.agents/skills/` | `~/.agents/skills/` | [format guide](https://agentskills.io/client-implementation/adding-skills-support) | yes | not tested |
| Claude Code | `claude-code` | `.claude/skills/` | `~/.claude/skills/` | [host docs](https://code.claude.com/docs/en/skills) | yes | 14 listed after a plugin install |
| Codex | `codex` | `.agents/skills/` | `~/.agents/skills/` | [host docs](https://learn.chatgpt.com/docs/build-skills) | yes | 14 listed after a plugin install |
| Cursor | `cursor` | `.agents/skills/` | `~/.agents/skills/` | [second hand](https://github.com/vercel-labs/skills/blob/cf40f6eb937e8ec9212250622e95d59b276f6802/docs/agents.md) | yes | not tested |
| Gemini CLI | `gemini-cli` | `.gemini/skills/` | `~/.gemini/skills/` | [host docs](https://geminicli.com/docs/cli/skills/) | yes | not tested |
| GitHub Copilot | `github-copilot` | `.github/skills/` | `~/.copilot/skills/` | [host docs](https://docs.github.com/en/copilot/concepts/customizations/agent-skills) | yes | not tested |
| OpenCode | `opencode` | `.opencode/skills/` | `~/.config/opencode/skills/` | [host docs](https://opencode.ai/docs/skills/) | yes | 14 listed after the repository installer |

Several hosts also read `.agents/skills/`. The table gives one directory per scope. For any other host, use `--dir <path>`.

## Third-party installer

[The open skills installer](https://github.com/vercel-labs/skills) documents that it installs from a GitHub repository and searches its `skills/` folder. Pointed at a local copy, `skills add` put all 14 in `.claude/skills/` and `.agents/skills/`, unchanged. Whether Cursor then loads them was not tried.

```sh
npx skills add JobaerAhamed/by-the-books --skill api-engineering
```

Its README says it sends anonymous usage telemetry, and that `DISABLE_TELEMETRY=1` or `DO_NOT_TRACK=1` turns telemetry and security-audit requests off. Its README also asks for Node 22.20 or newer. Read at commit `cf40f6e`.

## Plugin manifest

`.claude-plugin/marketplace.json` makes this repository a plugin marketplace with two plugins, for Claude Code and Codex. The build generates the file.

| Plugin | Holds |
| --- | --- |
| `by-the-books` | The disciplines, for any stack |
| `by-the-books-stack` | The [technology skills](../../README.md#know-your-stack), each for one stack |

Both point at the one built `skills/` folder. The host copies that whole folder for each plugin, about 2 MB, and loads only the skills the plugin lists.

```sh
claude plugin marketplace add JobaerAhamed/by-the-books
claude plugin install by-the-books@by-the-books
claude plugin install by-the-books-stack@by-the-books
```

```sh
codex plugin marketplace add JobaerAhamed/by-the-books
codex plugin add by-the-books@by-the-books
codex plugin add by-the-books-stack@by-the-books
```

The format follows [create a marketplace](https://code.claude.com/docs/en/plugins/create-marketplace) and the [marketplace reference](https://code.claude.com/docs/en/plugins/marketplace-reference). On 2026-12-25, `pnpm run test:install` installed both plugins with Claude Code 2.1.358 and Codex 0.180.0 from a local clone standing in for the remote address. In each program the first brought its 14 skills, the second its 5, and neither the other's. The commands have not been run against the published repository, and no model was asked to pick a skill. `claude plugin validate --strict .` passed with the first of those versions.

## GitHub CLI

`gh skill install --from-local --all` installed all 14 from a local copy with gh 2.103.3. Without `--from-local` it reads the published repository, which has not been tried.

## OpenCode

Skills copied by the repository installer were listed by an OpenCode 2.5.1 server.

It also has plugins, which are npm packages. `pnpm run pack` builds the same two, `opencode-by-the-books` and `opencode-by-the-books-stack`, as `dist/*.tgz`. **They are not on npm yet.** Once they are:

```sh
opencode plugin add opencode-by-the-books
opencode plugin add opencode-by-the-books-stack
```

Until then, unpack one and give its folder to `plugins` in `opencode.json`:

```sh
mkdir -p ~/opencode-stack && tar -xzf dist/opencode-by-the-books-stack-0.1.0.tgz -C ~/opencode-stack
```

```json
{ "plugins": ["~/opencode-stack/package"] }
```

Each was loaded alone from an unpacked folder on the same server and listed exactly its own skills. The module in it only adds the skills and has no dependency. No model was asked to open one or to read its references.

## Codex and skill descriptions

With Codex 0.180.0, the list of skills given to the model held each name and path and no description. Turning the flag off put the descriptions back. Observed on 2026-12-25 with the 14 folders in a project's `.agents/skills/`, a temporary home and no login:

```console
$ codex features list | grep omit_skill
omit_skill_descriptions                  stable             true
$ codex debug prompt-input hello
- api-engineering: (file: r1/api-engineering/SKILL.md)
$ codex -c features.omit_skill_descriptions=false debug prompt-input hello
- api-engineering: Use this skill when callers of an API get duplicate orders or charges, ... (file: ...)
```

The output is cut to one skill and taken out of its JSON. So with the default, expect the name alone to decide whether a skill opens, and call a skill by name when it matters. To change the default, set `omit_skill_descriptions = false` under `[features]` in the Codex configuration file. Whether this holds for other versions or models was not checked.

## Known gaps

- Cursor, Copilot and Gemini CLI were not tried.
- The Cursor row rests on the third-party installer's table. Its own documentation could not be read: the address redirects to another product's page.
- The format guide names `~/.agents/skills/` for the shared user directory. The third-party installer's `universal` entry names `~/.config/agents/skills/`. This project follows the guide.
- Settings that move a host's user directory, such as `XDG_CONFIG_HOME`, are not read by the installer. Use `--dir`.
- Through the plugin route a host may show each skill under the plugin name. Other hosts that read this marketplace file have not been tried.
- Plugin manifests for other hosts are not written, because their formats were not checked.
