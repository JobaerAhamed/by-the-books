# One part is overloaded or one customer slows everyone

"It does not scale" needs a number: which resource is full, at what load, and who is affected. Splitting services does not create capacity in a database that all of them still use, and extra network hops consume some.

Try these in order, and stop when the target is met with headroom:

1. **Remove waste.** One unbounded query, or a call per row, is often the whole problem. Measure first: a tenfold faster routine changes little when the database takes most of the time. Caching, prefetching or doing less can improve what users feel more cheaply than raw speed.
2. **Use a larger machine,** if the growth forecast fits in it. This buys time without new failure modes.
3. **Run more identical copies** of the whole deployable. A modular application scales this way like any other. It needs state outside the process: sessions, uploads, schedules and in-memory locks all misbehave with the second copy. Uploads moved to object storage gain higher latency. Objects are usually replaced whole, without atomic rename or real directories unless the service documents them, so code that assumes a filesystem needs changes.
4. **Send one kind of work to its own pool.** The same artifact runs with a different role, for example exports on separate workers with a queue and limits. This isolates load without a new service or contract.
5. **Extract a part** when it needs a different resource or runtime, or must scale and release separately.
6. **Partition** by customer, region or key when the shared state itself is the limit.

Skip ahead when evidence already identifies the constraint. If the primary database is saturated by writes, steps 3 to 5 may only add pressure.

## One noisy customer

A separate service for the feature does not stop one customer from filling that service. Limit by customer: a quota, fair scheduling between customers, or a cap on concurrent heavy jobs for each. Next, give very large customers their own pool. The strongest form is several complete copies of the stack, each serving a fixed group of customers, so that a bad request, release or overload reaches only one group. That costs capacity, a routing directory and a way to move customers between groups, and is worth it when limiting the reach of a failure is a ranked requirement.

Identical copies do not contain a harmful request. If a message crashes its worker and is redelivered, it can visit every copy. Partitioning by customer limits the damage to one.

## Partitioning state

- Choose a key that keeps the usual operations and transactions within one partition. Queries by another attribute will have to ask all partitions or use a second index.
- Look for skew: one key may hold 30% of the load, and hashing does not divide a single key. A range key on a timestamp or sequence sends every new write to one partition.
- Plan for adding partitions. Taking a hash modulo the machine count moves most keys when the count changes. Many fixed logical partitions assigned to machines, or consistent hashing, moves only a share.
- Data larger than one machine's memory favors sharding a cache over copying it. On 32 GB nodes, a fifth copy of a thumbnail cache adds no room, since every copy holds much the same 32 GB. A fifth shard raises the total from 128 GB to 160 GB, which lifts the hit rate when access is spread widely. Copies remain better when a small hot set fits in one, or when losing a node must not send its share to the database.
- Including irrelevant fields in a cache key destroys its hit rate. Leaving out a relevant one, such as tenant or language, serves someone else's answer.

Partitioning is costly to reverse, so confirm that a bigger machine, a read copy or archiving would not serve for the planning period.

## Asking many parts at once

Dividing one request over many parts shortens the work of each, but the answer waits for the slowest and fails if any required part fails. Beyond some number the overhead outweighs the gain. Decide whether partial results are acceptable, and mark them as partial. A slow tail can be trimmed by sending a second copy of a slow sub-request and using the first successful answer, only for work safe to repeat and with a cap, since extra load on a saturated system makes it worse.

## Independence of the copies

Copies share what they all depend on. Ten instances behind one lock, one license server or one connection limit have the capacity of that one thing. When an instance fails, its share moves to the others, so capacity has to be sufficient with one missing.

Verify in a test environment, or in a window the owner approves, with a load test shaped like real traffic, including one customer sending ten times its share. Report which resource filled first and what other customers experienced. Then repeat with one copy removed.
