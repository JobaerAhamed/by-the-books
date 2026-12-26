# One slow dependency drags down everything that calls it

Look at each wait, not each service. A socket, queue, remote call or query can hang, so keep one hang from spreading. A dependency that refuses costs milliseconds. One that accepts and never answers holds a worker, a connection and memory at every level above it, so slowness spreads where failure would not.

## See how fast it happens

A service handles 200 requests a second with 200 workers. One request in ten calls a payment provider that normally takes 100 ms, so about two workers wait on it at any time. The provider slows to 30 seconds. Now 20 new waits begin each second and none end. All 200 workers are gone in roughly ten seconds, and product pages that never touch payments stop too. Health checks fail next, instances restart, and the survivors get more traffic.

Requests in progress equal arrival rate times duration. Use that to size pools and to see which limit fills first.

## Bound every wait

- Set separate limits for acquiring a pooled connection, connecting, and the whole call. Many libraries default to none. Your own server needs read, write and idle limits too, or slow callers hold its connections. A per-read limit is not a total limit: a peer sending one byte a second never trips it.
- Derive the total from the caller's remaining time. If the user's request has 2 seconds left, a 30-second downstream limit only means working for someone who has gone. Fit retries inside too: two attempts of 800 ms plus a pause fit 2 seconds, three do not.
- Set it above the dependency's normal slow tail. A limit at the usual p95 fails one call in twenty on a good day and invites retries.
- Pass the deadline downstream and cancel work when the caller leaves. Confirm that cancellation reaches the database or remote call. Often it stops only the local wait.
- A timeout on a write means the outcome is unknown. Do not report it as failed, and do not repeat it because a lookup finds nothing. Repeat only with the same operation ID and arguments while the receiver still deduplicates that ID, or when the authoritative record, read after the first attempt can no longer take effect, shows nothing.

Then ask whether the call belongs on the path at all. Each synchronous hop must be up at once, so shorten the chain, move work such as a fraud or enrichment check off the user's path, or make it asynchronous.

Long operations by design, such as exports, want an accept-then-poll shape, not a ten-minute limit.

## Bulkheads: keep the damage in one compartment

Give a risky or slow dependency its own connection pool or a cap on concurrent calls. In the example, a cap of 20 payment calls that rejects rather than queues leaves 180 workers for everything else, and the 21st payment fails at once. Size it from normal need plus burst: 20 calls a second at 100 ms needs about two, so 20 is generous.

Bound results as well. A query with no limit works on test data and exhausts memory when a table grows.

Partitioning wastes some capacity, because idle slots in one pool cannot help another. Split where dependencies differ in risk or importance. One pool per endpoint is overhead with little gain.

## Is a circuit breaker worth adding?

| Situation | Choice |
| --- | --- |
| One low-volume dependency | Time limit and cap are enough |
| High volume, and failures come in long episodes | Breaker: stop calling after sustained failure, probe with a few calls, restore gradually |
| Dependency fails for some shards or tenants only | Breaker per shard or tenant, or none. A single one cuts off healthy traffic |
| Calls are rare | Too few samples for a sensible threshold. Rely on limits |

Trip on failure share over a minimum number of calls, not on a count. Do not count the caller's own bad requests. Show the state to operators, since an open breaker is an outage someone chose.

## What the user gets instead

Choose per operation: stale data marked as such, a partial page, acceptance for later, or a clear error. A fallback that has never run is a second untested system, and one that hits another shared store can move the overload there. Exercise it regularly. For authorization or a money decision, "assume yes" is not a fallback to pick quietly.

**Verify.** In a test environment, point the caller at a stand-in that accepts connections and never replies, then at one that trickles bytes. Under normal load, unrelated operations keep their latency, the affected one fails within its stated limit, and pools return to baseline when the stand-in recovers. Mocks that return an error at once do not test this.
