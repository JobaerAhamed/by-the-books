# How will anyone know a step is done?

Write two observations beside each step before work starts: one that shows the new thing is true, and one that shows existing behaviour still holds. Each is a command, a query, a measurement or a named inspection with an expected result.

**A check is worth having if it would fail when the step was not done.** Where practical, run it beforehand and watch it fail. "All tests pass" was true yesterday too. It says something about regressions and nothing about whether the new behaviour exists.

| Step says | Weak check | What it misses | Better |
| --- | --- | --- | --- |
| Move data to the new column | The script finished | Skipped, truncated or later-changed rows | Count rows where old and new disagree; expect zero, and explain exceptions |
| Add caching | Responses are faster | Stale results after a write, one user's data shown to another | Hit rate under real keys, plus write then read, plus two users |
| Switch to the new client | Unit tests pass | Tests replace the client with a double | One real call in a test environment, including a refused one |
| Restructure | Tests pass | Code no test reaches | Tests unmodified, plus equal output for a sample of real inputs |
| Remove the old path | It compiles | Callers outside the build | Zero observed uses over a period longer than the rarest user's cycle |
| Add an index or tune a query | It was created | The planner ignores it | The real query's plan and time at production size |
| Improve error handling | Code review | Paths nobody has triggered | Force the failure in a test environment and look at what the user and the log receive |

**Place the check where the step is.** A check that only runs at final integration lets five steps pile up behind a mistake. If the full check needs parts that do not exist yet, find a narrower one that runs now, such as a contract example, a recorded response or a manual call, and keep the full one for later. State the difference, because a passed narrow check is easily reported as the full one.

**Move each check as early as it can run.** Static analysis, review and pre-merge checks are imperfect layers, and together they catch what one late gate lets through.

**Match the check to the kind of step.**

- Exploration: the question is answered and written down.
- Document or decision: a named person has agreed.
- Operational change: the reading that should move has moved, and the one that should not has held for a stated time.
- Visual or tactile result: somebody looks, using a listed set of states.

**Say what a failed check does.** For most steps it means stop, go back and retry smaller. Before an irreversible step it cancels the step. If the plan would carry on regardless of the result, drop the check or change the plan.

**Do not trade checks for time quietly.** If a check is dropped, record what is now unknown. Also watch for a check that gets easier during the work: deleted tests, a raised threshold, a skipped suite. Compare the number of tests run before and after.

For a routine step with an established project check, name the command and move on. Two sentences of ceremony around a two-second test help nobody.

**Verify** by taking the step you are most confident in and describing a plausible way it could be wrong while its check still passes. If one comes to mind in under a minute, strengthen the check or note the gap.
