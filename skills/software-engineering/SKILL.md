---
name: software-engineering
description: Use this skill when changing code that is tangled, unfamiliar or untested, when a feature does not fit, a refactor broke things, or a review asks to split, merge or generalize code. Use it to find why a bug happens, speed up a slow script, fix a race between threads, judge whether a fix is real, or decide how code should fail. Not for splitting services, public API contracts or live incidents.
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# Software engineering

Code costs what the next person must understand to change it safely. Read the lines to change, their callers and checks, and any uncommitted edits first. Written or enforced project rules win over this advice; a habit seen only in code is not yet a rule. Make the smallest clear, covered change and stop. Each arrow leads to the steps, limits and exceptions its line leaves out. Before you answer, open the one or two that match the case; skip them only for a quick question with little at stake.

## Rules that settle most arguments

1. **Plan the next change before restructuring.** Start where an edit could be missed. Before and after, compare what the maintainer must learn (cognitive load) and how many places one decision touches. Leave untidy code alone if the plan gets no easier or safer. → [complexity](references/complexity.md)
2. **Prefer deep modules,** where the caller learns little and is spared a whole design decision (information hiding). A stack of thin layers does the opposite. → [complexity](references/complexity.md)
3. **Small messes add up, and small diffs are still better.** Add no shortcut of your own. Leave the lines you touch a little clearer, as a separate step, though not in a hotfix.
4. **Keep one source for each fact.** Give a rate or limit one home from its first use, even if its value varies by date or place. Code that only looks alike stays apart; if you cannot tell yet, wait for a third case (rule of three).
5. **Fix the origin and fail loudly.** Origin out of reach? Contain it and say so. A broken assumption stops the affected work near its cause, or enters the defined safe state where the system must keep controlling something.

## Change code

