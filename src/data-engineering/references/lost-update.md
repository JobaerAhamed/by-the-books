# Lost update: one save silently overwrites another

**How it fails.** Stock is 10. A reads 10, B reads 10, A writes 9, B writes 9. Two units are sold and one is recorded, with no error. The screen version is slower: two agents open a ticket at 10:00, one saves a new priority at 10:05, the other saves the whole form at 10:06 and restores the old priority. A transaction around each save does not help, because each save is valid on its own.

**Choose by where the new value comes from.**

1. **It can be computed from the stored value** (counter, balance, stock). Do it in one statement that also tests the rule: subtract 1 where stock is at least 1. Zero rows affected means refused. This also suits heavy contention, where a version check would make most callers fail and retry.
2. **It needs application logic within one short request.** Lock the row, read it, decide, write, commit. Or read a version and make the write conditional on it. Prefer the lock when conflicts are common, the version when they are rare.
3. **A person or another system holds the data between read and write.** Send the version out with the record and require it back. Zero rows affected is a conflict to return to the caller. Reloading the row and applying the save anyway recreates the bug behind a version column.
4. **It is a state change** (pending to approved). Put the expected current state in the condition. The state then acts as the version, and a late "set to pending" cannot undo an approval.

A lock held while a form is open is a poor default: it holds a connection, and it stays when the user goes to lunch. If the business wants check-out and check-in, store it as a visible claim with an owner and an expiry, and keep the version check underneath, because the claim can expire while its holder is still working.

**Shrink the conflict first.** Saving only the changed fields lets edits to different fields coexist. That is safe only when the fields are independent. If discount and total must agree, two field-level saves can each be valid and jointly wrong, so keep one version for the group.

**Details that go wrong.**

- A timestamp works as a version only if two updates cannot share a value. Second-level precision fails. An integer that the write itself increments is simpler.
- Object mappers often write every column of a loaded object. Check the SQL they send, and whether bulk updates and raw statements skip the version check.
- Some drivers report rows matched and others rows changed. Test what "zero" means before using it to signal a conflict.
- Engines differ on lost-update detection. At "repeatable read" one engine aborts the second writer and another lets it overwrite. Do not rely on detection you have not tested.
- Merging automatically suits additive data such as tags or comments. For prose, prices or permissions, show both versions.

**A worker with an expired lease.** A job takes a lock with a 30 second expiry, stalls for 40 seconds, then writes. Another worker already holds the lock, so both have written. Checking the lock just before writing leaves the same gap. Let the lock hand out an increasing number, have the new holder record it on the data before reading, and reject, in the writing statement, a write carrying a lower one. A data version does the same job only if taking over the lease also advances it. Release the lock only if it still carries your token, in one atomic step, or a slow holder frees the next one's lock.

**When none of this is needed.** Append-only rows, a field with one writer by construction, and preferences where the last choice is the desired one. Say which of these applies.

**Verify.** On test data, load the record twice, save the first copy, save the second. The second must be refused and the first save must survive. For the computed form, run 50 parallel decrements against a stock of 20 and expect 20 successes and a final value of 0.
