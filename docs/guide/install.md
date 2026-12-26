# Install

A skill is a folder of Markdown. Once it is installed it needs no runtime, account or network.

The collection is experimental: until version 1.0, any release may change names or files.

## One command

With Node 22.20 or newer, the open skills installer adds the skills to your project. It asks which ones and where.

```sh
npx skills add JobaerAhamed/by-the-books
```

For one skill, name it:

```sh
npx skills add JobaerAhamed/by-the-books --skill api-engineering
```

Add `-g` to install for your user instead of one project. The installer is a third-party tool that sends usage telemetry unless `DISABLE_TELEMETRY=1` or `DO_NOT_TRACK=1` is set.

## Tell your agent to use them

Add this line to the instructions your agent reads in your project, usually `AGENTS.md`. Some agents read a file of their own instead:

```text
Before you answer an engineering question or change code, open the installed skill that fits, then the reference it points to.
```

Larger models often open a skill without it and smaller ones rarely do.

## Other routes

Plugin commands differ by agent and are on the [compatibility page](compatibility.md#plugin-manifest).

With the GitHub CLI:

```sh
gh skill install JobaerAhamed/by-the-books --all
gh skill install JobaerAhamed/by-the-books api-engineering
```

Commands that read this repository from GitHub have been rehearsed from a local copy only. [Compatibility](compatibility.md) says which.

## From source

Clone the repository and use its own installer, or copy a `skills/<name>/` folder by hand. The examples install into `.agents/skills/` in your own project. Some agents read a different folder, listed in [compatibility](compatibility.md).

```sh
git clone https://github.com/JobaerAhamed/by-the-books
cd by-the-books && pnpm install --frozen-lockfile
cd ../your-project && node ../by-the-books/tools/btb.ts install api-engineering --dir .agents/skills
```

The clone needs Node 22.20 or newer and [pnpm](https://pnpm.io/installation). The installer takes its files from the clone and writes where you run it.

| Command or option | Does |
| --- | --- |
| `install <skill...>` or `install --all` | Copies skills, replacing an older copy whole |
| `uninstall <skill...>` or `uninstall --all` | Removes them |
| `installed` | Lists what is there as `current`, `older`, `modified` or `foreign` |
| `--dir <path>` | The skills directory to use |
| `--agent <name>` | Use a known agent's directory. Names are in [compatibility](compatibility.md) |
| `--global` | With `--agent`, use the directory under your home folder |
| `--dry-run` | Print what would change and change nothing |
| `--force` | Replace or remove a folder the installer would otherwise refuse |

The installer records what it wrote in `.by-the-books.json` inside the skills directory. It will not touch a folder it does not recognise: one you edited, one from another source, or an older version it did not install. Skill names are plain words, so another author's skill can carry the same name. `installed` shows it as `foreign`. `install` and `uninstall` refuse it, and `uninstall --all` leaves it even with `--force`. Naming it, or `install --all --force`, does replace it. It refuses a symbolic link on the way to the skills directory, and one in place of a skill folder, its `SKILL.md` or its `LICENSE`. Your project and home folders are trusted as they are, links included, and for a `--dir` outside both, so is the folder at the top of the file system, such as a linked `/tmp`. The check runs before the writing, so it does not guard against a link put there during a run. A refused run changes nothing.

An upgrade moves the old folder aside before the new one takes its place, and puts it back if that fails. A run that is killed midway can leave a hidden `.btb-` folder in the skills directory, holding the old or the new copy. Run the install again, then delete it.

## From a release archive

A release holds one archive per skill, one for the whole collection and `SHA256SUMS`. Each skill folder in them includes `LICENSE`. `pnpm run pack` builds the same files into `dist/`.

Verify first, in the folder that holds the archive and `SHA256SUMS`:

```sh
sha256sum -c --ignore-missing SHA256SUMS
```

Each archive you have must report `OK`. Then unpack one skill:

```sh
mkdir -p .agents/skills
unzip api-engineering-0.1.0.zip -d .agents/skills
```

The collection archive also holds `README.md` and `index.json` at its top level. Unpack it into an empty folder and copy the skill folders you want.

## Upgrade or remove

| You installed with | Upgrade | Remove |
| --- | --- | --- |
| The open skills installer | `npx skills update` | `npx skills remove api-engineering` |
| The repository installer | `git pull` in the clone, then the same `install` again | `uninstall` |
| An archive | Delete the old folder, then unpack | Delete the folder |

Do not unpack over an old folder, which can leave references the new version no longer has. The open installer's commands follow its documentation and have not been run against this project.

## Known gaps

- No release is published. The archive steps were run only on archives built locally.
- Commands that read from GitHub read its default branch.
- `sha256sum --ignore-missing` is the GNU form. The command for other systems is not verified.
- The repository installer was run on Linux only.
