# MySQL with InnoDB: what do its isolation levels and locks actually protect?

The default is repeatable read, but it does not protect a read followed by a write: a plain `SELECT` reads a snapshot while `UPDATE`, `DELETE` and locking reads work on the latest committed rows. This describes 8.x. MariaDB and managed variants differ, so treat each line as a question for their manual, and read the version from the project's configuration.

## Where this bites

**Lost updates are silent.** Two transactions read stock 10 and both write 9. Neither fails. The second reports zero changed rows only because the value was already 9, and code that ignores the count sees success. Compute in the statement (`SET n = n - 1 WHERE id = 1 AND n >= 1`), lock with `FOR UPDATE` before reading, or check a version column.

**The snapshot starts at the first plain read.** To protect a set rule, make `SELECT ... FOR UPDATE` on the parent the first statement in every writer. A plain read before it, even of an unrelated table and even one issued by a framework, fixes the snapshot, and a later plain count misses rows committed while you waited. Make the count a locking read too (`FOR SHARE`), or run the transaction at read committed.

**Locking an empty range.** `FOR UPDATE` on a slot with no rows takes gap locks, which two transactions can hold at the same time. Both then insert, and one is rolled back as a deadlock victim. The outcome is right only if that transaction is rerun. A unique key on the slot is better. Under read committed these gap locks are mostly absent and the race is open again.

**Locks follow the index scanned.** An `UPDATE` whose condition has no usable index locks every row it examines, so it blocks updates of unrelated rows. Read committed releases the non-matching ones. Index the condition.

**Foreign keys** make a child insert take a lock on the parent row, so it waits behind `FOR UPDATE` on that parent.

## Errors worth branching on

| Error | Meaning | What is undone |
| --- | --- | --- |
| 1213 (SQLSTATE 40001) | Deadlock victim | The whole transaction. Rerun it |
| 1205 | Lock wait timeout | By default only the statement |
| 1062 | Duplicate key | Only the statement |

After 1205 or 1062 the transaction stays open with its earlier changes, and a `COMMIT` saves them. A handler that logs and continues commits half the work. Roll back explicitly, then retry the whole transaction with a cap, keeping emails, messages and remote calls out of it. `innodb_rollback_on_timeout` changes the 1205 behaviour but is off by default.

`innodb_lock_wait_timeout` defaults to 50 seconds, usually longer than a web request. Set it for the application's sessions.

## Existing code

Do not switch the server's isolation level to make one rule work: it changes the locking of every other writer. Set it per transaction, or fix the rule with a unique key, a conditional update or a parent lock.

**Verify.** On a disposable server of the production version at the configured level, run two sessions. Let the first take its lock or write, start the second and confirm that it waits (`performance_schema.data_lock_waits`), then commit the first and check the data. Also force a lock wait timeout in the middle of a transaction and confirm nothing partial is committed.
