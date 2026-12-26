# Existing users must move while the old form keeps working

When a change cannot land as one verified edit, introduce the replacement alongside the existing form, migrate its users in batches that each pass the project's checks, and delete the existing form only once usage data shows nothing still depends on it. A fresh search is enough only when every possible user, stored value and running process lies inside what was searched. Name who finishes the migration and by when, because an announcement alone moves nobody. A private form with a few users in one place takes a single edit instead.

This is expand and contract, also called parallel change. The outline is widely known. Plans go wrong in the middle, where the two forms can disagree.

**The failure to plan against.** A name is moving from an old column to a new one. The new release writes both. At 10:00 the backfill copies row 42. At 10:05 a worker still running the previous release updates row 42 in the old column only. At 11:00 readers switch to the new column and see the 10:00 value. A backfill that fills only empty rows will not repair it, because the row is no longer empty.

The same gap exists when the code lives in one repository. A single commit can change the provider and every caller together, but the processes still restart at different times, so a plan has to treat them as separate releases.

So list writers as carefully as readers, and order the steps like this:

1. **Inventory** readers, writers and stored copies, including jobs, scripts, other repositories and older releases still running.
2. **Add** the new form. Nothing uses it yet. Undo: remove it.
3. **Keep both in step.** All writers update both forms, or one form is authoritative and the other is derived from it. State which one wins on disagreement, and make a missed update detectable and repairable. Check: no writer that knows only the old form is left running.
4. **Backfill, then reconcile.** Count disagreements and repair them from the authoritative form, writing only if the source row has not changed since it was read, or a slow copy overwrites a newer value. Repeat until the count stays at the agreed level while live writes continue, and keep counting until step 6.
5. **Move readers in batches,** easiest first to prove the method, then one hard one early to learn the real cost. Undo: point them back.
6. **Stop writing the old form.** This is the quiet point of no return, so it needs the data owner's approval. From here, going back misses the writes made since unless they can be copied or replayed. Gate it on all readers having moved, shown by access records or a count of reads over a period longer than the rarest reader's cycle, and not only by the inventory from step 1.
7. **Remove** the old form once usage evidence shows it is idle. Where it holds data this has no undo and needs the data owner's approval too. An empty search is enough only when every user, stored value and running process is inside what was searched.

Each step should be shippable alone, with the system working if the plan pauses there.

**Give the middle an owner and a limit.** Steps 3 to 6 need somebody who moves the users or hands them ready changes. Notices alone leave the last users in place. Set a date at which someone named chooses between finishing and rolling back, since two live forms cost attention in every later change.

**When you cannot edit the consumers,** steps 5 to 7 become notice, a measured count per consumer and an end condition agreed with them. The old form stays until that condition is met. If their contract promises a period, the contract decides.

Inside one codebase, put an interface in front of the old implementation, build the new one behind it and switch callers over (branch by abstraction). For a service interface, prefer serving old and new from one running version. Two deployed versions side by side suit the hours of a rollout better than the weeks consumers need.

The same shape applies outside databases: a library interface with a forwarding function, a file format with a reader that accepts both, a configuration key with a fallback, a device protocol with a version byte.

**Use something simpler when the overlap costs more than it saves:**

- All users are inside one process or build artifact, and no stored data, queue or older running process uses the old form: make one edit.
- A short outage is acceptable and the data is small: schedule one cutover. Rehearse it on a copy, time it, stop writers, convert, compare counts, start, and keep the old copy until a set date. An internal tool with twelve users and a free Saturday does not need weeks of double writes.
- The old form is wrong or unsafe to keep serving: shorten the overlap and accept that some users will notice.
- The project has its own migration procedure: follow it, and use the sequence above to look for gaps.

Lock behaviour, batch sizes and statement syntax depend on the data store. The plan names them as things to establish, with a trial on a realistic copy.

## Converting a codebase to another language or type system

Get both languages building and shipping together before converting the first file. Convert modules that import nothing else from the project first, then work up to their importers, since a module converted before what it depends on gets converted twice. Treat a dependency cycle as one step, or break it in a separate change first. Do not refactor on the way: a conversion that also changes behaviour cannot be reviewed as either. List what is still unconverted, and each exemption, by name, in a file that may only shrink and that the build enforces. A small project converts in one change, and code due for deletion is left alone.

**Verify** by walking one record through the timeline with the oldest writer still running, then with a rollback after each step. At each point, name which form is correct and who can still read it.
