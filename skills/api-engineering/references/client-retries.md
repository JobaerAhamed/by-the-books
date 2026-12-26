# Which failures may a caller retry, and how

A network call is not a local call, whatever the library makes it look like: its time varies widely, its outcome can stay unknown and it can run twice. Sort by what the failure proves about the effect, not by how serious it looks.

| What is known | Examples | Action |
| --- | --- | --- |
| Not applied | Connection refused before sending, a rejection documented as made before processing | Retry after a delay |
| Unknown | Timeout after sending, reset connection, gateway or generic server error | Retry if the operation is proven repeat-safe or carries the same key to a server documented to enforce it. Otherwise look the outcome up. Finding nothing does not settle it |
| Rejected, will not change | Invalid input, forbidden, unsupported | Stop and surface it |
| Rejected, needs a change first | Expired credential, stale version, conflict | Refresh or re-read once, then decide again |

"Unavailable" is not proof that nothing ran. An intermediary can send it after the origin committed. Treat it as unknown unless the server's contract says the request was refused before processing.

A stale-version conflict needs a fresh decision, not a resend with the new version number. Blindly retrying with the latest version is the overwrite the check was there to stop.

Retry only when the failure is transient and repeating the operation is safe: the attempt certainly did not run, the operation is naturally repeatable, or a retry key protects it. Space attempts with growing randomized delays, cap both the delay and the attempt count, and honor any wait the server states. With a person waiting, try once more quickly and then surface the failure. Keep an explicit map from each error class to retry or stop.

**Delay.** Pick a random wait between zero and a doubling ceiling, itself capped. Without randomness, a thousand clients cut off together return together. A server-stated wait is a minimum, so add some randomness on top.

**Budget by deadline.** The person or caller above has a time limit. Give each attempt a timeout, the whole loop a deadline, and stop when the remaining time cannot fit an attempt. A 30-second attempt inside a 20-second caller deadline runs work nobody will read. Many libraries wait forever by default, so set the timeout yourself. A hung call ties up both sides, where a refusal costs milliseconds.

**One layer retries.** Three layers with three attempts each can turn one request into 27. Libraries, generated clients, proxies and job runners often retry by default, so inspect them before adding a loop. Prefer the layer that holds the key and knows the operation.

**After the last attempt.** Report what is known. "We could not confirm this payment" with a way to check is accurate. "Payment failed" invites the person to pay again. Keep the key so a later manual retry is still the same intent, but resend only within the server's documented key retention. After that, or if retention is unknown, look the outcome up instead, because an expired key makes the resend a new write. A lookup that finds nothing leaves it pending for a person while the first attempt could still land.

**What the server owes callers.** For each error say whether the request may have been applied and whether waiting helps. Give waits as durations, since clocks disagree. A server error that leaves the state unsaid makes a careful client stop and a careless one duplicate.

**When the defaults reverse.**

- Reads can usually repeat freely, but expensive ones still need the cap during an overload.
- If a fresh value replaces the old one within seconds, such as a telemetry sample, skip the retry.
- A background worker with durable state can retry for hours. A person waiting gets one quick attempt.
- During a dependency's outage, stop calling for a while (a circuit breaker) instead of having every request discover the failure, then let traffic back gradually.

In an unfamiliar stack, find the error type raised before bytes leave the machine and the one raised after. If the library merges them, treat everything as unknown.

Verify with a stand-in server that applies the write and never replies: expect one effect, bounded attempts and an honest final message. With one that always rejects as overloaded, confirm total calls stay under the cap and start times are spread. With an invalid request, expect one call.
