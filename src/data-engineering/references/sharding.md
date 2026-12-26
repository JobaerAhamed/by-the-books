# Should this data be split across several database nodes?

Sharding in the application removes joins, transactions and unique constraints between shards. An engine that shards for you may keep some of them at a higher latency. Either way, undoing it is a migration as large as doing it.

**Name the limit first.** Rows and gigabytes are not limits. 200 million rows with the right index can be ordinary for one machine. Which resource is exhausted, by which statements, growing at what rate?

| Limit | Try before sharding |
| --- | --- |
| Slow queries | Plans and indexes. Reads that miss their index are slow on four nodes too |
| Read volume | Fix the top statements, then replicas for reads that may be stale |
| Table size, maintenance, retention | Partitioning inside one node, moving cold rows away |
| Write volume | Fewer indexes, batching, moving logs and events elsewhere, a larger machine |
| One noisy feature | Give that feature's tables their own database |
| Connections | A pooler |

If the write rate or the data size still exceeds the largest practical machine within the planning horizon, sharding is justified. It can also be right earlier for isolation: tenants that must live in a given region, or a fault that should reach only part of the customers. Then the evidence is the requirement, not load, and rejecting it for lack of volume is wrong.

**Choosing the key.** Take the statements by frequency and mark which column each one filters by. The key should appear in the dominant reads and in the transactions that must stay atomic, because those then stay on one shard.

- Orders by `order_id`: a lookup by ID hits one shard, while "my orders" asks every shard. If the second dominates, use customer_id and put the customer in the order identifier, or keep a small lookup.
- By creation time: scans are easy and every new write lands on the last shard.
- By tenant: isolation is good until one tenant approaches the storage or load one shard can carry. Plan now for giving a large tenant its own shard, or splitting it by a second column.
- Hashing spreads keys, not traffic. One celebrity account is still one key, so its traffic stays on one shard.

Give related tables the same key, so an order and its lines live together. Copy small reference tables everywhere.

**Queries without the key** go to every shard and return with the slowest, and fail if any one is down, so replicate each shard. If each shard answers within 100 ms 99% of the time, a query over 20 shards does so about 82% of the time, if slow responses are independent. Options: a second copy organised by the other column, a global index that is updated later, or accepting it for rare administrative searches.

**What you lose, and its replacement.** A unique email across shards needs its own table sharded by email, with a claim step. A transfer between two shards needs a recorded multi-step process. Totals need collection. Generated numbers need a scheme without collisions. If the list of cross-shard operations is long, the key is wrong or the split is.

**Placement.** Hash modulo the node count moves most keys on growth: from 4 to 5 nodes, about 80%. Use many fixed logical shards, for example 256, mapped to nodes, or consistent hashing, or ranges that split. Growing then moves whole pieces.

**If the engine or a managed service shards for you**, the key decision remains, and operations across shards are either unavailable or slower. Read what it guarantees for cross-shard transactions, uniqueness and secondary indexes.

**Getting there.** Add the key to each table and to each query while still on one node. That step is reversible and exposes every query that lacks it. Then move one logical shard, with its writes replicated or paused and a way back arranged, compare, and continue.

**Verify.** Replay a sample of real queries and keys through the proposed placement: the share that touch one shard, the size and traffic of the largest shard against the average, and the fraction that moves when one node is added. Show the measurement that one tuned node could not meet, or the isolation requirement.
