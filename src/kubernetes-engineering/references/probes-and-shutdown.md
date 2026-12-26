# Why do requests fail during deploys, or healthy pods get restarted?

Give readiness, liveness and startup three separate jobs, and make the application keep serving briefly after it is told to stop. Endpoint removal and the stop signal happen in parallel, so traffic can arrive at a pod that has already begun to exit.

## Three probes

| Probe | Question | On failure | Check |
| --- | --- | --- | --- |
| Readiness | Can this copy take a request now? | Removed from Service endpoints, left running | What only this copy can get wrong: started, warmed, not draining |
| Liveness | Is this process stuck beyond recovery? | Container killed and restarted | A trivial local response. No dependencies |
| Startup | Has it finished starting? | Killed after the window | Holds the other two off until it succeeds |

Defaults are a 10-second period, a 1-second timeout and 3 failures. One second is easy to exceed during a garbage collection pause or CPU throttling.

The common fault is one endpoint for both, pinging the database. When the database slows, every pod fails at once: readiness leaves the Service with no endpoints, and liveness restarts the whole fleet into a reconnect storm. A dependency that all copies share usually belongs in neither probe. Return a clear error or a degraded answer instead.

Do not encode a startup order between services. Each one starts, reports not ready, and retries until what it needs answers.

If you are unsure liveness helps, leave it out. A crashed process is restarted without it.

For slow starters use a startup probe in place of a large initial delay. `failureThreshold × periodSeconds` is the window, so 30 and 10 allow about five minutes while a fast start is still detected at once. Measure startup under the real CPU limit.

## Shutdown

On deletion the node agent runs any `preStop` hook, then sends the stop signal, and at the grace period (30 seconds by default) kills what is left. The clock starts before the hook, so hook and drain share it. At the same moment the endpoint is marked not ready, and proxies and load balancers learn of it some time later.

```yaml
terminationGracePeriodSeconds: 45
containers:
  - name: api
    command: ["/app/server"]        # exec form, so the signal reaches it
    lifecycle:
      preStop:
        sleep: { seconds: 10 }      # built in, on by default since 1.30, stable in 1.34
```

In order, the application should:

1. Keep accepting while the pause lets routing catch up.
2. On the signal, stop accepting new work, and ask clients on kept-alive connections to close.
3. Finish requests in flight, with a deadline shorter than the remaining grace.
4. Return unfinished queue messages, commit offsets, close pools, exit.

Traps:

- A shell that starts the application as a child receives the signal instead of it, and the pod waits out the whole grace period before a kill. Use the exec form, or `exec` in the script.
- The standard node proxy does not close established TCP connections. Long-lived streams need the application to close or hand them over.
- An external load balancer has its own deregistration delay. The pause must cover it.
- Longer grace periods slow rollouts and node drains. Work that takes many minutes should checkpoint and resume, not hold the pod.

## Helper containers

A helper started as a plain second container has no ordering: the application may call out before its proxy is up, and the proxy may exit while requests drain. Declare it as an init container with `restartPolicy: Always` (on by default since 1.29, stable in 1.33). It starts before the application, which waits until the helper is running and, if the helper has a startup probe, until that succeeds. It is stopped after the main containers, in reverse order. All of them share the one grace period.

A helper in the request path takes the service down with it, so decide whether readiness reflects its health. On older clusters, handle order in the application: retry at startup, and delay the helper's exit.

## Existing services

Add the pause and the drain first, since both are low risk. Before removing a liveness probe or changing its target, read the restart history to see whether it has ever restarted a truly stuck process.

**Verify.** In a test namespace, replace every pod under steady load and count failed requests: none. Slow the shared dependency and see no restarts. Delete one pod and time its exit, which should be well under the grace period. Start a pod under its real limits and see it not killed before ready.
