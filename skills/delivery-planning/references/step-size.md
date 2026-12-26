# How should the work be cut into steps?

A useful step holds one concern, leaves the system working and can be taken back without taking anything else with it. A quick test is whether one sentence describes it without "and".

**Order by who needs whom, and note that the order flips.**

| Change | Order |
| --- | --- |
| Add something | Provider first, then the callers that use it |
| Remove something | Callers first, then the provider |
| Alter something in use | Add the new form, move callers, remove the old |

A plan that lists a live caller first in an addition has a broken state between two steps. Join them, reorder, or ship the caller switched off.

**Shrink or grow by feedback.**

- Smaller when the check is weak, the stakes are high, the code is unfamiliar, or changes are produced faster than somebody can read them.
- Larger when the edit is mechanical and of one kind. A tool-driven rename across 300 files (a codemod) is one concern, provided no hand edits are mixed in and the rename has its own check. When it cannot land at once, or would hold others up, generate it in batches that each pass the checks.
- When the full check takes an hour, tiny steps each waiting for it are impractical. Give each step a quick local check, run the slow one on every few, and commit separately so a failure can be narrowed down by halving.

A small diff is not evidence of a safe one. A one-line change to a default, a timeout or a comparison gets the same check as a large one.

**Separate reshaping from behaviour.** If the change does not fit the present structure, plan one step that moves code without altering any test expectation, then a second that changes behaviour with its own tests. Mixed together, a failing test cannot say which half caused it, and a reviewer cannot see the ten lines that matter inside four hundred that moved. Then ask what the reshaping costs:

- Hours: it is part of this work.
- Days: it needs its own estimate, its own steps and the requester's agreement.
- The code is about to be retired, is disposable, or an urgent fix is needed: make the local change without reshaping. Record the leftover only if somebody will act on it.
- The structure already fits: skip it.

**Keep performance tuning out of the reshaping.** Restructure first without chasing speed, then measure with a profiler and tune what it points to, as separate steps. Well-shaped code is easier to tune and guesses about hot spots are often wrong. The order reverses where timing is part of correctness, as in hard real-time control, or where the structure chosen decides whether the target can be met at all: there the budget is a check on every step.

**Plan for the step that fails.** Commit each step once its check passes, so there is a state to return to. If a step fails and the reason is clear, fix it. If it is not clear, return to that state, undoing only the changes this step made and leaving other people's uncommitted work alone, then retry smaller. If the failure survives the return, first rule out something the step left behind, such as written data, a cache, a queued message or an installed package. Then look at the environment, the data or an earlier step.

Going back is not the fix. Someone still has to find the cause, so a plan with an integration nobody has tried keeps capacity for that, and a plan with none should say that any surprise moves the date or the scope.

**Write each step as a change to a named part.** "Update the About page" hides the questions of scope, conflicts and ownership. "Add a compact variant to the button component, unused until the page adopts it" answers them and ships on its own.

**Do most reshaping inside feature and fix work.** A scheduled cleanup project should be the exception.

**Keep unrelated fixes out.** Something odd found along the way becomes its own step or a reported item. Folded in, it cannot be undone separately, and it may be behaviour somebody relies on.

In stacks without version control, such as controllers, spreadsheets or configuration consoles, "take back" means a saved export of the previous state and a tried way to load it. Plan the export as part of the step.

**Verify** by picking a step in the middle and imagining the work stops there for a month. The system should run, and somebody else should be able to tell what is finished. Then ask what reverting that step alone would also remove.
