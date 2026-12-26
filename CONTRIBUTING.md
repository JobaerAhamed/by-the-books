# Contributing

The most useful contribution is a prompt where a skill made an answer worse, or stayed closed when it should have helped.

## Report a problem

[Open an issue](https://github.com/JobaerAhamed/by-the-books/issues/new/choose) and pick the form: bad advice, the wrong skill opening, a tooling bug, a documentation or website problem, a suggested improvement, or a conduct concern.

**Redact before you post.** Issues and pull requests are public. Remove customer and personal data, credentials and tokens, private code, repository and host names and confidential decisions. A synthetic prompt that reproduces the problem is best. Report security problems privately, as [the security policy](SECURITY.md) says.

## Set up

Git and [mise](https://mise.jdx.dev/installing-mise.html), then:

```sh
mise trust
mise run setup
pnpm run verify
```

`setup` installs Node, pnpm and [gitleaks](https://github.com/gitleaks/gitleaks) at the versions the repository pins, then the dependencies, and it turns on the git hooks. `verify` runs every deterministic check and calls no model. The hooks look for secrets, repair lint and format in the files you commit, check the commit message and verify before a push. Without mise you need Node 22.20 or newer and the pnpm version that `packageManager` in `package.json` names, and the commands are `pnpm install --frozen-lockfile` and `pnpm run hooks`.

| Command | Does |
| --- | --- |
| `pnpm run build` | Regenerates `skills/`, the plugin manifest and the local `site/` |
| `pnpm run budget` | Shows what every skill costs in context |
| `pnpm run fix` | Repairs lint and format |
| `pnpm run verify` | Everything that must pass |

## Your first contribution

Pick one of these. Each one is small. Its command checks the structure, not whether the advice is right.

1. Make a confusing reference clearer: edit `src/<skill>/references/<name>.md`, run `pnpm run build`, commit both.
2. Turn bad advice you met into a regression case: add the task to `evals/<skill>/cases.json` and its key to `expected.json`, run `pnpm run evals:lint`. The pull request still shows the answers, see [show that it helps](#show-that-it-helps).
3. Fix a page that is wrong or an install step that failed: edit it under `docs/`, run `pnpm run docs`.

Small tasks that suit a first change carry the label `good first issue`: <https://github.com/JobaerAhamed/by-the-books/labels/good%20first%20issue>. When none is open, any of the three above is welcome.

## Name the change

Commits follow [conventional commits](https://www.conventionalcommits.org/). Pull requests are squash merged, so **the pull request title is the commit on `main`**, and the next version is worked out from it.

```text
feat(api-engineering): add a rule for a reused request key
fix(installer): refuse a linked skill folder
docs: explain how to roll back a release
refactor(tools)!: rename the package index fields
```

The types are `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore` and `revert`. The scope is optional: a skill's name, or `skills`, `shared`, `evals`, `tools`, `installer`, `release`, `site`, `docs`, `ci`, `hooks`, `deps` or `deps-dev`. Add `!`, or a `BREAKING CHANGE:` footer, when something a user relies on stops working.

A changed skill is `feat` when the advice to act on changed or grew and `fix` when it was corrected. `docs` is for pages about the repository, which release nothing.

## Fix a skill

1. Edit `src/<skill>/` or `shared/principles/`. `skills/` is generated.
2. Run `pnpm run build`, then `pnpm run budget` to see what the change costs every user.
3. Run `pnpm run verify` and commit the sources with the regenerated `skills/`.

A rule that can affect data, money, access, availability or an outside system needs a counterexample.

### Show that it helps

Nothing runs the eval cases automatically, so the pull request carries the proof:

1. The prompt, synthetic or redacted.
2. The answer before your change.
3. The better answer with it.

When your change fixes bad advice, also add a regression case: the task in `evals/<skill>/cases.json` and its key in `expected.json`. A good case fails before your change.

## What gets merged

- A sharper rule, a missing exception, a correction, or a cut that loses nothing.
- An eval case that exposes a real failure.
- Tooling that removes a class of mistake and comes with a failing fixture.

## What does not

- Advice a capable model already follows unprompted. It costs tokens and changes nothing.
- Text or examples copied or closely paraphrased from someone else's work, or that work named as authority.
- A study figure nobody can check. A new figure in a skill names its study beside it.
- Vendor-specific workflow in shipped text, a skill that requires another, or a required service.
- A new skill without the owner's decision. The set is in [the catalog](shared/catalog.json): disciplines, and technology skills beside them.
- A reference about one technology inside a discipline. It belongs in that technology's skill.

A substantial change starts with an issue that says what it is for. The changelog is drafted from commit subjects. Add a line under `Unreleased` in [the changelog](CHANGELOG.md) only for what a subject cannot say, such as what a user should do differently.

Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md).
