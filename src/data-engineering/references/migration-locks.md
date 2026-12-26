# Will this migration block the application?

Two separate questions: how long the statement holds its lock, and how long it waits to get it. The second one causes outages on tables that seem too small to matter.

**The queue.** A settings table has 40 rows. A report opened a transaction an hour ago and read it. The migration asks for an exclusive lock and waits for the report. On an engine that queues lock requests, every later query on that table now waits behind the migration, including plain reads. At 300 requests per second a connection pool of 100 is gone in under a second, and unrelated pages fail. The migration itself would have taken 5 ms.

So on any table with traffic:

1. Set a lock wait limit for the migration session, shorter than the time your connection pool can absorb the queue, for statements whose waiting makes others queue. An online index build may wait for old transactions without blocking ordinary traffic, so check the engine and give it a longer limit. For a single catalogue change, failing leaves nothing behind, while waiting blocks everyone. An online index build or a script whose statements commit one by one can leave partial work, so check for it and finish or undo it before retrying.
2. Retry a few times with pauses, and only then look for the blocker.
3. Before starting, list transactions older than a few seconds that touch the table, including idle ones left open by a client. End one only if you know what it is and are authorised to, since its work is rolled back.
4. Put each heavily locking statement in its own transaction. In a script that alters five tables in one transaction, the first lock is held until the last statement ends.
5. Order matters across tables: a migration locking A then B, against an application locking B then A, deadlocks.

**How long the lock is held** depends on what the engine has to do:

| Work | Typical examples | Approach |
| --- | --- | --- |
| Catalogue change only | Add an optional column, rename, drop a column | Short, so only the wait matters |
| Read every row | Validate a foreign key, a check or not null | Add it unvalidated so that new rows are checked, then validate in a separate step with a weaker lock, if the engine offers that |
| Build an index | Any new index | Online or concurrent build. Slower, and it can fail and leave an unusable index to remove |
| Rewrite the table | Many type changes, some defaults, some column drops | New column and backfill, or a tool that copies the table and switches |

Which statement falls in which row depends on the engine and its version. Look it up for the version that runs in production. If the engine lets you state the expected algorithm or lock level, state it, so that the statement fails instead of quietly choosing the slow form.

A rewrite needs free disk for a second copy, writes a large volume of log and can put replicas far behind. An operation that is online on the primary may still stall replicas when they replay it.

**Copy-and-switch tools** keep the table writable by copying rows and tracking changes. Check foreign keys, triggers, disk space and how the final switch gets its brief lock, since that switch can meet the same queue.

**When it fails halfway.** If the engine rolls back schema changes with the transaction, a failure is clean. If each statement commits by itself, a script failing at statement 3 leaves 1 and 2 applied and the tool recording neither or a failed run. There, use one change per file. Online index builds usually cannot run in a transaction, so check how the migration tool is told that.

**Timeouts.** Migrations often need a longer statement limit than the application, while the lock wait should be shorter. Set both explicitly in the script instead of inheriting them.

**When none of this is needed.** The application is stopped and no other session is connected. Confirm that second part: reports and replication are easily forgotten.

**Verify.** On a production-sized copy with simulated traffic, open a transaction that reads the table and leave it idle, then run the migration. It should give up within its limit, and ordinary queries should keep working. Then run it without the blocker, and record its duration, the lock it took and the replica lag.
