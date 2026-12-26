# Strange, ugly or apparently dead code sits next to the task

**First find out why it is there** (Chesterton's fence). A guard that looks pointless often records a past failure. Search the history of those lines, going past formatting and file-move commits, then the change discussion, tests, callers and any issue number. A refund function that returns early for zero-yen amounts looks redundant until history shows that zero-value rows crashed a ledger export.

| What you learned | Do this |
| --- | --- |
| It still guards something real | Keep it, pin it with a test, and record the reason beside it |
| Its reason is gone (retired client, fixed upstream bug) | Remove it as its own step, citing the evidence |
| No reason found | Keep it, say so, and name who or what could settle it |
| It is plainly a bug | Report it. Fix it when that is the task or the owner agrees, since callers may depend on the result |

Not finding a reason is weak evidence that none exists. The burden falls on removal when the consequence would be silent, and is light when a compiler error or test would show it at once.

**Is it dead?** A text search that finds no caller misses reflection, names built from strings, dependency-injection and route registration, templates, configuration, scheduled jobs, serialized type names and consumers outside the repository. Production usage data helps when its window covers the rarest legitimate use: thirty quiet days say nothing about a year-end job. Code after an unconditional return, or a private symbol in a language without dynamic lookup, usually needs none of this, though a hoisted function declared after a return is still live. Once the evidence holds, delete instead of commenting out, because version control keeps the old text. A disabled feature flag is a decision someone still owns, so ask before removing its branch.

Code that nothing needs is worth deleting, since every line is future upkeep.

**How much to clean.** Default to the lines the task makes you read or change. Ugly code behind a working interface costs nothing until someone must understand it, while each drive-by edit adds risk and review work. The default widens when the request is itself a cleanup, when the mess blocks the change, or when a small local fix would stop the next reader stumbling where you did. It narrows to nothing near a release, in code you do not own, or in files other people have open work on, where a rename creates conflicts for them.

A request to clean up authorizes structure changes, not behavior changes. If simplifying a condition alters any outcome, even an apparently wrong one, raise it separately. Watch the edits that look neutral and are not:

- merging two conditions, which changes how often a call with side effects runs
- replacing a loose comparison with a strict one
- reordering checks that return different errors
- replacing a loop with a library call that treats empty, duplicate or null items differently

**When you keep something odd,** leave a comment with the reason and the condition for removal, for example "drop when the 2.x export format is retired". A comment describing what the code does will not stop the next person deleting it.

Verify that every removal cites evidence stronger than "looks unused", every changed file traces to the request, and the preserved oddity has a test that fails when it is taken out.
