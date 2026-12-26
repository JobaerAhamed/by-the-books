# Load shedding: more requests arrive than the system can serve

When demand exceeds capacity, choose what fails cheaply, or every request slows until nearly all fail.

## Why it falls off a cliff

Waiting grows steeply near full use. In a one-server queue with random (Poisson) arrivals and exponentially distributed service times, average waiting before service equals one service time at 50% use, nine at 90% and nineteen at 95%. Once waits exceed callers' limits, the server spends its capacity on answers nobody receives. Requests handled can look healthy while few arrive in time to be used. Track answers delivered within the limit.

A system that stays down after the surge has passed is in a metastable failure. An instance that dies from overload hands its share to the rest, which then fail sooner. A restarted instance returns cold into full traffic.

## Refuse early and cheaply

Decide admission before expensive work, at a point that sees current load. A concurrency limit adapts better than a fixed request rate, because request cost varies and drifts: a limit of 100 in progress admits fewer when each takes longer. Set it from the load test just below where latency turns upward.

For a rate rather than a concurrency limit, use a token bucket: it holds up to d tokens, refills at the sustained rate and refuses when empty, so d is the burst you accept. Stack limits where different things run out, such as one for the whole API and tighter ones for disk or network work.

Keep waiting lines short, and inside a service queue only at the entrance or where batching pays. A queue never shortens the total work: in a stable system what goes in comes out, and items waiting equal arrival rate times time in the system (Little's law, L = λW). Telling callers to slow down is backpressure. A queue absorbs a burst of seconds. For steady excess, a longer queue only adds delay before the same failure. A useful bound is the number of requests that can finish inside the caller's limit.

Send a distinct overload signal with advice on when to return, so callers do not treat it as an ordinary error and retry at once. Clients you control should send less as refusals rise, not only retry less, because refusing costs capacity too. At many times capacity, move refusal outward to the proxy or edge.

## Choose who loses

Classify work before the incident:

| Class | Under pressure |
| --- | --- |
| Already accepted and must not be lost: payments, durable events | Store durably and delay. Stop accepting more before dropping any |
| Interactive, core to the product | Cut last, and try a cheaper form first |
| Interactive, secondary: recommendations, counts | Omit or serve stale |
| Background, prefetch, reports | Pause first |

Assign the class at a trusted entry point, not from what an outside caller claims, and carry it with the request to every hop. Otherwise a deep service cannot tell a checkout from a prefetch. Cap how much each customer can consume, so that one does not push out the others. Without that, shedding at random punishes everyone for one caller.

In a flow of several steps, let people who have started finish before admitting new ones. Refusing at random on each request means that a five-step purchase with 80% admission completes one time in three.

Cheaper answers buy more than refusal where they exist: fewer results, no personalization, a cached page. Check they really relieve the saturated resource.

## What to serve first

| Work | Order |
| --- | --- |
| Interactive, callers time out | Drop what has already expired. Among the rest, newest first can rescue the most users, for a bounded time |
| Continual new arrivals exceed capacity | Newest first starves the older forever. Use deadlines or a share for each age |
| Ordered or durable work | Keep the order within each key and drain at a capped rate |
| Several customers | Take turns among customers, then order within each |

## Recover

If load has fallen but the system has not recovered, something sustains the state: retries, expired work in queues, cold caches or repeated restarts. Once the operator approves, cut admission well below normal, drop only interactive requests whose callers have left, let caches fill, then raise it in steps. Increase capacity as well only when the added resource is the saturated one.

If the surge comes from your own action, such as a mass email or everyone's cache expiring at midnight, spread the action. It is the cheapest capacity there is.

**Verify.** In a test environment, drive the system at two to three times its rated load. Useful answers per second stay near the peak, refused requests return quickly, accepted durable work survives, and latency returns to normal without a restart when load drops. Exercise the cheaper path on a schedule, not only in a crisis.
