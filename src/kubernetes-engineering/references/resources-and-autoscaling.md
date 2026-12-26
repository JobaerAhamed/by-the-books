# What should requests, limits and replica counts be?

Set requests from measured use under real load, give memory a limit with tested headroom, and add a CPU limit only if you have a reason. A request is what the scheduler reserves. A limit is what the node enforces. Memory and CPU fail differently, so decide them separately.

## Memory

Memory cannot be taken back. A container that reaches its limit is killed, typically with exit code 137 and reason `OOMKilled`. Enforcement is reactive, so a short overshoot may survive until the kernel needs the pages.

- Measure the peak working set across a full cycle: startup, a traffic peak, the largest batch, a cache that has filled.
- Request what you need at that peak. Set the limit above it by a margin you have tested.
- For a critical service, request equal to limit is a sound start: it cannot borrow memory that may not be there, and it ranks late for eviction. The cost is idle reserved memory. Relax it for bursty, replaceable work.
- Tell the runtime about the limit. A managed heap sized from the node's memory, or left unbounded, runs into the container limit before it collects. Leave room below the limit for stacks, native buffers and memory-backed volumes, which count against it.

## CPU

CPU is shared by time. A request guarantees a share under contention. A limit throttles the container even when the node is idle, and throttling shows as slow tail latency, probe timeouts and slow startup while average use looks modest. Check the throttled-period counters before blaming the code.

Keep CPU limits where the cluster requires them, where tenants do not trust each other, or where you need repeatable performance. A pod gets the strongest quality-of-service class only when every container has requests equal to limits for both resources.

Start with a generous request, watch for two weeks, then lower it. In a shared namespace, a quota may require requests and limits, and a limit range may fill them in silently. Read the live pod spec, not only your file.

## The autoscaler divides by the request

A target of 70% CPU means 70% of the request, not of the limit or the node. The controller computes roughly `ceil(replicas × current / target)`, and ignores changes within 10% by default.

- A request set too low scales out far too early. Too high and it never scales.
- With a container's request missing, and no pod-level request (on by default since 1.34) in its place, the utilisation figure is undefined and no scaling happens on that metric. The status condition says so.
- A helper container's use can hide the application's. A per-container metric (stable since 1.30) targets the one that matters.
- A service waiting on a slow dependency uses little CPU. Scale queue workers on backlog or age of the oldest item, and request servers on concurrency or latency, through custom or external metrics.
- Defaults: scale up at once, at most doubling or adding 4 pods per 15 seconds, whichever is more. Scaling down acts on the highest recommendation of the last 300 seconds.
- Remove `replicas` from the manifest once an autoscaler owns it, or every apply resets the count. Expect a one-time change when you remove it, so follow the documented handover.
- Do not let a vertical autoscaler change the same resource the horizontal one scales on. Run it in recommendation mode first.

Container resources can be resized in place on supporting nodes (on by default since 1.33, stable in 1.35). Whether a restart happens follows each resource's resize policy.

## Count what every pod takes from shared things

More replicas multiply connections, licences and rate limits. Compute the worst case, not the steady one:

```text
(maxReplicas + surge pods + pods still terminating) × pool per pod  ≤  server limit − reserve
```

With 30 replicas at most, 25% surge and a pool of 20, a rollout can open 38 × 20 = 760 connections, plus whatever terminating pods still hold, against a server that may allow 500. Set the maximum from the tightest shared limit, shrink the pool, or put a connection pooler between. Include other services that share the store.

New pods need somewhere to run. Without node headroom or node autoscaling, the extra replicas sit `Pending`.

## Existing workloads

Change one of request, limit or target at a time, from a few weeks of observed data. Raise memory limits quickly when kills occur. Lower requests gradually.

**Verify.** In a test environment with its own data store, drive load until the autoscaler reaches its maximum, then start a rollout. Record kills, throttled periods, pending pods and the peak connection count against the server's limit.
