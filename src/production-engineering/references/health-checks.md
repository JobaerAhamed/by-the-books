# What should a health check test?

Start from what the platform does when it fails, then test only what that action can repair.

| Question | Action on failure | Should test | Should leave out |
| --- | --- | --- | --- |
| Is this process beyond recovery? | Restart it | The process can still make progress: its loop turns, its workers are not deadlocked | Databases, caches, other services |
| Should this instance get traffic? | Remove it from routing | Local conditions: started, warmed, own workers accepting work, not shutting down. A connection pool drained by a slow shared store is not a local fault, so do not test it here | Shared dependencies, by default |
| Has it finished starting? | Hold the other checks | Same as the first, with a long allowance | |
| Is the service working for users? | Alert a person | A real operation end to end, dependencies included | Any link to automatic restarts |

## What goes wrong when they are mixed

The database slows from 5 ms to 900 ms. The health check pings it with an 800 ms limit, and the platform restarts instances after two failures. Within seconds every instance fails together and restarts. All of them open new connections, with cold caches, against the database that was already struggling. A slowdown that would have hurt some requests has become a full outage that sustains itself.

Moving the ping to the traffic check is gentler and still wrong as a default. All instances fail it together, so routing has nowhere to send anyone, including users of pages that need no database.

## When a dependency may count

- The fault is specific to the instance: its own network path, credentials or a local disk. Removing it helps, because others are fine. Compare with peers or require some other evidence before concluding that.
- The instance can do nothing at all without the dependency and routing has another place to send traffic, such as another region. Then a regional check may use it, with a cap on how many can be removed at once.
- A client library wedges after a disconnect and only a restart cures it. Test for that local condition, such as no successful call for minutes while a fresh connection works, and fix the library.

If the balancer can keep routing to all when most report unhealthy, that helps when checks fail together for a shared reason. Enable it only where serving from an unready instance is merely degraded. Where an unready instance would give wrong or unsafe answers, such as with configuration or authorization data not loaded, refuse instead.

## Keep a busy instance alive

A check served by the same exhausted worker pool fails exactly when load is high. The restart removes capacity and makes the rest busier. Give the check a separate thread or listener, a small cost and a tolerant threshold. But a check on its own healthy thread can answer cheerfully while all the real workers are deadlocked, so have it read a progress marker that the workers update. Make workers update it while idle too, bound every dependency wait, and set the marker's age limit well above the longest such wait, so that neither a quiet period nor a slow shared dependency looks like a deadlock.

Choose timing from consequences. Restarts are expensive, so allow a minute or so of failure. Routing changes are cheap and may react within seconds. Slow starters need a separate starting allowance. Otherwise they are killed just before becoming ready, over and over.

## Starting in any order

Do not make services start in a fixed sequence. Each one starts, reports that it is not ready, and retries what it needs, because the same thing happens again whenever a dependency restarts.

## Restarting as a repair

When memory may be corrupt, throwing the process away and starting fresh beats nursing it along, so let a supervisor crash and replace a broken component. A replacement may redo work its predecessor half finished, so make that work safe to repeat. Limit how often: after a few restarts in a short window, back off and alert, or one bad input or missing setting becomes a restart storm.

## Contents of the response

Answer yes or no publicly. Put versions, pool use, breaker states and dependency status on an operator-only page or in telemetry. They help diagnosis, and they also tell strangers what you run. Profilers, debug pages and metrics belong on the same operator-only listener.

One-shot jobs need exit codes and freshness alerts, not probes. In an unfamiliar platform, find the default action, interval, timeout and failure count for each check before editing any of them.

**Verify.** In a test environment, under load: slow the shared dependency, and no instance is restarted or removed. Deadlock one instance's workers, and only that one is restarted. Start an instance with a slow warm-up, and it gets no traffic before it can answer.
