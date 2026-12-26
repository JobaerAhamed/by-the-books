# Working on this repository

Rules for any coding agent. [Contributing](CONTRIBUTING.md) has setup and what gets merged, and the [documentation index](docs/README.md) picks one page for your task. Read that page, not the whole tree.

- Edit sources: `src/`, `shared/`, `tools/`, `docs/`. Never edit `skills/`, the plugin manifest or `site/` by hand; `pnpm run build` writes them.
- Check `git status` first and leave other people's changes alone.
- Keep advice portable. Stack-specific detail goes in its own reference, and shipped text names no vendor or agent product.
- Keep private notes, credentials and personal data out of version control, build inputs and packages.
- Write commit messages and pull request titles as [contributing](CONTRIBUTING.md#name-the-change) says; `tools/commits.ts` checks them.
- Run `pnpm run verify` before you hand over. Report what ran, what failed and what you did not check.
- Do not claim anything was tested without the command that shows it.
- Do not publish, tag, release or change repository settings unless the owner asks.

## By task

| Task | Read |
| --- | --- |
| Write or fix a skill | [Fix a skill](CONTRIBUTING.md#fix-a-skill), then its entry in `shared/catalog.json` |
| Add or change a host | [Compatibility](docs/guide/compatibility.md), then `tools/lib/agents.ts` and `tools/lib/adapters.ts` |

## When pages disagree

Current owner instructions govern the task. Examples and external critiques are proposals. If files conflict, keep completed work, name the conflict and fix it at the authoritative source before widening the scope.

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.
