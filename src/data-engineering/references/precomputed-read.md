# A figure is too expensive to compute on every read

A dashboard total, a comment count, a leaderboard. First check that an index or a narrower time range does not already meet the target, since a stored result adds something to keep correct. A cache, an index or a stored view pays at write time so that reads cost less. Building each reader's view as data arrives (fan-out on write) keeps reads cheap until one author has millions of followers. Merge those few in at read time. Then ask two questions: how old may the figure be, and what changes can alter it after the fact?

| Allowed age | Form | Main cost |
| --- | --- | --- |
| Minutes or more | Summary table or materialised view refreshed on a schedule | Old between refreshes, and silently older when a refresh fails |
| Must match the detail rows at commit | Update the summary in the same transaction as the detail | Each write pays, and a popular row becomes a queue |
| Computable from the same row | A generated column | Limited to that row |
| Fresh, but history is settled | Stored closed periods plus a live sum over the current one | Two code paths, and a rule for late changes |

Put a materialised view in the first row unless the engine documents that it maintains views at commit. Many refresh only when told to.

**The hot row.** With one row per day, every order placed today updates the same row, and each transaction holds it until commit. At 10 ms from that update to commit, the ceiling is about 100 orders per second for the entire shop. Update the summary as the last statement, split it into a few slots that are summed on read, or append small deltas that a job folds in. The job adds and removes them in one transaction and removes exactly the rows it summed, claimed by ID or returned by the delete.

**Late and corrective changes.** An order from Monday is refunded on Thursday. A job that only processes "yesterday" never repairs Monday. Decide what figure the business wants (Monday reduced, or a Thursday negative) and recompute a trailing window, or the periods whose rows changed (overlap the window, since a late commit carries an earlier timestamp). Recompute and replace a period instead of adding to it, so that a rerun gives the same answer.

**Store parts that combine.** Averages, percentages and distinct counts do not add up across days or stores. Keep the sum and the count, and compute the average on read. For distinct users over a month, keep the user and day pairs or a mergeable sketch, not daily distinct totals. State the time zone that defines a day, because changing it later means rebuilding.

**Refreshing safely.** Build the new contents beside the old and swap, or replace the affected periods in one transaction (an upsert alone leaves a period whose rows are all gone), so readers do not meet an empty table. Prevent two refreshes from overlapping. If a refresh takes four minutes and runs every five, plan the incremental form now. Store an "as of" time with the result, show it where staleness matters, and alert when it exceeds the bound.

**Maintaining in the write path.** Find every writer: application, imports, manual corrections, cascaded deletes. A trigger covers only the operations the engine fires it for, which may leave out cascades or bulk loads, and hides work from people reading the code, while application code is visible but misses the script. Whichever you choose, recount from the detail on a schedule and report differences. Drift that is quietly corrected hides a bug.

**Counters on parent rows** (comments_count) follow the same rules. Change them with an increment inside the statement, not by reading and saving. If the number only has to look plausible, a periodic recount is simpler than exact upkeep.

**When not to.** Few rows, few readers, or a figure that must be explained line by line to an auditor. Compute those from the detail.

**Verify.** On test data, rebuild the summary from the detail and compare it with the live one, both from one snapshot. Then backdate a change, delete a detail row, rerun the refresh twice and compare again. Measure the read on production-sized data, and write throughput with parallel writers on one summary row.
