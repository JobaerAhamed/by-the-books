# MySQL with InnoDB: will this schema change run online, block or half apply?

State what you expect in the statement, `ALGORITHM=INSTANT` or `ALGORITHM=INPLACE, LOCK=NONE`, so that it fails instead of quietly copying the table while blocking writes. This describes 8.4, and details differ between releases. MariaDB and managed variants differ too. Read the version from the project's configuration.

## What each change does

| Change | Behaviour |
| --- | --- |
| Add, drop or rename a column | Usually instant. Not on tables with compressed rows or a full-text index, among others |
| Change a column's type, including `int` to `bigint` | Copies the table, blocks writes |
| Lengthen a `varchar` while its byte length stays under 256, or stays above 255 | In place, writes allowed |
| Lengthen a `varchar` across the 255 byte boundary | Copy |
| Add a secondary index | In place, writes allowed |
| Make a column not null | In place but rebuilds. Needs strict mode, and fails if nulls remain |
| Add a `CHECK` constraint | Refused in place, so it copies |
| Add a foreign key in place | Only with `foreign_key_checks=0` |

The byte boundary counts bytes, so with `utf8mb4` it is crossed well before 255 characters. Adding a foreign key with checks off does not check existing rows, even after checks are back on: look for orphans afterwards.

Instant column changes are limited to 64 row versions per table in 8.4, after which they fail until a rebuild resets the count (`total_row_versions` in `information_schema.innodb_tables`).

## The wait that takes sites down

A transaction that has only read the table holds a metadata lock until it ends. DDL waits behind it, and every later statement, plain reads included, queues behind the DDL. This applies to instant changes too. `lock_wait_timeout` governs the wait and defaults to a year, so set it to a few seconds in the migration session and retry. The separate `innodb_lock_wait_timeout` concerns row locks and does not help here. Find the blocker among open transactions, idle ones included.

## Not transactional

Most DDL commits the current transaction implicitly, so wrapping a migration in a transaction does not make it atomic. A script that fails at the third statement leaves the first two applied, and the migration tool may record neither. Use one change per migration and write each so a rerun is safe.

## Replicas

An online change can still hold up a replica for about as long as it ran on the primary. For large tables projects often use a copy-and-switch tool that throttles on lag. Follow the one already in use, and check how it handles foreign keys and triggers.

**Verify.** On a production-sized copy, open a transaction with one `SELECT` and leave it idle, run the migration with the short timeout, and look in the process list for "Waiting for table metadata lock". It should give up within its limit. Then run it unblocked with the algorithm stated and record the duration and replica lag.
