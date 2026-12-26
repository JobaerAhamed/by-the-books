# Evaluation cases

Each skill has a folder here with invented tasks. They are regression checks for the people who edit a skill: after a change, run the tasks again and look for an answer that got worse.

They are not evidence that a skill helps. Some use situations close to the skill's own examples, so a good answer to them proves little.

A change that fixes bad advice adds a case here, see [contributing](../CONTRIBUTING.md#show-that-it-helps).

Nothing runs the cases automatically. `pnpm run evals:lint` checks that the files are well formed and calls no model.

## Files

| File in `evals/<skill>/` | Holds |
| --- | --- |
| `cases.json` | The tasks the tested agent may see: `id`, `kind`, `prompt` and optional `setup` |
| `expected.json` | The answer key, by case id. Never show it to the tested agent |
| `results.json` | Optional records of runs a maintainer made by hand |

## Answer keys

Every case says whether the skill should open. An `expect` list means it should, and lists what the answer should do. `{ "avoid": true }` means it should stay closed. A case never has both. A `near-miss` is always `avoid`, a `collision` is either, and every other kind is `expect`. An answer may also add a `reject` list of text.

| Kind | Tests |
| --- | --- |
| direct | The decision asked in plain words |
| paraphrase | The same need without the skill's vocabulary |
| artifact | A diff, spec or file with a vague request |
| near-miss | Shared keywords, different subject. The skill should stay closed |
| unfamiliar-stack | A stack the guidance never names |
| constraint | An explicit project rule the answer must respect |
| conflict | A recommendation that competes with a stated pressure |
| collision | A task two skills could claim |

A skill that is not a draft needs at least 12 cases, at least one of every kind and at least 2 near misses. The lint warns when it has fewer than 10 distinct `avoid` cases.

## Recorded runs

A run in `results.json` counts toward `status: released` only while all three of its fingerprints match what it measured:

- `contentDigest` matches the skill's `contentDigest` in `skills/index.json`
- `casesDigest` is the SHA-256 of `cases.json`
- `expectedDigest` is the SHA-256 of `expected.json`

Change the skill, the cases or the key and the run stops counting. If any run in the file is malformed, the whole file is rejected. The tools check the numbers that were recorded and never observe a run.
