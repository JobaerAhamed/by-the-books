# PostgreSQL: what can a standby, a replication slot or a recovery give you?

A standby gives availability and read capacity, not history: a bad `DELETE` reaches it within moments. Recovery from mistakes needs a base backup plus archived log. Managed and compatible services differ, so check theirs.

## Reading your own write from a standby

Record the position of the commit (`pg_current_wal_insert_lsn()` after commit) and use a standby only once `pg_last_wal_replay_lsn()` there has reached it. Version 19 and later can wait there:

```sql
WAIT FOR LSN '0/3000060' WITH (TIMEOUT '2s');
```

Go on only if it succeeds. Without a timeout it waits indefinitely, and it must run while the session holds no snapshot. Otherwise send the dependent read to the primary.

With standbys listed in `synchronous_standby_names`, `synchronous_commit = remote_apply` waits for replay on the required synchronous set, while `on` waits only for durable receipt there, so a read may still be stale. With none listed, neither gives a remote guarantee. Other replicas may lag in every case.

Queries on a standby can be cancelled by replay. `hot_standby_feedback` prevents the cancellations caused by vacuum cleanup, at the price of bloat on the primary. It does not prevent those caused by schema changes and other exclusive locks.

## Long transactions and slots

The oldest open snapshot stops cleanup of dead rows newer than it, across the database, so bound idle transactions with `idle_in_transaction_session_timeout`.

A replication slot whose consumer has stopped retains log until the disk fills. Monitor `pg_replication_slots`. `max_slot_wal_keep_size` (default unlimited) protects the disk by sacrificing a slot that falls too far behind. Version 18 adds `idle_replication_slot_timeout`. An invalidated slot means its consumer has to be rebuilt or resynchronised, so alert well before the limit.

## Recovering from a mistake

Point-in-time recovery restores the whole cluster, not one table or database, and needs a base backup and an unbroken chain of archived log from it to the target moment. So:

1. Restore into a separate instance, to just before the mistake.
2. Block that instance from sending mail or running jobs.
3. Copy the affected rows back, checking what has legitimately changed since.

Replacing production with the restored copy discards every write after the target, which is a decision for whoever may accept that loss.

A plain dump of one database omits roles and other cluster-wide objects. Dump those separately (`pg_dumpall --globals-only`).

## When a standby is promoted

With asynchronous replication, acknowledged writes that had not arrived are lost. The new primary can then issue sequence values that the old one already handed out, so caches and partners may point at the wrong row. Fence the old primary before the new one accepts writes, and advance sequences past anything it could have issued.

**Verify.** On a test pair, pause replay on the standby, confirm with `pg_get_wal_replay_pause_state()` (version 14 and later) that it says `paused`, and commit on the primary from a separate session. If the commit waits for that standby, check it returns only after replay resumes. If it returns at once, confirm the read path you rely on does not serve the old value. Resume replay. Restore the latest backup into an isolated instance and record how long it took.
