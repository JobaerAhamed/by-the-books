# MySQL with InnoDB: what do a dump, the binary log and a replica let you recover?

A replica repeats a bad `DELETE` within moments, so recovery from a mistake means a base backup plus the binary logs written after it. This describes 8.x. Managed variants have their own snapshot and point-in-time features, so check what theirs covers and how long it keeps it.

## The base backup

A logical dump of InnoDB tables needs `--single-transaction`, or it locks tables or mixes moments. Add `--source-data=2` to write the binary log file and position into the dump as a comment, which is where replay starts. Stored routines and scheduled events are left out unless you ask with `--routines` and `--events`. Dumping one database also leaves out accounts and grants. The single transaction does not make non-transactional tables consistent, and schema changes during the dump can break it. Physical backup tools restore large data sets much faster than loading SQL.

## The binary log

Binary logging is on by default in 8.0 and later, but check the server, and check that logs are copied off it. They expire after 30 days by default (`binlog_expire_logs_seconds`), so keep backups frequent enough that the chain from the oldest one you rely on is unbroken.

To recover to the moment before a mistake:

1. Restore the dump into a separate instance, blocked from sending mail or running jobs.
2. Find the bad change by reading the log with `mysqlbinlog -v --base64-output=DECODE-ROWS`, which shows row events as pseudo-SQL. Note the position where its transaction begins, not where the row event does.
3. Replay from the dump's position up to that position, all files in one command: `mysqlbinlog --start-position=N --stop-position=M binlog.000007 binlog.000008 | mysql`. The start position applies to the first file and the stop position to the last. Do not use the decoding options here: output with the row events suppressed cannot be replayed.
4. Copy the affected rows back, unless the whole database is to be replaced.

`--stop-datetime` also works but has only the precision of a timestamp and is read in the local time zone of the machine running the tool. Prefer positions.

## Reading your own write from a replica

Replication is asynchronous by default, so a read right after a write can miss it. Route that read to the primary. If it must use a replica and `gtid_mode` is on (it is off by default), record the transaction's GTID and call `WAIT_FOR_EXECUTED_GTID_SET(set, timeout)` on the replica: 0 means applied, 1 means timed out. Always pass the timeout, since the default waits forever.

## Promotion

With asynchronous replication a promoted replica can be missing acknowledged writes, and may reissue auto-increment values the old primary already gave out. Fence the old primary first. The durability settings `innodb_flush_log_at_trx_commit=1` and `sync_binlog=1` are the defaults. A server changed for speed can lose committed transactions on a crash, so read the actual values.

**Verify.** Restore the latest backup into an isolated instance, apply binary logs to a chosen position, compare row counts and known records, and record how long it took. Confirm the dump contains the routines and events you expect.
