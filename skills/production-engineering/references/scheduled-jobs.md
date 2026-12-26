# A scheduled job ran twice, overlapped, or did not run

Schedulers rarely guarantee exactly one run. A failover, a clock change, a slow previous run or a redeploy can produce two or none. Decide which is worse for this job, then design for it.

## Skip or repeat?

| Job | When unsure whether it ran |
| --- | --- |
| Pays, bills, sends messages | Do not run again until the job's owner approves and each item is confirmed done or unable to happen twice. A record missing while the first attempt could still land proves neither |
| Rebuilds a report or cache | Run again |
| Deletes or expires | Skip, if the next run will catch up and no deadline or access revocation depends on this one. Otherwise alert the owner |
| Advances a cursor over new data | Run from the last committed position, if the position commits atomically with the effects or is saved after effects that are safe to repeat. Otherwise settle what happened to the items after that position first, and leave any unknown one pending |

Best is to make the question disappear. Name each run by the period it covers, such as the billing date, not by when it started. Record completion per item under that name. A late run then processes the right day, and a second run finds finished items done. That record alone does not stop two concurrent runs, or cover a crash between an effect and its record. Claim each item atomically, with a uniqueness constraint, and for an outside effect pass the same key to a receiver that deduplicates it. Where it cannot, leave an unknown outcome pending until a definitive answer or a person settles it.

Computing "yesterday" from the current clock is the usual flaw. A run delayed past midnight skips a day, and a manual rerun processes the wrong one.

## Stop two runs from overlapping

A stored lock with no expiry or automatic release can block for ever after a crash. With an expiry, this can happen:

1. Run A takes the lock for 10 minutes and stalls for 12.
2. The lock expires. Run B takes it and starts.
3. A wakes, still believes it holds the lock, and writes.
4. A finishes and releases the lock, which is now B's.

Release only a lock you still own, checking and releasing in one atomic step. Where a stale holder could do harm, have the destination reject it: pass a number that increases with each acquisition and refuse writes that carry a smaller one. The destination must compare and write atomically. A check inside the job just before writing narrows the gap and does not close it. The number stops stale writes only once the destination has seen a newer one, and never a later holder repeating an effect. A destination that cannot check, such as a mail or payment provider, needs a stable key per item instead. If a duplicate merely wastes compute, the simple lock is fine.

Decide too what the next trigger does when the last run is still going: skip, queue one, or replace. Starting another anyway is a common default, and turns a slow night into a pile of jobs competing for one database.

## Missed runs and catching up

After downtime, a scheduler may fire every missed run at once, one of them, or none. Find out which. Catching up means one run per missed period in order for ledgers, and a single latest run for a refresh.

Alert on the age of the last success, not only on failures. A job that never started produces no error. Have it report completion with a count, and treat an unexpected zero as suspicious.

## Spread the start

Everything set for midnight hits the same database at the same second, along with every other team's jobs. Add a stable offset derived from the job or tenant name. A fresh random delay on each run spreads as well but makes run times harder to predict. Avoid the hour that daylight-saving changes repeat or skip in local time, or schedule in a zone without them.

## Is the scheduler itself a weak point?

One scheduler instance that restarts in a minute is adequate for most background work and simpler than electing a leader. Move to a coordinated scheduler when a missed minute matters, and use a proven one. Heartbeats plus "assume the other is dead" gives two leaders in a network split. Leadership and leases belong in a consensus store (ZooKeeper, etcd, Consul) on three or five nodes, used for small, slow-changing facts and not as a database. Use its library; do not write the consensus yourself.

**Verify.** In a test environment, trigger the same period twice, in sequence and at the same moment: the effects match a single run. Kill a run halfway and rerun it. Disable the schedule and see the freshness alert fire.