- **The feature does not fit** (edits in several places, another flag in a crowded function): reshape first under a passing check (pin it if none), expected values unchanged, then add the behavior. Bolt it on instead for a live failure, disposable or rarely visited code, or an owner who wants the smallest diff, and say what you deferred. → [misfit change](references/misfit-change.md)
- **A refactor went red:** fix forward if you can name the cause. Otherwise save the affected work, untracked files included, somewhere private (no secrets or ignored files), then reverse only your own hunks and redo in smaller steps. Unsure whose an edit is? Ask. → [red step](references/red-step.md)
- **No useful tests:** record today's behavior, bugs included (characterization test), unless an existing check already shows the effect. Keep secrets and personal data out of the record. See it fail on a harmless break, then remove only that break. → [pin behavior](references/pin-behavior.md)
- **It will not run in a test:** use an existing seam, or open one with a mechanical edit that keeps behavior. Settle who now closes what is passed in. → [no harness](references/no-harness.md)
- **New logic in a long untested function:** put it in a tested function joined by one call (sprout), and check from the old entry point that it runs. Changing existing logic means pin, then edit in place. → [tangled function](references/tangled-function.md)
- **You cannot tell what it does:** check which store, account and endpoint it touches, then run it on synthetic or permitted, scrubbed input with outward effects stubbed; if you cannot tell that, read instead. Explore in a copy, never the user's tree. → [unreadable code](references/unreadable-code.md)
- **Odd or seemingly dead code:** learn why it exists before removing it (Chesterton's fence). Search misses reflection, configuration, scheduled jobs and outside users. No reason found means keep and report. → [odd code](references/odd-code.md)
- **Code you did not write by hand:** compare it with the request, read the whole diff and check its tests could fail. → [generated change](references/generated-change.md)
- **Rewrite from scratch?** Decide it apart from the current task. Improve in place unless the unit is small, specified and checkable against the old one. List what callers rely on before replacing anything. → [rewrite](references/rewrite.md)
- **Too many callers for one edit:** run old and new side by side, one calling the other, and move callers in checked batches. A few private callers take one edit. Delete the old only when search, plus usage data for dynamic or outside callers, shows none left. → [wide change](references/wide-change.md)

## Shape code

- **Too long, or split too far:** extract where a name lets a reader skip the body; keep together what must be read together. An enforced size rule wins. → [split or join](references/split-or-join.md)
- **Looks duplicated:** compare first, since a difference may be deliberate, and merge only what one decision would change together. → [duplicate code](references/duplicate-code.md)
- **How flexible:** build only today's need, with a signature named for the operation, not the caller's screen. Invest early in published interfaces, stored formats and committed second cases. → [how general](references/how-general.md)
- **Callers get it wrong:** remove ordering rules, bare flags and repeated setup, without hiding failures they need, splitting an atomic claim or silently defaulting something dangerous. → [awkward interface](references/awkward-interface.md)
- **Names and flow:** use the project's word, carry units and treat serialized names as contracts; flatten with early returns and named conditions, results and evaluation order unchanged. → [naming](references/naming.md) · [readable flow](references/readable-flow.md)

## Find faults

- **Cause unknown:** make it fail on demand, never against live data if the run writes, sends or charges. Narrow by halves and test a hypothesis that could be wrong. A trace that already shows why needs none of this. → [reproduce bug](references/reproduce-bug.md)
- **A bug is failing in production now:** restore service first, then diagnose.
- **Fails sometimes:** vary one condition in a disposable setup instead of rerunning the same loop. Still hidden? Log the facts that would separate your theories, without secrets or personal data, instead of rewriting on suspicion. → [intermittent bug](references/intermittent-bug.md)
- **Symptom gone:** explain why it failed and why it no longer does, and see the test fail without the fix in a scratch copy, or record before and after where no test is practical. → [fix proof](references/fix-proof.md)

## Survive failure and load

- **Something can fail:** make it a non-error where no caller would act on the difference; otherwise reject bad input at entry or pass the failure to where someone can act. → [failure policy](references/failure-policy.md)
- **Carrying on after a failed step:** only past truly optional work, and record it. Audit entries and required notices are not optional.
- **Numbers come out wrong:** fix unit, range and rounding rule before the code, with no money in binary floating point. Record today's results first, and tell the owner about data written under the old rule. → [numbers](references/numbers.md)
- **Where to validate:** convert outside data once at the edge (parse, don't validate). Keep checks at trust boundaries, on facts that change and before irreversible harm. Drop other inner checks once every entry path converts. → [input checks](references/input-checks.md)
- **Wrong results in parallel:** make check and update one protected operation, using the store's constraint or atomic update across instances. Hold no lock across a network call, and claim work before an outside effect. → [shared state](references/shared-state.md)
- **Starting work in the background:** say who stops it, how many run at once and who waits for it. Restart a silent worker only after the old one has ended and if repeating its work is harmless. → [background work](references/background-work.md)
- **It is slow:** measure a realistic run, remove work before tuning it, keep results identical. → [slow code](references/slow-code.md)

If a skill for this repository's language, framework, database or platform is installed, open it as well: it holds the version limits and the code this one leaves out.

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

A timeout means unknown, not failed, and finding no record proves nothing while the first attempt can still land. Repeat only if one of these holds: repeating is harmless; the receiver still deduplicates the same operation ID with the same arguments; or the first attempt can no longer take effect and the authoritative record, read after that point, shows nothing. Otherwise leave it pending until a definitive answer or a person settles it. Do not refund or undo it on a guess.

- Anything that writes, sends, charges or adds load needs a disposable target.
- Restoring a whole file, resetting, cleaning or a blanket stash can lose the user's uncommitted edits.
- Editing expected values, skipping tests or regenerating snapshots to get green turns a regression into the specification.
- A changed error, null or ordering is a behavior change. An empty result for a failed call reads as "nothing exists".

## Finish

For a module redesign, read complexity, misfit change, split or join and awkward interface, and pin behavior first.

Answer with the choice, its evidence and what would reverse it. Where permitted and safe, run the check that would fail if you are wrong. Report what ran and what did not, list other problems unfixed, and stop.
