# Troubleshooting

## The skill never opens

Check that the folder is where your agent looks, that the folder name equals `name` in `SKILL.md` and that `SKILL.md` sits directly inside it. Your agent's documentation says how to list installed skills and how to call one by name. Some agents do not show the model skill descriptions by default, see [compatibility](compatibility.md).

If the folder is right and the agent still does not open it, add [the line that tells it to](install.md#tell-your-agent-to-use-them).

## Check an installed folder

`validate` checks a By the Books package, not every Agent Skill. From a clone of this repository, after [setup](../../CONTRIBUTING.md#set-up):

```sh
node tools/btb.ts validate <skill-folder>
```

| Message code | Cause | Fix |
| --- | --- | --- |
| `skill-name` | The folder was renamed | Give the folder the name in `SKILL.md` |
| `broken-link` | A reference is missing | Remove the folder and install it again |
| `unreachable-reference` | An extra file is left from an older version | Remove the folder and install it again |
| `unexpected-file` | A file other than `SKILL.md`, `LICENSE` or `references/*.md` is inside | Move the file out |

## The installer refuses a folder

`refused` means the folder is not one the installer recognises. Read what is in it. Keep your edits elsewhere, then run the same command with `--force`, or remove the folder yourself.

## The checksum fails

Do not use the archive. Download it again. If `sha256sum` only reports missing files, add `--ignore-missing`.

## The agent gave bad advice because of a skill

[Open an issue](../../CONTRIBUTING.md#report-a-problem). Remove private data first.

## Short questions

**Does this work with my agent?** [Compatibility](compatibility.md) says where each one reads skills and what was tried.

**What does candidate mean?** The skill passes every deterministic check and has no recorded live run that meets the release gate. Every skill here is a candidate.

**Does a skill run code or send data?** No. A package holds Markdown only. See [the security policy](../../SECURITY.md).

**Do I have to install them all?** No. Each folder works alone.

**Can I edit my installed copy?** Yes, the license allows it. An upgrade replaces the folder, so keep your own notes elsewhere.

**What is the license?** [MIT](../../LICENSE). Each `SKILL.md` carries `license: MIT` and each skill folder holds a `LICENSE` file.
