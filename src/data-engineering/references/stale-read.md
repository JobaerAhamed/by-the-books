# A saved change disappears and then comes back

The usual cause is a write on the primary followed by a read on a replica that has not applied it yet. Confirm that before treating it: compare which node served the write and the read, and the replica's lag at that time. If the project has no replicas, look at a cache, a search index or an optimistic screen instead. Read routing does not fix those.

Lag is usually milliseconds, and minutes when it matters: a bulk update, a long query on the replica, an index build. Design for the bad day.

**Where only current will do.** Uniqueness checks, locks, leases and any path where a second channel outruns the data (a queue message beating its row to a replica) need linearizable reads, which see the latest completed write. Most other reads do not, and the guarantee adds latency to each request that asks for it, not only during a network split.

**Classify each read path.**

| The read | Needs | Mechanism |
| --- | --- | --- |
| Feeds a decision or a write (balance check, availability) | Current data | The primary, inside the same transaction as the write, and with a lock, a conditional write or a constraint, because a current read alone does not stop two requests passing the same check |
| Shows users their own change | Their own writes | Below |
| Is refreshed repeatedly | Not moving backwards | Below |
| Reports, browsing others' content | A stated bound | Any replica whose measured lag is within it |

**Guarantee or mitigation.** These are often confused.

- *Waiting for a commit position* is a guarantee: keep the position returned by the write, and use a replica only once it has applied that position, otherwise use the primary. A position is comparable only within one replication history, so after a failover use the primary. Carry the position in the session if the next request may reach another instance. It covers other devices only if the position is stored per user.
- *Reading the primary* is a guarantee while there is one real primary and the read's snapshot is taken after the commit. Shortly after a failover, an old one may still answer.
- *Reading the primary for some seconds after a write* is a mitigation. It holds while lag stays below the window. With a 5 second window and 40 seconds of lag the edit vanishes again. Pair it with a check that takes lagging replicas out of rotation.
- *Pinning a user to one replica* mostly prevents going backwards. It does not show the user's own write, and when that replica is replaced by one further behind, time goes backwards anyway. To guarantee it, remember the highest position seen.
- *Synchronous replication* helps reads only when synchronous replicas are actually configured, the mode waits until they have applied the change, and the read goes to one of those that confirmed it. Waiting until it is received is not enough, and other replicas may still lag. It costs write latency, and possibly write availability when a replica is down.

**Default.** Send decisions and the page right after a save to the primary, everything else to replicas, and eject replicas beyond the lag bound. If exceptions accumulate, serve that whole area from the primary: one node often has the capacity, and simple routing is easier to keep correct. Sending all reads to the primary without checking load gives away what the replicas were for.

**Places it hides.**

- A framework that sends each SELECT outside a transaction to a replica, so "save, then redirect to show" crosses nodes.
- A background job enqueued at commit that looks the record up on a replica and finds nothing. Treating "not found" as "deleted" turns lag into lost work. Read the primary, or retry until the expected version appears.
- A cache filled from a replica after invalidation, which keeps the old value far longer than the lag lasts.
- Two reads in one page served by different replicas, showing a reply without its question. Use one replica, or one snapshot, per page.

**In an unfamiliar store**, look for a per-request consistency option, a session token or a causal consistency mode, and read exactly what it covers: one session, one region, one partition.

**Verify.** In a test environment, pause replay on a replica for longer than any configured window, then walk the save-and-reload flow. The new value appears each time. Then replace the replica the user was reading with an older one and refresh: the page must not go backwards if you claimed that guarantee.
