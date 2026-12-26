# About to delete or overwrite many rows

Give automation that deletes, overwrites or reconfigures a cap on change per run, a plausibility check, and a halt that only a person can clear. An empty target set means nothing to do. The halt is for an unusually large target set, an unexpectedly empty keep or in-use list, and a lookup that failed or returned part of its data, because each of those makes everything look deletable. Test with an empty keep list and with a target set far beyond the normal share: the job must stop and alert.

**Before running anything**, establish what the job does when its input is wrong. The usual disaster is a selection expressed as "everything not in this list", where the list came from a call that failed, timed out, returned one page of ten or used another environment's configuration.

- An empty list can match every row or be a syntax error, depending on how the query is built.
- A list containing null makes SQL `NOT IN` match nothing, so the job quietly stops working.
- A partial list deletes the accounts on the missing pages and passes an "is it empty" check. Compare with the expected size, and require an explicit end-of-list signal.
- A helper that turns errors into an empty result removes the evidence. Check success separately from content.

Prefer a positive reason to delete: a row marked closed on a date, by a system that knows. Absence from someone else's list is weak evidence, so require it on several runs in a row before acting.

**Sequence for a script or job.**

1. Select the target keys into a table, with the reason and the run ID. Report the count and a sample, delete nothing. Make that the script's default, so that deleting needs an explicit flag and a forgotten option is harmless.
2. Compare the count with the expectation and with previous runs. Before the first live run, and again whenever the condition changes or the count is above the cap, stop until the data's owner approves the condition, count and sample and confirms that nothing selected is on hold. A legitimate first run over years of backlog will exceed the cap: raise the cap for that run explicitly.
3. Trace what else goes: cascades, triggers, files, search entries, rows in other services that hold the ID.
4. Unless policy requires immediate erasure, copy the rows and dependents that will vanish to a holding table with an expiry. One transaction alone does not make the copy match: in it, lock the target rows in a mode that also blocks new children, then either lock the dependents and copy before deleting, or delete dependents and targets explicitly and keep what the deletes return, since cascaded rows are usually not returned. Check that they can be put back.
5. Delete by key in batches, repeating the condition in the delete itself: `id in batch and status is still closed`. A row reopened after step 1 then survives. A separate read just before deleting only narrows the race. Where eligibility depends on other rows or another system, lock or reserve the item so that it cannot change during deletion, or quarantine and reconcile before removing it permanently.
6. Record selected, deleted and skipped counts. Stop when a batch deviates.

**Removing originals after a parallel copy or transform.** "Enough partitions finished" is not a condition for deletion. Know the full list of parts in advance and fix the source versions, require a success record from each part, verify the destination against those versions by checksum or a reconciliation that fits the transform (a matching count is not enough), and delete only the verified versions, never one that has changed since. A part that never started reports no error.

**Pace.** A large statement can hold locks, generate substantial replication traffic and make cancellation or recovery expensive. Measure forward and rollback costs on representative data for the actual engine, then size batches from observed lock time, load and replica lag, with a short transaction each. Space often returns to the table and not to the disk. If most rows go, copying the keepers to a new table and switching is faster, but writes made during the copy have to be handled. For expiring data by age, partition by time and drop whole partitions. That avoids deleting row by row but still needs a lock, and its cost depends on the engine, indexes and references, so measure it. It reaches rows by their period, so check that a partition contains nothing on hold.

**A statement typed by hand.** Write it as a select first. Then begin a transaction, run the change with the same condition, read the affected count, compare, and commit or roll back promptly, since the locks are held while you think. Check which environment the prompt is in. Some clients commit automatically, and some engines commit on schema statements, so confirm that rollback works before trusting it.

**Bulk updates** need the same care, plus the old value: store key, old value and new value, so that the reverse is a script and not a restore. Make the statement safe to run twice. "Increase by 10%" is not, unless each processed row is recorded.

**Schedule.** Prevent two runs from overlapping. If a run is missed, the next one has twice the work, which should not trip the cap without a person understanding why. Skipping a run is normally safer than doubling one.

**When fewer steps are enough.** The job removes only its own temporary rows, or data that can be regenerated. Batching and a limit still protect the database.

**Verify.** In a test environment, feed the job an empty keep list, a failed call, a list at 10% of normal size and a target set far above the cap: each time it deletes nothing and alerts. Then delete a small set, restore it from the holding table, and compare.
