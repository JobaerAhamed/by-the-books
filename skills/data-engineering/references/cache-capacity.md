# The cache no longer fits one machine, or adding cache nodes did not help

Decide whether you lack request capacity or room. Copies add the first, since each one serves reads, but they tend to hold the same popular entries. Partitions add room, since each holds different keys. To size for room, start from what the database can carry. If it manages 3,000 reads a second and the application makes 10,000, at least 70% must hit. For 120 GB of entries read evenly, that means 84 GB of different entries in cache: six nodes of 16 GB as partitions, which leaves the database about 2,000 reads a second. The same nodes as copies would hit about 13%.

| What is short | Shape |
| --- | --- |
| Request throughput or availability, and the useful set fits one node | Replicate |
| Memory: the useful set is larger than a node, and misses reach the database | Partition by key |
| Both | Partition, then replicate each partition |

**Check before changing shape.** Reads are usually skewed, so the real hit rate of a small cache can be far better than the ratio of sizes suggests. Measure hit rate, evictions and the origin's load. Shorter values, fewer cached fields or removing entries nobody rereads may free enough space without new nodes.

**What partitioning costs.**

- *A lost node is a cold slice.* With six nodes, reads for a sixth of the keys all miss until the slice refills. In the example above the database would get about 3,300 reads a second, more than it can carry, so replicate the partitions or add database headroom.
- *Changing the node count.* Placing by hash modulo the number of nodes remaps most keys at once, which empties the cache in effect. Use consistent hashing or a fixed set of virtual slots, so that only the moved share goes cold.
- *A hot key* stays on one node however many there are. Copy that entry to several nodes under derived keys, or hold it briefly in the application process, accepting a longer age.
- *Requests for many keys* fan out to many nodes and wait for the slowest. Keys that are read together can be placed together where the client allows it.
- *Invalidation* has to reach the node that holds the entry, and every replica of it. Clients that disagree about membership, during a resize or a network split, can read an old entry from the former owner. An expiry bounds this.

**Verify.** Replay a recorded key sample against the planned size to estimate the hit rate. Then, in a test environment under expected load, remove one node and add one, and watch the database's load and latency through the refill.
