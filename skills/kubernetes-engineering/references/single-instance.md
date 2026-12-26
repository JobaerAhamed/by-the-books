# How do I make sure only one copy of this runs?

The cluster cannot promise that. `replicas: 1` states a desired count, so make the work safe under a second copy with a unique key, a conditional write or an owner number that only increases, and then pick the setting that makes overlap rare.

| Setting | What can still overlap |
| --- | --- |
| Deployment, default rolling update | The 25% surge rounds up to one, so old and new run together at every release |
| Deployment with `strategy.type: Recreate` | Releases do not overlap. A deleted pod can be replaced while still terminating, and one on an unreachable node may still be running when its replacement starts |
| StatefulSet with one replica | At most one pod per identity is the aim. A force delete breaks it, and an unreachable node can leave you with none until someone acts |
| CronJob with `concurrencyPolicy: Forbid` | A run is skipped while the previous one is active. A run can still occasionally be created twice, and other CronJobs are not considered |
| Several replicas with a lease-based leader election | One is chosen, but a paused former leader can wake and act |

`Recreate` leaves a gap at every release. Choose it when overlap is worse than the gap. A singleton also means downtime while it restarts or is rescheduled, which after a node failure takes minutes. If the service must answer requests continuously, do not make it a singleton: separate the one-at-a-time work into its own workload.

## Fencing

A lease with an expiry lets another copy take over from a dead one. The same expiry lets a slow copy continue after it has lost the lease. A check of "do I still hold it" before writing does not close the gap, because the pause can fall between the check and the write. The receiver must reject stale owners:

```sql
UPDATE job_state
   SET cursor = :cursor, owner_epoch = :epoch
 WHERE job = 'invoicing' AND owner_epoch <= :epoch;
-- zero rows changed: someone newer owns this, stop
```

This protects only once the new owner has written its number, so a new owner first claims the row with it, before reading the cursor or doing any work.

The epoch increases each time ownership changes. A Lease object's transition count or your own counter in the same store can supply it, provided it never goes backwards. Where the effect leaves your systems, such as a payment or a message, pass an idempotency key that the receiver honours.

Do not build the election from scratch. Use the client library's lease-based election, or a lock in a store that already gives you compare-and-swap. Renew well inside the expiry, and exit the process if renewal fails.

## Decide which failure you accept

At most once: under doubt, stop, and someone finishes by hand. At least once: run again, and let the receiver drop duplicates. Moving money usually favours the first. Rebuilding a search index favours the second.

## When you need none of this

Work that is harmless to repeat, such as refreshing a cache or deleting expired rows, can run as two copies. Say so and leave the machinery out.

## Existing components

If a component assumes it is alone, check the release strategy first, since the default surge already breaks the assumption at each deploy. Switching to `Recreate` is a one-line reduction in risk while the write protection is added.

**Verify.** In a test cluster, trigger a release, delete the pod while the work runs, and pause one copy past its lease expiry before resuming it. Check the effects for duplicates and see the stale writer rejected.
