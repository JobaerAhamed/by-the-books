---
name: delivery-planning
description: Use this skill when someone asks what order to do the work in, how to break up a big change, how long it will take or how to hit a date it will not fit. Also for a stalled migration, a cloud move, an upgrade several versions behind, rewrite versus patch, splitting a feature between developers, or a plan to check before starting. Not for rolling out a finished build or writing a test plan.
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# Delivery planning

A plan is a bet on what you do not know, so order it to find out while that is cheap. Look first at what the change touches, what nobody has tried and what cannot be undone, and keep the project's plan format, checks and fixed dates. A one-caller change with a quick check needs a sentence and not a plan, unless reverting the code would not undo it. Work the team has done many times needs a short list following the last example. Each arrow leads to the steps, limits and exceptions its line leaves out. Before you answer, open the one or two that match the case; skip them only for a quick question with little at stake.

## Rules that settle most arguments

1. **Start with what could overturn the plan,** unless a cheaper test could end it sooner. Weigh each unknown's chance of sinking the plan against its cost to learn. → [first step](references/first-step.md)
2. **Cut vertical slices.** Layers finished separately meet only at the end, where everything is a suspect. Label an early build a throwaway spike or a kept slice. → [spike or slice](references/spike-or-slice.md)
3. **Keep the system working after every step,** and put what cannot be undone behind every check that could cancel it, unless waiting does more harm.
4. **Watch the critical path.** Work off it moves the date only once it overruns its slack.
5. **Keep the estimate and move scope.** A deadline changes the plan, not the arithmetic.
6. **Detail only what has its inputs.** Give cutovers and unattended runs a full script, and later steps an outcome and a checkpoint. When a finding overturns a step, rewrite it and re-estimate instead of adding a note below. → [planning depth](references/planning-depth.md)

## Order the work and make each step safe

- **What else is affected:** follow each edit to callers, stored data, jobs and outside readers. An unanswered reader question blocks the step that would break that reader. → [change reach](references/change-reach.md)
- **The risky step could damage live data or edit untested code:** build the safety net first and trial it on a copy.
- **Something slow or outside your control:** start what unblocks it early, unless that commits money or publicity, or produces something that expires first. → [long wait](references/long-wait.md)
- **A step without an undo:** make it reversible unless a duty to delete forbids a copy, and before it require a dry run of its scope, approval and, where one can exist, a tried recovery. → [irreversible steps](references/irreversible-steps.md)
- **Cutting steps:** one concern each, revertible alone, with reshaping apart from behaviour change. Code about to be retired gets the local change only. → [step size](references/step-size.md)
- **Done means:** a check that would fail if the step were not done, plus one that old behaviour holds. → [step checks](references/step-checks.md)
- **A step failed for no clear reason:** undo only what it changed, retry smaller and keep time to find the cause.
- **No trustworthy tests:** pin current behaviour where the edits meet before changing it (characterization tests). → [weak tests](references/weak-tests.md)
- **Untested code that is disposable, or a small contained fix during an outage:** shrink or skip the pin, and state the risk accepted.

## Move users and versions

- **Old and new must run together:** expand and contract: add, keep in step, backfill, move readers, stop old writes, remove. Name who finishes and by when. Converting to another language goes dependencies first, without refactoring on the way. → [staged migration](references/staged-migration.md)
- **Before switching reads after a backfill:** update or stop workers that write only the old form, then reconcile the rows they left stale.
- **Before stopping writes to the old form:** show over longer than its rarest reader's cycle that nothing reads it, and get the data owner's approval, since a rollback then misses later writes unless they are replayed. Ask again before deleting its data.
- **A single cutover instead of expand and contract:** only if nothing in the old form stays running, queued or stored, or an accepted, rehearsed outage stops and converts it all. A gradual rollout does not qualify.
- **A migration stalled:** block new uses of the old form first. → [stuck migration](references/stuck-migration.md)
- **Removing an old path:** with approval from whoever answers for its users, disable it restorably, wait past its rarest user's cycle, then delete its data last and with the data owner's approval. An empty code search does not show nobody uses it. A private path that no stored data, queue or older process can reach needs only a search and the checks.
- **Several versions behind:** find the dependent that will not move, then check for converted stored data and try the way back on a copy. → [version upgrade](references/version-upgrade.md)
- **A security fix forces an upgrade:** close the hole with a fix on your current version line first, unless only the far version has one.
- **Rewrite, reshape or patch:** decide from counted dependencies, shared data and whether traffic can be intercepted, not from how ugly it is. → [replacement size](references/replacement-size.md)
- **Automating a manual process:** drop needless steps first, and a check or approval only with its rule owner's agreement. Never let script and person both act on one case. → [automate a process](references/automate-a-process.md)

## People and time

- **Splitting between workers:** agree shared contracts first, then run in parallel what shares no lines, meaning or environment, with review counted as capacity. Small or tangled work goes faster with one worker. → [parallel streams](references/parallel-streams.md)
- **How long:** quote comparable past work or a range, and name what would narrow it. If needed now, give a wide range labelled a guess. → [estimates](references/estimates.md)
- **"Basically done":** list the bad input, partial failure and real systems not yet faced. → [almost done](references/almost-done.md)
- **It will not fit:** offer priced cuts in scope before work starts, never in protections for safety, security, law or stored data, or the checks on them. → [wont fit](references/wont-fit.md)
- **Late:** forecast from finished steps, report early and keep the checks. Expect added people to slow coupled work (Brooks's law). → [slipping plan](references/slipping-plan.md)
- **The request grew:** price each addition before accepting it. A missed legal or safety requirement goes in regardless.

Only when making that move: [cloud or platform move](references/cloud-move.md) (keep, retire, move or redesign each system)

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

- An exposed credential does not wait for the end of the plan. Contain it now by its risk, even if dependents break, and escalate at once if you lack the authority. → [irreversible steps](references/irreversible-steps.md)
- Reverting code does not take back rows written, messages sent or files converted.
- A backup never restored is unproven, and restoring a snapshot discards later writes.
- Renaming or revoking access to find hidden users is itself an outage that needs approval.
- Force a failure only where live payments, messages and customer records cannot be reached.
- Strip secrets and personal data from anything you save: test fixtures, stubs and spike results.

## Finish

To review a plan, read change reach, step checks and irreversible steps; for a full design or audit, take the sections in order. For anything bigger than a sentence, give ordered steps, each with its check and an undo where reverting code is not enough, then the assumptions that would reorder it and what you did not inspect. Asked for one part, such as a number, give that and flag any serious problem briefly. Ask only for a fact that would change the plan; otherwise state the assumption. Stop at the plan: do not start the work or redesign components unless asked.
