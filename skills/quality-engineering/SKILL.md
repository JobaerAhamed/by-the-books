---
name: quality-engineering
description: "Use this skill when deciding what to test or what proof is enough: flaky tests, tests that break on every refactor, bugs shipped despite green tests, mocks or a real database, snapshot updates, coverage targets, risky untested code, or a vague definition of done. Use it for regression tests, test cases, a general bug review and claims that work is verified. Not for test runner or pipeline setup."
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# Quality engineering

A test earns its keep by failing when the product is wrong and staying quiet when it is right. Read the change, the requirement behind it and the nearest existing tests first. Keep the project's test levels, fixtures and naming unless they cause the problem. Answer at the size of the request. Each arrow leads to the steps, limits and exceptions its line leaves out. Before you answer, open the one or two that match the case; skip them only for a quick question with little at stake.

## Rules that settle most arguments

1. **Test behavior, not implementation.** Assert what a caller can see: the result, then the state, then an outgoing call only when the call is the requirement, such as an email or a payment. Match the exact row or value, since "contains" also accepts a wrong one. → [what to assert](references/what-to-assert.md)
2. **Weigh what a test catches against what it costs.** Compare the time spent on setup, waiting and false alarms with the cost of shipping a fault the test would catch. Assert what a caller can see. Accept brittleness only in a temporary characterization test. → [test worth](references/test-worth.md)
3. **Spend by risk:** likelihood times damage. Name what stays untested. When a suite stops finding bugs, change the kind of check, not the count. A supervised one-off that writes no shared data may need no test. → [risk ranking](references/risk-ranking.md)
4. **See it fail.** A test never seen red may be unable to go red.
5. **Mix methods.** Tests, review and static analysis miss different defects. For a risky change use two that fail differently. → [how much proof](references/how-much-proof.md)

## Choose what to test

- **"Does this need a test?"** Say no in one line for a pure rename, comment or formatting change that the compiler or existing tests already cover.
- **Which level, or the suite is slow:** use the narrowest test in which the failure can happen. Logic runs in memory; queries and wiring need the real thing. Mostly plumbing? Prefer integration tests. → [test level](references/test-level.md)
- **Which inputs:** one value per equivalence class, each boundary and its neighbors, then empty, missing and malformed. → [input cases](references/input-cases.md)
- **The answer depends on earlier events:** cover each state and transition, a refused event, an interruption and the way out of every error state. → [state history](references/state-history.md)
- **A remote call can hang, lie, or act and lose its reply:** test what your code decides then, above all that a repeat does not repeat the effect. Use a local stand-in, never a live account. → [misbehaving peer](references/misbehaving-peer.md)
- **Big data, long runs, two at once:** test only what the system could not absorb. Always keep the double-submit check when the damage is permanent. → [volume and overlap](references/volume-and-overlap.md)
- **A parser, encoder or huge input space:** use property-based tests or fuzzing plus a few fixed examples. → [generated inputs](references/generated-inputs.md)
- **"Done" is vague:** turn it into a measurement, a scenario or a comparison, including one failure. Offer missing numbers as assumptions. → [acceptance criteria](references/acceptance-criteria.md)
- **A written plan is wanted:** scope, ranked risks and exclusions on a page or two. → [test plan](references/test-plan.md)
- **Starting from no tests:** begin with plain logic, unless a dangerous path is about to change. → [starting automation](references/starting-automation.md)

## Write them

- **Refactors turn tests red, or a file is all call checks:** move assertions to outcomes, and prove each new one can fail before deleting the old. → [what to assert](references/what-to-assert.md)
- **Mock or real:** run your own code for real, and your storage as a disposable instance. Replace what you cannot control at the outermost adapter, unless a house rule says otherwise. Keep one contract check against reality, because a mock keeps passing after the real service changes. → [real or stand-in](references/real-or-stand-in.md)
- **Expected values:** take them from the requirement or another independent source, never from the code's own output. Characterization tests of legacy behavior are the labeled exception. → [expected values](references/expected-values.md)
- **Snapshots:** read every difference before running an update command, then update only what an approved change explains. → [snapshots](references/snapshots.md)
- **Clock, randomness, waiting:** inject time and random values. Wait on a condition with a limit, not a fixed sleep. → [time and waiting](references/time-and-waiting.md)
- **Long or tangled tests:** one behavior per test, no shared data that a test changes, only the values that matter on show. → [test setup](references/test-setup.md)
- **Test before code:** follow the project's habit. → [test first](references/test-first.md)

## React to results

- **A test is flaky:** find the pattern before adding a retry, delay or skip: alone, repeated, on a busy machine, and shuffled where the runner supports it. → [flaky](references/flaky.md)
- **Retrying a test:** only if its job is to reach an outside system; bounded, on the unavailable error, and reported.
- **"It passed N times, so it is fixed":** evidence, not proof. At 1 in 20, 60 independent clean runs still happen by luck about 5% of the time; reused state or a quieter machine weakens even that. → [flaky](references/flaky.md)
- **A flaky test cannot be fixed now:** quarantine it with an owner, still running. If it guards money, access or data loss, first put a narrower deterministic check in the blocking suite. → [flaky](references/flaky.md)
- **A test went red, or looks pointless:** decide from the requirement whether code or test is wrong. No requirement found? Keep the test and report it, as it may record an old defect. Say which side you changed. → [red after change](references/red-after-change.md)
- **Untested code must change:** pin today's behavior with characterization tests where the change will show, then edit. Report odd behavior you find; do not quietly fix it. → [untested code](references/untested-code.md)
- **Fixing a bug:** first a test that fails for the reported reason, then the fix, then nearby values and copies of the pattern. In an outage, restore service first, with the incident owner's approval, and add the test before closing. → [bug fix](references/bug-fix.md)
- **A fix no test can reach:** write the manual steps, conditions and attempts before and after. → [bug fix](references/bug-fix.md)
- **Reporting a defect:** smallest reproduction plus impact. Remove secrets and personal data and send security holes privately. → [defect reports](references/defect-reports.md)
- **"Is this enough?"** Coverage shows what was never run, not what was checked. Meet a required percentage with real assertions, never by excluding files or adding empty tests. → [how much proof](references/how-much-proof.md)

## Check without running

- **Review by eye, or running reviews:** start from the requirement, keep the portion small and report what you read, not that it is correct. → [reading for defects](references/reading-for-defects.md)
- **Adding a linter or analyzer:** handle anything dangerous it already found, never trying a leaked secret to see whether it works. Then baseline the rest and block only new findings. → [static checks](references/static-checks.md)
- **Docs, examples and error messages ship too:** follow them as a new user would, on a disposable target, publishing or spending only when authorized. → [shipped docs](references/shipped-docs.md)

[Database tests](references/database-tests.md), only when the repository has a database. If a skill for this repository's language, framework, database or platform is installed, open it as well: it holds the version limits and the code this one leaves out.

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

- Before running anything that writes or sends, check which database, account and endpoint it hits. If you cannot tell that they are disposable, run only the in-memory tests and say so.
- Production data in tests needs permission and scrubbing.
- Describe a planted-defect check you may not run, and say it was not run.
- When you break code on purpose, undo exactly that edit and never discard uncommitted work.

## Finish

For a narrow question read one reference. For a larger job read those for its riskiest behaviors, plus expected values and how much proof.

Stop when each ranked risk has a check that can fail. Report the risks covered, what ran and its result, and what did not. Hand any product defect outside the task, with its reproduction, to whoever decides on it.
