<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/assets/readme-banner-dark.svg">
    <img alt="By the Books. Good engineering, written down for agents." src="docs/brand/assets/readme-banner-light.svg">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/JobaerAhamed/by-the-books/actions/workflows/verify.yml"><img alt="verify" src="https://github.com/JobaerAhamed/by-the-books/actions/workflows/verify.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-465160"></a>
  <a href="https://agentskills.io"><img alt="Agent Skills format" src="https://img.shields.io/badge/format-Agent%20Skills-465160"></a>
</p>

# By the Books

By the Books gives your coding agent written advice on engineering decisions, such as what to test or whether a retry is safe. Fourteen skills cover engineering in general and five cover specific technologies. Each skill is a folder of plain Markdown that the agent can open when a task calls for it.

You can read every skill on [the website](https://jobaerahamed.github.io/by-the-books/).

## Install

Run the installer in your project. It needs Node 22.20 or newer, and it asks which skills you want and where to put them.

```sh
npx skills add JobaerAhamed/by-the-books
```

To install a single skill, name it:

```sh
npx skills add JobaerAhamed/by-the-books --skill api-engineering
```

An agent does not always open a skill by itself. Add this line to the instructions your agent reads, usually `AGENTS.md`:

```text
Before you answer an engineering question or change code, open the installed skill that fits, then the reference it points to.
```

The installer is a third-party tool that sends usage data unless you set `DISABLE_TELEMETRY=1`. The [install guide](docs/guide/install.md) covers the other ways to install, and how to upgrade or remove the skills. The [compatibility page](docs/guide/compatibility.md) says where each agent looks for skills and what has been tried.

The collection is experimental. Until version 1.0, any release may change names or files.

## The skills

Every skill works on its own, so you can install all of them or only the ones you need.

### Decide what to build

| Skill | Reach for it when… |
| --- | --- |
| [`product-engineering`](skills/product-engineering/SKILL.md) | you are deciding whether something is worth building, or why nobody uses what shipped |
| [`ux-engineering`](skills/ux-engineering/SKILL.md) | people get stuck or give up on a form |
| [`domain-engineering`](skills/domain-engineering/SKILL.md) | a business rule keeps breaking, or one word means two things |

### Design the system

| Skill | Reach for it when… |
| --- | --- |
| [`systems-engineering`](skills/systems-engineering/SKILL.md) | you are choosing how to split, merge or connect services |
| [`data-engineering`](skills/data-engineering/SKILL.md) | stored data is wrong or slow, or a schema must change while the system is live |
| [`api-engineering`](skills/api-engineering/SKILL.md) | callers get duplicates, or a response changed and broke them |

### Write the code

| Skill | Reach for it when… |
| --- | --- |
| [`software-engineering`](skills/software-engineering/SKILL.md) | you have to change code you are afraid of, or chase a bug |
| [`frontend-engineering`](skills/frontend-engineering/SKILL.md) | the browser app shows stale data or feels slow |
| [`ai-engineering`](skills/ai-engineering/SKILL.md) | a feature built on a model makes things up, or got worse with no deploy |

### Ship it safely

| Skill | Reach for it when… |
| --- | --- |
| [`quality-engineering`](skills/quality-engineering/SKILL.md) | you are unsure what to test, or the tests pass while bugs still get out |
| [`security-engineering`](skills/security-engineering/SKILL.md) | someone could see or change what they should not, or a secret leaked |
| [`production-engineering`](skills/production-engineering/SKILL.md) | you are about to release, or something is already failing |

### Plan and lead

| Skill | Reach for it when… |
| --- | --- |
| [`delivery-planning`](skills/delivery-planning/SKILL.md) | work needs an order and an estimate, or is already late |
| [`engineering-leadership`](skills/engineering-leadership/SKILL.md) | you are handing work over, or have to settle a disagreement |

### Know your stack

The skills above apply to any language or framework. Install one of these only if your project uses that technology.

| Skill | Reach for it when… |
| --- | --- |
| [`react-engineering`](skills/react-engineering/SKILL.md) | you are changing or reviewing a React codebase, above all one with several teams |
| [`go-engineering`](skills/go-engineering/SKILL.md) | you are writing Go, or a Go service hangs or leaks |
| [`typescript-engineering`](skills/typescript-engineering/SKILL.md) | you are writing TypeScript, or the types say one thing and the data another |
| [`sql-engineering`](skills/sql-engineering/SKILL.md) | you are writing a query or migration for PostgreSQL or MySQL, or a query is slow or wrong |
| [`kubernetes-engineering`](skills/kubernetes-engineering/SKILL.md) | you are deploying to Kubernetes, or a pod misbehaves |

## What the agent reads

The agent reads a skill in steps, so a task uses only the parts it needs.

| Layer | When it loads | Rough cost |
| --- | --- | --- |
| Every name and description | Every session; some programs load the names alone | About 1,600 tokens in all, less for names alone |
| One skill's entry | When the agent opens it | About 1,100 to 2,400 tokens |
| One of 456 references | When the agent opens it, as the entry asks | Up to about 1,300 tokens each |

These are estimates from one tokenizer, which `pnpm run budget` prints. They were not measured inside an agent.

## Report a problem

If a skill gave your agent bad advice, please [open an issue](https://github.com/JobaerAhamed/by-the-books/issues/new/choose) with the prompt and the answer you got. Use the same page for a mistake in the documentation or a problem with the installer. Issues are public, so remove private code and personal data first. Security problems go through a private report, as the [security policy](SECURITY.md) describes.

## Contribute

[Contributing](CONTRIBUTING.md) explains how to change a skill and what gets merged. The skills are written in `src/` and `shared/`, and the build generates `skills/` from them. These commands set up a clone and run every check:

```sh
mise trust
mise run setup
pnpm run verify
```

The [documentation index](docs/README.md) leads to the rest, and the [changelog](CHANGELOG.md) lists what changed. Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md).

## License

The skills are released under the [MIT license](LICENSE), and every skill folder includes a copy of it.
