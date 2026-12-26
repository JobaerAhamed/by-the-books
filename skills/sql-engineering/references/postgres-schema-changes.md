# PostgreSQL: will this schema or index change block, rewrite or fail?

Assume an `ALTER TABLE` takes an `ACCESS EXCLUSIVE` lock, which blocks reads too, and set `lock_timeout` in the migration so it gives up instead of queueing everyone behind it. Behaviour depends on the major version: read it from the project's configuration or lockfiles. Compatible services differ, so check theirs.

## What rewrites the table

| Change | Rewrite |
| --- | --- |
| Add a column with a constant or stable default such as `now()` (11 and later) | No |
| Add a column with a volatile default such as `clock_timestamp()` | Yes |
| Add a stored generated column or an identity column | Yes |
| Widen `varchar(10)` to `varchar(20)` or to `text` | No |
| Change `int` to `bigint`, and most other type changes | Yes |

A rewrite holds the lock while it copies the table and needs disk for a second copy. Add a new column and backfill instead. `VACUUM FULL` is also a locking rewrite. Version 19 adds `REPACK (CONCURRENTLY)` for rebuilding a table without blocking reads and writes.

## Constraints on a big table

Add the rule unvalidated, then validate in a separate transaction. Validation takes `SHARE UPDATE EXCLUSIVE`, which lets reads and writes continue.

- **Not null** before version 18: `CHECK (c IS NOT NULL) NOT VALID`, then `VALIDATE CONSTRAINT`, then `SET NOT NULL`, which skips its scan because the valid check proves it, then drop the check. From 18, `ADD CONSTRAINT ... NOT NULL ... NOT VALID` does it directly.
- **Foreign key:** `NOT VALID`, then validate. Adding it takes `SHARE ROW EXCLUSIVE` on both tables, which blocks writes briefly.
- `NOT VALID` still checks every new write, including an update of an old row that already breaks the rule, even when the update does not touch that column. Fix or plan for bad rows before adding it.

## Indexes

`CREATE INDEX` without `CONCURRENTLY` blocks writes. `CREATE INDEX CONCURRENTLY`:

- cannot run inside a transaction block, so tell the migration tool;
- waits for older transactions, including ones that never touched the table, and `lock_timeout` applies to that wait. Give it a longer limit than other statements;
- leaves an invalid index if it fails. It can still cost writes, and `IF NOT EXISTS` treats it as present, so a rerun "succeeds" and leaves it invalid. Check `pg_index.indisvalid`, drop with `DROP INDEX CONCURRENTLY` once no build is running, and retry.

Before dropping an index, read `pg_stat_user_indexes` on standbys too, since counters are kept per server, and check how long they have been counting. A crash or restore resets them.

## Transactions

Most DDL is transactional, so a failed multi-statement migration in one transaction rolls back. Exceptions include `CONCURRENTLY` on indexes and `DETACH PARTITION`, `VACUUM` and `CREATE DATABASE`. A value added with `ALTER TYPE ... ADD VALUE` cannot be used until that transaction commits. One transaction also holds every lock until the end, so keep each heavily locking statement in its own.

## Materialised views

They change only when refreshed. `REFRESH ... CONCURRENTLY` keeps reads working and needs a populated view with a unique index on plain columns covering all rows.

**Verify.** On a production-sized copy, leave a transaction open that has read the table, run the migration and watch `pg_blocking_pids()`. It must give up within its limit while ordinary queries keep running. Then run it unblocked and record duration and whether `pg_relation_filenode()` changed, which means a rewrite. `EXPLAIN (ANALYZE)` executes the statement, so measure writes only on a copy.
