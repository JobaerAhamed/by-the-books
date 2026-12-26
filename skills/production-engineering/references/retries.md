# Retries are making the outage worse, or are about to be added

Retry only when the failure is transient and repeating the operation is safe: the attempt certainly did not run, the operation is naturally repeatable, or a retry key protects it. Space attempts with growing randomized delays, cap both the delay and the attempt count, and honor any wait the server states. With a person waiting, try once more quickly and then surface the failure. Keep an explicit map from each error class to retry or stop.

A server's stated wait also sits inside the caller's own deadline. If it asks for 60 seconds and the user has 2, stop and report.

## Why a one-minute blip lasts twenty

Attempts multiply when layers retry independently. A gateway, a client and an HTTP library making 3 attempts each turn one user action into 27 calls. The dependency fails at its limit, load rises up to 27 times, and most of its work goes to requests whose callers have already given up. When the original fault clears, the retries alone keep it above capacity. That state sustains itself until load is removed.

Look for hidden layers: SDK defaults, proxies and meshes, queue redelivery, a job that retries around a client that retries, a user pressing refresh. Count total attempts per user action by experiment, since configuration rarely shows them all.

## Keep the decision in one layer

Pick the layer that knows whether the operation is safe to repeat and how much time is left. That is often the caller nearest the dependency for transport faults. Set the others to a single attempt and have them pass the failure upward with a clear "do not retry" meaning.

Two layers can be justified when they cover different faults and the product is bounded: a fast connection retry inside, and a slow durable redelivery outside. State the worst-case multiple.

## Limit the total, not only each request

Start with what the dependency can still take when it is struggling. If a booking client normally sends 400 seat lookups a minute and there is room for 20 more, budget one retry for every 20 recent first attempts in that process. Even one retry per lookup would otherwise send 800 calls a minute in an outage. Keep the limit per request too, so that one lookup cannot spend the whole budget.

Tune the share. A client that sends a few calls a minute needs a small fixed allowance, because a share of almost nothing is nothing. A batch job with hours to spare can retry more slowly and longer.

| Failure | Retry? |
| --- | --- |
| Connection refused, or a failure known to have happened before the request was sent | Yes, within the budget |
| Timeout or reset after sending | Only if repeating is harmless, as for a read, or with the same operation ID and arguments while the receiver still deduplicates it. The first attempt may have succeeded or still be running |
| Explicit "slow down" or "unavailable" with a wait | After that wait, if time remains and repeating is safe. An "unavailable" from a proxy may follow a completed write |
| Overload with no wait given | At most sparingly and only if safe to repeat. Try another instance only if the overload is local to one |
| Invalid request, not permitted, not found | No. Repeating will not change it, except for a known brief delay after creation |
| Unknown class | No by default, and log it so that it can be classified |

An idempotent write is not always harmless to repeat: a late copy can overwrite a newer value, so have the receiver reject a stale version.

For an operation that moves money or sends something, being able to retry is a contract question for that operation. Without a proven duplicate guard, report the outcome as unknown and leave it pending until a definitive answer or a person settles it. A lookup that finds nothing does not show that the first attempt will never land.

## Spread them

Randomize across the whole interval: a delay chosen between zero and the current cap spreads better than a cap plus or minus 10%. Spread reconnects, cache refreshes and scheduled polls too.

## Stop a storm already running

Propose the narrowest way to bring load below capacity, and apply it once the operator approves: turn off retries by configuration, shed at the entrance, or pause background callers. Then readmit gradually. Adding capacity helps only if it exceeds the amplified load. Restarting the dependency without holding traffic back returns it to the same storm with cold caches.

**Verify.** Make the dependency fail completely for several minutes in a test environment. Outbound calls stay within the stated multiple of normal, callers fail within their limit, and volume returns to baseline soon after the fault clears, with no manual action. Then fail 1% of calls and confirm that users do not notice.
