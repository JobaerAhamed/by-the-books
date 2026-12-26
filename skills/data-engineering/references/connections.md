# Connections run out, or requests wait for the database

**Which side is full?**

| Observation | Cause | Direction |
| --- | --- | --- |
| Database refuses new connections, instances were just added | The total exceeds the limit | Smaller pools, or a pooler in front. More instances make it worse |
| Requests time out waiting for the pool, database mostly idle | Connections held while doing something else, or leaked | Find what holds them |
| Many sessions open in a transaction and idle | Code waiting on a remote call or a user inside a transaction | Move the wait outside |
| Many active sessions, processor or disk saturated | Too much concurrent work, or slow statements | Fix the statements, reduce concurrency |
| Many sessions waiting on locks | One blocker | Find it. Pool size is irrelevant |

**The sum.** Add pool size times maximum instances, including the overlap of old and new instances during a deploy. Add workers, schedulers, migrations, dashboards and a few reserved for administrators. 40 instances with 20 each is 800, and a surge deploy may add half again. Keep the total below the limit at maximum scale, not at today's. Splitting one service into five multiplies pools in the same way.

**How many are useful?** Roughly throughput times hold time. 400 requests per second holding a connection for 20 ms need about 8. If each also waits 800 ms for a payment provider inside the transaction, the same traffic needs about 330. That is why holding a connection across an outbound call is the first thing to look for, and why shortening the hold does more than enlarging the pool. A database runs a limited number of statements in parallel, set by processors and storage. Beyond that, more connections lengthen each other's work. Raising the server limit costs memory and postpones the question.

**Defaults.**

- Explicit maximum per instance. Some libraries default to unlimited, others to a handful.
- A bounded wait for a connection, so that callers fail quickly and not all at once after a minute. If the pool is already exhausted, refuse with a reason before doing expensive work, but do not hold a connection while that work runs.
- A maximum connection age, so that failover and rebalancing take effect. Keep idle timeouts shorter than those of any proxy in between.
- A statement time limit below the time the caller has left. Without it, a client that gave up leaves its query running, retries, and now has two. Check that cancelling in the application cancels on the server. Give migrations and reports their own role with their own limits.
- A limit on time spent idle inside a transaction.
- Separate small pools (bulkheads) for background work and user requests if one can starve the other.

**Self-deadlock.** A request that holds one connection and asks the same pool for a second, for example to write an audit row outside the transaction, works in testing. With a pool of 10 and 10 concurrent requests, each holds one and waits for another. Pass the existing connection down, or use a separate pool.

**Outbound calls inside a transaction.** Default: read, close the transaction, call, then open a new one and write on the condition that nothing changed. When the call has an effect, such as a charge, first commit a pending record with an operation ID, pass that ID to the provider, and reconcile calls whose outcome or final write was lost. The exception is a call that is short, bounded by a strict timeout, and protected by a lock on purpose at low volume. Write that down.

**A shared pooler** helps when many small instances or functions each need a few connections. Functions that scale on demand also need a concurrency cap, or they overrun a database that cannot scale with them. If it hands out a connection per transaction, a client cannot rely on keeping the same server session. Session variables, advisory locks, listeners and temporary tables can stay on a backend and affect the next borrower, unless the pooler explicitly manages them. Use transaction-scoped settings and locks, a dedicated session for session-bound features, and check prepared statement support before switching modes.

**During an incident**, with the access and approval the task gives, or else as a recommendation to whoever has them, reduce the instance count or concurrency to fit and end sessions known to be abandoned, which rolls back their work. Then fix the hold time. Restarting everything at once makes every instance reconnect together.

**Verify.** In a test environment, load test at the maximum instance count, including a rolling deploy, and record total connections against the limit and the time spent waiting for one. Then make the slowest dependency hang: requests that do not use it should still get a connection.
