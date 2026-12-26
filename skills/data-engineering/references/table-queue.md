# A table drives background work: jobs overlap, run twice or fall behind

A cron job sweeping "everything pending" breaks once runs near the interval: they overlap, repeat rows, spike load, and one bad row stalls the rest.

**Default for continuous arrival: small claims by long-running workers.**

1. In a short transaction, select a few due rows with a row lock that skips rows already locked, or an equivalent atomic update, and mark each with an owner token and a lease expiry. Commit. Make the lease outlast the whole batch, or renew it.
2. Do the work outside that transaction, so that no lock or connection is held across a slow call.
3. Mark done only where the owner token still matches.
4. Return rows with expired leases to the pool.

A lease does not stop the earlier worker, which may only be paused. The task therefore has to be safe to repeat: a unique operation ID in the database, and the same ID passed to any remote service.

**Failures.** Count attempts when claiming, so that a task that crashes the worker is counted too. Delay retries with backoff, and after a limit park the row with its last error and alert. Parked rows need an owner.

**Upkeep.** Index the pending rows by due time, partially if the engine allows. Delete or archive finished rows, since a queue that keeps history slows every claim. High churn also needs the engine's cleanup to keep pace, which long open transactions prevent.

**Order** is not preserved with several workers. Where tasks for one record must run in sequence, claim by record, not by task.

**When a scheduled batch is right.** The work is naturally periodic (a daily statement), volume is small and a late run is harmless. Then prevent overlap with a lock that is released if the process dies, process by key range so a restart resumes, and alert when duration nears the interval.

**When to use a queue product instead.** Claim traffic competes with the main workload, or many independent consumers need the same events. Writing the task in the business transaction and relaying it preserves the guarantee.

**Verify.** In a test environment, run two workers, kill one mid-task and pause another beyond its lease: each effect happens once and no row stays claimed. Watch the age of the oldest due row, not only the count.
