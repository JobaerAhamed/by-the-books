# A refactoring step broke things: go back or fix forward

**Look before choosing.** Run one failing test and read it. Fourteen red tests often share one cause, such as an unregistered module or a moved import. Also check whether they were red before you began, in a separate checkout and not by stashing. A new checkout lacks uncommitted edits, so a green result there means little unless you apply those that were present when you started.

| Evidence | Choice |
| --- | --- |
| You can name the cause and the correction is mechanical | Fix it, rerun |
| A deliberate declaration change makes the compiler list every call site | Expected red. Work through the list |
| Tests fail because they reach into names or internals you moved | Update that wiring, keep every expected value |
| Cause unclear, or a second fix has exposed a third failure | Go back and take smaller steps |
| The last good state is far behind and the work since is valuable | Save it, then halve your own diff until the breaking part stands alone |

Fixing forward without a known cause stacks guesses. Each patch changes what the next failure means, and the diff grows past what anyone can review.

**Going back without destroying someone's work.** Uncommitted edits have no history to return from, so treat this as a data-loss operation.

1. Compare the working tree with what it held when you started. Changes may belong to the user even inside a file you edited. If you cannot tell whose a hunk is, ask.
2. Preserve the affected staged, unstaged and untracked work first, in an approved private location with appropriate permissions that the reversal cannot reach. An ordinary diff omits untracked files, and needs a binary option for binary ones. Do not sweep up unrelated secrets, ignored files or customer data: untracked files can be credentials, local databases or exports. If ownership or safe storage is unclear, stop and ask.
3. Reverse only your own hunks, by hand or by applying a patch of those hunks in reverse. In a file with mixed edits, restoring the whole file from version control erases the user's lines too. A blanket reset, clean or stash reaches everything in the tree.
4. Confirm the user's edits are still there, then run the checks and confirm the starting result is back.

**Redo it in smaller steps.** One step is one kind of change. A structural step leaves expected values alone; renamed symbols, moved imports and call sites are its only test edits. A behavioral step adds or changes expectations. Moving validation out of a service can be: copy the function to its new home, have the old one call it, move callers one at a time, delete the old one. Each stop is usable, and a failure points at one edit.

Save a restore point after each passing step. A commit works where you are allowed to commit; otherwise keep a numbered patch in that same private location. When the suite takes minutes, run the few tests nearest the edit at each step and the full suite at each restore point. When nothing fast exists, build a narrow check before continuing.

**Tests are evidence.** A structural step that seems to require a new expected value has changed behavior, or the test was tied to internals. Find out which. Deleting, skipping or loosening it hides the answer. Scan the diff for removed tests and assertions as well as for changed code, since bulk or generated edits can drop them quietly.

Verify that the check result matches the state you started from, that a comparison with the saved copy shows the user's edits intact, and that the redone work contains no step mixing moved code with a changed expectation.
