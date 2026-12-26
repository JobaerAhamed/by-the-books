# Will it hold the load, and will adding instances help?

Find the resource that runs out first before choosing a number of instances. Describe the load first (rate, read to write ratio, how far one request fans out, the largest customers), and plan about one order of magnitude ahead, since the design usually changes at the next.

## Is the added resource the constrained one?

Stateless instances scale well only until they meet something shared: database connections, a lock, a partner's rate limit, a single writer, a hot key. Past that point more instances add contention.

Check the arithmetic at the maximum, not the average:

`instances × connections per instance + workers + admin and migration sessions ≤ store limit with a reserve`

Forty instances with pools of 20 ask for 800 connections. Against a limit of 500 the autoscaler causes the outage it was meant to prevent. A rolling release adds the surge of extra instances on top. Options, in the order worth trying: smaller pools (many are far larger than concurrent use), a capped instance count, a shared connection pooler that suits how sessions are used, then a bigger store. Raising the store's limit without more memory and CPU moves the failure.

Compare tiers as well. A web tier able to hold 900 calls open against a service built for 60 can swamp it at any moment, so check the ratio at each interface and test the big side against a slow or dead small side.

The same sum applies to partner quotas and to anything that connects every instance to every other, which grows with the square of the count.

## Autoscaling

- It needs time. Detecting, starting and warming might take several minutes, while a mass email arrives in one. Pre-scale for known events and keep headroom for the gap.
- Scale on what tracks saturation. Processor use is wrong for a service that mostly waits. Requests in progress or queue age are better there.
- Set a maximum that the shared resources can survive, and alert on reaching it.
- Scale in slowly, and drain first. Fast shrinking after a spike causes the next one.
- A failed metric is not zero load. Hold the current size when data is missing.

## Load testing

Pick the level by cost and trust. A micro benchmark of one function is quick and easy to misread, a test of the whole system takes hours and is more dependable, and production is the truest and riskiest.

1. Write the question: peak expected load with margin, or the breaking point.
2. Use production-like data size, payloads and mix. A test with one product ID measures the cache. Leave authentication and encryption on.
3. Send at a fixed arrival rate. A generator that waits for each answer before sending the next slows down with the system and hides the queue.
4. Go past failure. Record what saturated first, how latency turned upward and whether the system recovered when load dropped. Some stay down until restarted.
5. Repeat with caches empty. At a 90% hit rate, losing the cache sends ten times the usual load to the store. If the store cannot take it, the cache is a dependency that needs its own redundancy and a paced refill.
6. Run a long one at normal load to reveal leaks and growth.

Get authorization before driving load at a shared or production environment, agree a stop condition, and warn partners whose systems will feel it. Stub charges and messages. Push past failure only where that failure harms no user.

## How real traffic differs from a test script

Crawlers walk pages no person visits and may create a session on each request, so keep per-user state small and expire it. Crowds arrive all at once after a mention or a campaign. Buyers and exporters often cost far more than browsers: weight the test mix by cost and include odd inputs.

## Headroom

Size for peak while missing the units the target must survive. For a user-facing service, one planned and one unplanned loss together is a common choice: if peak needs 10, run 12. With only two locations, each has to carry everything. An internal tool that may be down for an hour needs none of this.

One instance cannot survive its own release or crash without a gap. If the platform restarts it quickly and minutes of downtime are acceptable, a single instance is a legitimate simplification. State the resulting availability.

Express capacity in the saturated resource per unit of work, since request cost drifts with each release. Recheck it after significant changes.

Early systems with little traffic can postpone load tests. Cap pools, results, caches and log growth anyway, because those fail suddenly.

**Verify.** The report names the first resource to saturate, the load at which it did and the recovery time. The connection sum at maximum scale, during a release, is written beside the limit. A test-environment run with one instance removed at peak load stays inside the target.
