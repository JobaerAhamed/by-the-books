# Could size, repetition or two things at once break this

Twelve-row fixtures and one caller at a time hide a family of defects. They also tempt people into load testing everything. First name the failure the system could not absorb, then write the one check that would show it.

| Suspicion | Evidence in the code | Check |
| --- | --- | --- |
| Grows with input | Reads a whole file or table into a list, no limit on a query, a query inside a loop | One run at the largest real size or a stated multiple |
| Grows with use | Opens, registers, caches or subscribes with no matching release | Repeat the operation and compare a resource count |
| Grows with age | Logs, history or tokens nobody deletes | Age the data, run the purge, count what remains |
| Two at once | Read then write of shared state, check then insert, a file or key with a fixed name | Force the overlap |

**Size.** Assert on something that scales, not on elapsed time: peak memory, number of queries, rows fetched. "Importing 200,000 rows issues no more than 210 statements" is stable on a slow machine, while "under 3 seconds" is not. Compare two sizes when no absolute limit exists. For a list or page, one query per row (N+1) is the finding, even though it grows only tenfold for ten times the rows. Where the code works in batches, the count should grow with the number of batches. For work or time, growth clearly faster than the input is the finding. Generate the data in the test rather than committing a large file. Take the size from production counts, and state the assumption if you cannot see them. Finding maximum throughput is a separate job.

**Repetition.** Warm up first, since caches and pools fill legitimately. Then compare the count of open handles, connections, listeners or live objects at two points well apart, both past any cache or pool limit. A steady count is fine, while growth in proportion points to a leak. Include the failing path, because the release is often missing only when an error is thrown.

**Overlap.** Starting many threads and hoping is a weak check. Take a balance of 100 and two withdrawals of 80:

1. A reads 100 and pauses.
2. B reads 100, approves, writes 20.
3. A resumes, approves on its old value, writes 20.

Both were approved and the balance shows only one. Make this order happen with a barrier or a hook at the point between the read and the write, then assert the rule: one approved, one refused, balance 20. Assert the outcome of the pair, not who won.

Forcing has a trap: after the fix, a lock may prevent both from reaching the barrier, and the test hangs. Bound the wait. A second call that started but could not proceed until the first finished is an acceptable result if both then complete and the rule holds. A timeout alone proves neither.

If no pause point exists, run the pair many times against the real store with separate connections and report it as probabilistic. A race detector or thread checker is worth running where the language has one. It reports unsynchronized memory access that did occur in the run, and it says nothing about a correct-looking read followed by a stale database write.

**When to skip.** Bounded data, few users, one instance and a result that can be regenerated: say "not tested for volume or overlap because the report covers about 200 rows" and stop. Revisit when any of those facts changes. Keep the overlap check even at low traffic if the damage cannot be undone and the trigger is a double click or a retried job, because those do not need traffic.

**Before running it,** confirm the target is disposable. A repetition test against a shared environment can fill a disk, exhaust a quota or send a thousand messages.

**Verify.** Run the check against the version without the limit, release or lock and see it fail. A volume or overlap test that has only been seen green has shown nothing about its own sensitivity.
