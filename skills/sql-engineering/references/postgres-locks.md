# PostgreSQL: what do its isolation levels and locks actually protect?

The default is read committed, where every statement takes its own fresh snapshot, so a check followed by a write is not protected unless you lock a row, fold the check into the write, declare a constraint or use serializable. Compatible and managed services differ on locking, so check theirs. Read the major version from the project's configuration or lockfiles, or ask.

## The three levels in practice

**Read committed.** An `UPDATE` or `DELETE` that meets a row another transaction is changing waits, then re-checks its `WHERE` against the new version. So `UPDATE stock SET n = n - 1 WHERE id = 1 AND n >= 1` is safe: the loser updates zero rows.

A set rule needs more. Locking the parent with `SELECT ... FOR UPDATE`, then counting in a second statement, then inserting works when every writer does the same, because the count runs after the lock is granted. Folding lock and count into one statement does not: a subquery in that statement can still use the snapshot from before the wait and count zero.

**Repeatable read** is snapshot isolation. The snapshot is taken at the first query, and a `SELECT ... FOR UPDATE` that waits can itself be that query. After waiting for a transaction that only locked the parent and inserted a child, the count misses the child. Update the parent row (bump a version) instead of only locking it: the waiter then gets a serialization failure and reruns. Two transactions updating one row at this level never lose an update silently, because the second one fails.

**Serializable** detects dangerous read and write patterns and aborts one transaction. It protects a rule only when all transactions touching it run at this level, and it is not available on hot standbys.

## Choosing a row lock

- `FOR UPDATE` also blocks inserts of child rows that reference the locked row through a foreign key.
- `FOR NO KEY UPDATE` lets those inserts continue. Use it when you are only serialising changes to non-key columns, and use `FOR UPDATE` when the children are what you are counting.
- `FOR UPDATE SKIP LOCKED` hands different rows to concurrent workers. It deliberately gives an inconsistent view, so use it for work claiming, not for reads that must be complete.

## Errors worth branching on

| SQLSTATE | Meaning | Response |
| --- | --- | --- |
| 23505 | Unique violation | Domain answer if it is the constraint you expected |
| 23P01 | Exclusion violation | The same: "slot taken" |
| 40001 | Serialization failure | Roll back, rerun the whole transaction |
| 40P01 | Deadlock | The same |
| 55P03 | `lock_timeout` expired | Roll back, retry later if the caller still has time |
| 57014 | Cancelled, including statement timeout | Roll back |

After any error the transaction accepts nothing until rollback, or rollback to a savepoint (error 25P02 otherwise). Retry 40001 and 40P01 with a cap and jitter. A rerun repeats everything inside, so keep emails, messages and remote calls out of the transaction.

## Timeouts

`lock_timeout`, `statement_timeout` and `idle_in_transaction_session_timeout` are all off by default. Set them per role or per session for application traffic. Version 17 adds `transaction_timeout`, which bounds the whole transaction.

In existing code that runs at read committed, do not raise the level globally. Fix the one rule with a constraint, a conditional write or a parent lock, and add retry handling before any transaction moves to serializable.

**Verify.** On a disposable server of the production major version, at the configured level, run two sessions. Pause the first after it takes the lock or does its write, start the second, and confirm with `pg_blocking_pids()` that it waits. Release the first and check the final data and the second's result. Bound every wait.
