# Adding a cache, or fixing one that serves old data

Treat a new cache as a lasting dependency, since load soon grows to rely on it. Before adding one, decide who invalidates each entry, how stale a read may be, and what happens when the cache is cold or gone. Run a load test with it flushed or disabled and confirm the system slows instead of failing. Small static reference data held in process with a simple reload needs none of this.

**Before adding one**, read the top statements by total time. A missing index or a query per row often ships faster than a cache and leaves nothing to invalidate. A cache fits data read far more often than it changes, with a stated tolerance for age, and many readers sharing an entry. Per-user data that is read once gives a poor hit rate and full complexity.

**What its loss costs.** At 2,000 requests per second and a 95% hit rate the database serves 100. An empty cache sends it 2,000. If it cannot take that, the cache is part of capacity, and restart, eviction and key-format changes become outage risks. Warm it gradually, limit concurrent rebuilds, or keep enough database headroom.

**The usual pattern:** read the cache, on a miss read the database and store with an expiry, on a write commit and then delete the entry. Three interleavings break it.

1. *Delete before commit.* A reader misses, loads the old value and stores it. Then the commit lands, and the old value stays. Delete after the commit.
2. *Slow filler.* A reader misses and loads the old value. A writer commits and deletes the entry. The reader then stores the old value. Deleting after commit does not prevent this. An expiry limits how long that entry stays, not how old its data is. To close it, have the writer leave a short-lived marker carrying the new version, never lowering one already there, instead of plainly deleting, and refuse a fill older than the marker, comparing and storing in one atomic cache operation, or use a lease token from the cache that a delete invalidates. The marker has to outlast the slowest fill, and any replica lag if fills read replicas. A version stored only in the entry does not help, because after the delete there is nothing to compare with.
3. *Lagging replica.* The entry is deleted correctly and refilled from a replica that has not applied the write yet. Fill from the primary for that data, or refuse a fill older than the version marker left by the invalidation.

Deleting is safer than writing the new value on update, because two writers can commit in one order and set the cache in the other. If the process dies between commit and delete, the old entry remains until it expires. If that is unacceptable, deliver the invalidation with the same durability as the change, or do not cache that data.

**Expiry.** Choose it from how wrong the business can afford to be, for instance "a price may be 60 seconds old". Keep it even with perfect invalidation, because it bounds the bug you have not found. Add random spread so that entries filled together do not expire together. Entries that never change, such as content addressed by hash, need only eviction.

**A popular key expires** and 500 requests rebuild it at once. Let one rebuild while others wait briefly or receive the old value. Refreshing just before expiry also works. Cache "not found" for a short time, or missing keys go to the database each time, and remember to clear it when the record is created.

**Keys.** Include whatever changes the answer: tenant, permissions, locale, currency, format version. A missing tenant in a key is a data leak, not a staleness bug. Including too much, such as a timestamp, gives no hits. Include a format version so that a deploy does not read entries in the old shape, and expect a cold start when it changes.

**Decisions.** Do not authorise, charge or reserve stock from a cached value. Show the cached one and check the authoritative one at the moment of the write.

**In-process caches** differ between instances, so a user can alternate between two answers, and a delete reaches only one. They suit small, slow-changing reference data with a short expiry.

**A replicated cache** is different again: each instance holds a full copy that the data's owner updates and others only read, so reads need no network call and no cache server to fail. It fits small, fairly static data. Hundreds of megabytes per instance or frequent updates usually rule it out, and a distributed cache server is then the choice, with its own availability to plan for.

**Under pressure to ship today**, the minimum is an expiry on each entry, one rebuild per key, correct keys, a switch that turns the cache off, and a stated bound. Precise invalidation can follow.

**Verify.** Flush it under expected peak load in a test environment: the system slows and recovers. Pause a reader between its database read and its cache store, commit a change, resume it, and confirm the stale entry disappears within the stated bound. Read as two tenants with the same record number.
