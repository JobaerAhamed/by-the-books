# A signature, type or data shape has too many users to change in one edit

When a change cannot land as one verified edit, introduce the replacement alongside the existing form, migrate its users in batches that each pass the project's checks, and delete the existing form only once usage data shows nothing still depends on it. A fresh search is enough only when every possible user, stored value and running process lies inside what was searched. Name who finishes the migration and by when, because an announcement alone moves nobody. A private form with a few users in one place takes a single edit instead.

**Size the approach to the callers.**

| Situation | Approach |
| --- | --- |
| Private, a few users, compiler or search finds them all | One edit. Staging it leaves two forms for no benefit |
| Many users, all editable, mechanical transformation | A scripted rewrite, reviewed as a script plus a sample, submitted in batches |
| Many users needing judgment | Both forms side by side, callers moved by module |
| Swapping an implementation behind stable calls | Introduce an interface, put the old one behind it, then the new, then switch (branch by abstraction) |
| Data fields read and written everywhere | Route access through functions first, then change the storage behind them |
| Callers outside the repository | Keep the old form working. The removal policy is a contract question for its owner |

Running old and new together like this is expand and contract.

**Keep one source of behavior during the overlap.** Make one form a thin wrapper over the other. For a lookup that should return a result instead of throwing, write the new function, then let the old one call it and throw the same error type with the same message. Two independent bodies drift the first time someone fixes a bug in one.

**Find dependents that search will not show.** Someone will rely on anything they can observe once there are many users (Hyrum's law). Callers lean on things the signature does not state: a sorted order that happened to hold, matching on error text, a returned list they mutate, null versus missing, or a call being synchronous. Search for string matches on messages, sorts missing where order matters, and catch blocks naming the old error. Read a sample of callers from each package, because one team often shares one habit.

**Lean on the compiler with care.** Changing a declaration so that every use fails to build gives a reliable work list in a typed codebase. It misses reflection, templates, generated code, builds for other platforms and calls through an untyped value. It can also be fooled: if an inherited method or overload accepts the old arguments, those calls compile and silently go elsewhere. A new optional parameter hides every caller that should have supplied it, so make it required during the migration if they all need to decide.

**Finish it.** Whoever changes a shared interface moves the callers, since a date for others to migrate by rarely gets met. Prefer short branches merged at least daily, with unfinished work switched off, over one long migration branch. New uses of the old form appear while you migrate, so block them with a lint rule or build warning that fails for new code. Search again after merging the latest main branch, immediately before deletion. Renames collide with other people's open work in ways a merge reports as clean: a branch that adds a call to the old name merges without conflict and fails to build. Land renames quickly and in small batches.

**Upgrading a library** is the same problem with someone else's change. Upgrade little and often: skipped releases pile their breaks and hidden assumptions into one painful step. Move one major version at a time where the release notes allow, separate from features. Before each step, pin the behavior you use at your own call sites. A wrapper pays when the library appears in many places through a narrow set of calls or is likely to be replaced; around a framework that shapes the whole program, it only hides the documentation.

**Version numbers are the publisher's estimate.** A minor release can break you and a major one may not touch what you use, so read the changes and run your own checks. Code you control and can build and test together is easier to change than the same code split into separately versioned packages; weigh that before extracting a shared library.

**Without tests or types,** move the smallest package first and run it for real before scripting the rest.

Verify that each batch passes the project's checks alone, that old and new forms return the same result for success and failure, and that a fresh search on the merged branch, plus usage evidence where callers can be dynamic or external, finds no use at the step that deletes the old form.
