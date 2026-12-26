# A job deletes, overwrites or reconfigures in bulk

Give automation that deletes, overwrites or reconfigures a cap on change per run, a plausibility check, and a halt that only a person can clear. An empty target set means nothing to do. The halt is for an unusually large target set, an unexpectedly empty keep or in-use list, and a lookup that failed or returned part of its data, because each of those makes everything look deletable. Test with an empty keep list and with a target set far beyond the normal share: the job must stop and alert.

The empty set that must halt the job is an unexpectedly empty list of what is in use, since it makes everything look deletable. An empty target set means delete nothing, and alert if this job normally finds work.

## How these jobs destroy the wrong things

| Failure | What happens | Guard |
| --- | --- | --- |
| Lookup error read as absence | The system of record is down, returns an error or "not found", the job concludes that nothing is in use and deletes everything | Continue only on an explicit, complete, successful answer |
| Partial answer | The first page of a list is treated as the whole, so later items look orphaned | Require the end-of-list marker, and compare the count with the previous run |
| Stale view | A replica or cache lags, so a new item is not yet listed as used | Ignore items younger than the largest plausible lag, with a wide margin |
| Race after listing | An item is attached between the listing and the delete an hour later | Make the delete or overwrite atomic with a check of current eligibility and the reviewed version, or reserve the item so that its eligibility cannot change. A separate last-minute read only narrows the race. If the systems cannot coordinate, quarantine and reconcile before permanent removal |
| Wrong target | Test credentials or an empty variable expand to the production root | Print and check environment and scope. Refuse an empty prefix |
| Correct rule, wrong scale | A retention setting of 30 days is loaded as 3 | Compare with the usual share before starting |

## Order the work

1. Gather the full candidate set and the evidence for each item. Abort on any lookup failure.
2. Compare its size with an absolute cap and with a share of the total, set from what normal runs do.
3. Over the limit, stop before the first deletion and alert. Do not process the first hundred of a suspicious list. A cap that only truncates still deletes the wrong things, a hundred each night.
4. Mark items for deletion, or quarantine them. Let a retention window pass that is longer than it takes someone to notice.
5. Remove permanently in a separate run that rechecks the mark and, atomically with each delete or overwrite, that the item is still eligible. Pace it, so the job does not overload the store and a person has time to stop it.
6. Record what was removed, why, and how to restore it.

A stop that clears itself on the next schedule is no stop. A person looks, then releases that one run. When the large set is real, such as closing a big account, they approve that list. They do not raise the cap for good.

Make each action safe to repeat, so an interrupted run can resume. If the job's credentials can touch more than its scope, the checks in code are the only barrier, so narrow the credentials too.

## Deleting inputs after processing them

Before any original goes, know the full list of parts, have a success record from each, and compare the output with the source versions it was made from, by checksum or a reconciliation that fits the transform. A matching count is not enough: one record written twice hides one that is missing. Delete only the versions you verified, never one that has changed since. Merging results as they arrive is faster and fine for reports, but a partial merge looks like a finished one and must not trigger deletion.

## What does not replace the guards

- **A dry run.** It shows today's list. The dangerous night is the one when the lookup fails. It is still worth having for review of the rule.
- **Backups.** They cap the loss only if restoring that kind of item has been done, and restoring a million items may take days.
- **Replication.** It copies the deletion. Pair soft deletion and backups kept long enough to outlast a slow bug with an independent check that finds missing or corrupt data early.
- **Approval by habit.** Someone who clicks yes to a list of 40 every day will click yes to 40,000. Show the count against its usual range.

## Scale the effort

Only a job cleaning disposable files it created in its own isolated temporary directory may rely on a scope check alone. Keep the full guards for backups, customer files, durable outputs and anything another process may depend on. For a one-off manual cleanup, save the list, get the data owner's approval of it, delete from the list and not from a re-run query, skip any entry that no longer qualifies at delete time, and start with a handful. For regulated deletion with a deadline, an indefinite halt can itself be a breach, so the alert needs an owner who will answer before the deadline.

Changes that reconfigure a whole fleet belong here too. A scaling controller fed a half-copied inventory can turn off healthy servers in the time it takes to open the dashboard.

**Verify.** In a test environment with disposable data, run with each lookup returning an error, a timeout, an empty success and a truncated page: nothing is deleted and an alert fires. Run with a set ten times the usual: it stops before the first item and stays stopped on the next schedule. Restore one deleted item.
