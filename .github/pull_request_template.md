<!-- The title becomes the commit on main and picks the next version, for example
     fix(installer): refuse a linked skill folder
     Mark a change that breaks something with ! before the colon. -->

## What changes for someone using a skill

<!-- One or two sentences. "Nothing, tooling only" is a fine answer. -->

## Proof, for a changed skill

<!-- The prompt, the answer before and the better answer. Redact all of it. -->

## Checks

- [ ] `pnpm run verify` passes

For a changed skill:

- [ ] I edited `src/` or `shared/`, ran `pnpm run build` and committed the regenerated `skills/`
- [ ] `pnpm run budget` shows no entry or reference grew without a reason given above
- [ ] A fix for bad advice adds a case under `evals/`
