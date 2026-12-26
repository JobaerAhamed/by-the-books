# Could we get our data back?

Good uptime can hide lost or corrupted data, so give integrity its own objective. Answer with the last restore that worked, not with the backups that exist. Until someone has restored one, timed it and checked the contents, the honest answer is "unknown".

**Match the defence to the loss.** No single mechanism covers this table.

| What happens | Replica | Nightly dump | Continuous log archive | Off-account copy |
| --- | --- | --- | --- | --- |
| A machine or disk dies | Yes, with possible loss of the last writes | About a day lost | Everything since the last log shipped off the machine: seconds if streamed, otherwise up to the archive interval, and longer if archiving waits for a full segment or is failing. Measure it | As old as the copy |
| A bad DELETE or a buggy release | No, it repeats within seconds | About a day lost | Yes, to just before | As old as the copy |
| Wrong values written quietly for weeks | No | Only within retention | Only within retention | Only within retention |
| Credentials stolen, account closed | No | No, if in the same account | No, if in the same account | Yes |

A deliberately delayed replica gives hours to notice a mistake, if someone stops it in time. It complements a backup.

**Two numbers to state.** How much recent data may be lost, and how long recovery may take. Daily dumps can lose a day plus the time a dump takes to finish and be stored. For duration, count finding the right backup, copying, loading, rebuilding indexes, replaying the log and checking. A 2 TB copy at 200 MB/s is nearly 3 hours before anything else. If the business expects minutes, a dump is the wrong mechanism however reliable it is.

**What makes backups fail on the day.**

- The credentials that can drop production can delete the backups too. Use a separate account, or retention that cannot be shortened.
- The decryption key was stored only in the system that was lost.
- The job has been writing empty or partial files. Alert on size, age and row counts, not only on exit status.
- Retention is shorter than detection. If wrong values are noticed after 40 days, 30 days of backups contain only wrong values. Keep a few older ones, and shorten detection with scheduled checks: orphans, totals that must agree, impossible states.
- The dump omits users, permissions, extensions, scheduled jobs or sequence positions.
- Files in object storage are not covered, or belong to a different moment than the database.
- A dump taken from a badly lagging replica is older than its timestamp.

**The restore test.** On a schedule, into a separate environment, and automated as far as possible. Before loading any data, block that environment from sending emails, charging cards or running scheduled jobs, and protect it like production.

1. Restore as if production were gone, with only what would remain.
2. Record duration, and the timestamp of the newest row.
3. Compare row counts, a few known records and business totals.
4. Start the application against it and run a read and a write.
5. Write down the date, the result and the person. A failed test is an incident.

**Failover also loses data.** With asynchronous replication, promoting a replica drops acknowledged writes it had not received. The new primary may then hand out the same generated numbers again, and a cache or partner that still holds "order 5012" now points to someone else's order. A manual promotion needs the approval of whoever may accept that loss. Then fence the old primary before the new one accepts writes. Note the last position applied, and before issuing identifiers move sequences past anything the old primary could have issued, or use a separate range. Purge caches keyed by those IDs and reconcile with other systems. Automatic promotion on a short timeout can fire under mere overload. If a few lost seconds are unacceptable, require at least one replica to confirm each commit durably, promote only a replica that did, check that the setup does not fall back to asynchronous on timeout, and accept the latency.

**When less is enough.** Data that can be rebuilt completely from an authoritative source needs a tested rebuild and a known duration, not a backup. Check "completely": manual corrections made in the copy are lost.

**Verify.** Show the date, duration and result of the latest restore test, the age of the oldest usable backup, and who, with which credentials, could delete all copies.
