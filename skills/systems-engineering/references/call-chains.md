# Requests pass through a chain of services and are slow or fragile

Draw the calls for one real request from a trace, with durations. Mark each call as needed for the answer, needed eventually, or needed by habit.

## What a chain costs

A design that assumes the network is reliable, instant, unlimited and unchanging is assuming what distributed systems never give. Design for the slow percentiles (p95, p99), not the average.

If a request needs five services and each is available 99.9% of the time, independently, the best the request can do is about 99.5%. That is roughly 3.6 hours a month instead of 43 minutes. Shared causes, such as one database, make the real figure differ, so measure it, but adding a required dependency does not make a request more reliable.

Slowness spreads upward. If a dependency that answers in 50 ms starts taking 10 seconds, each call stays open 200 times as long. At a steady 100 calls a second, about 5 open calls become 1,000 if nothing cuts them off. Where each one blocks a worker, requests that never use the slow dependency also stop. A slow dependency is often worse than one that refuses at once.

Retries multiply. If three layers each try three times, one user request can become 27 at the bottom, just as it is struggling.

## Shorten before hardening

1. **Remove the call.** Pass a value the caller already has and the receiver may trust, or combine several calls into one that returns what is needed.
2. **Move work off the path.** If the answer does not depend on it, record the intent durably and do it afterwards. An email or a recommendation update fits. A check that must be able to refuse does not.
3. **Keep a local copy** of a slowly changing fact, if its staleness is acceptable.
4. **Run independent calls together.** This helps latency, not availability.
5. **Merge** services that cannot answer anything without each other, unless the separation has its own purpose, such as isolation of secrets.

Replacing a call with a queue helps only when the caller can proceed without the result. If a person still waits, the queue adds delay and hides the failure. A request and reply over a broker is still a dependency at request time.

A synchronous call is right when the user needs a definite answer now, when the next step is irreversible, or when the flow is simple and its failure can simply be shown. Do not add a broker to such a flow for the sake of independence.

## Harden what remains

- Give the whole request a deadline and pass the remaining time down. A lower call that outlives its caller does work nobody receives. Put a limit on each blocking call and on the wait for a connection; many client libraries default to none or to minutes.
- Return errors that let the caller tell retry from give up.
- Retry at one layer, usually nearest the failing dependency, only when repeating is safe (idempotent), with a cap and random delay.
- Give each dependency its own limited pool (a **bulkhead**), so that one slow one cannot use all the workers.
- Stop calling a dependency that keeps failing, and test it occasionally (a **circuit breaker**). Decide what users get meanwhile. A payment check has no harmless default; a recommendations panel does.
- Treat a timeout on a write as unknown. It may have succeeded, or may still succeed, so a lookup that finds nothing settles nothing. Unless repeating is harmless, repeat only with the same operation ID and parameters while the receiver still deduplicates on it, or once the first attempt has had no effect and no longer can. Otherwise leave it pending for a person.

Optional has to be tested. A dependency described as optional often turns out to be required at startup or for login.

## Cycles and detours

A service that ends up calling itself through others can exhaust its own workers: each request waits for one that cannot start. Break the cycle by moving the shared fact to one side, or by publishing it.

Internal calls that leave through the public entry point and return add latency and make that entry a dependency of everything. Call the service internally, unless policy requires the inspection point.

In a single process with supervised workers or actors the same analysis holds: a blocking call to a busy mailbox is a chain, and a cycle deadlocks.

Verify in a test environment by making one dependency accept connections and never answer. A refused connection is the easy case. Confirm that the request ends within its deadline, that unrelated requests continue, and that the number of calls reaching the dependency stays bounded.
