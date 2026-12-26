# Adding, changing or explaining a rate limit

A published limit is part of the contract. Callers size queues, schedules and plans around it.

**Choose four things from actual traffic.**

- **Who is counted.** Account or key for signed-in callers, user inside a large customer. Use the address only for anonymous traffic, since many people can share one, and do not tie a session to it, since a phone changes it between networks. How identity is trusted belongs to security.
- **Tiers.** Give anonymous callers a low limit and signed-in ones a higher limit that can be audited. Over HTTP, reject with 429.
- **What is counted.** Requests are fine if they cost about the same. If one search costs a hundred lookups, weight it or give it its own limit. Work held open for minutes needs a concurrency limit, not a rate.
- **What shape of traffic is welcome.**

| Scheme | Allows | Problem |
| --- | --- | --- |
| Fixed window | Simple counting | With 100 per minute, 100 at 0:59 and 100 at 1:00 pass: 200 in two seconds |
| Sliding window | No more than the limit in any window-length span, if every request time is kept. Weighted-counter versions only approximate it | More state, and the whole limit can still arrive at once |
| Token bucket | Bursts up to its size, then a steady rate | Two numbers to explain |

A long window hides peaks. Five thousand an hour may all arrive in the first ten seconds, so add a short limit if that hurts.

**The rejection.** Give it its own code, the limit that was hit and a wait as a duration. Clocks differ, so a timestamp alone misleads. Separate "you exceeded your quota" from "we are overloaded": the first caller should slow down, the second should wait and may have done nothing wrong. If every client is told the same reset moment, they all return at it, so spread the waits. Expose the remaining allowance if callers can use it.

Say whether a rejected request can have had an effect. It should not: check before doing work.

## Introducing one

Contacting callers, enforcing or lowering a limit, granting an extension and cutting access each need the service owner's authorization.

1. Measure who would be rejected, running the rule in log-only mode through a normal business cycle, including month end.
2. Contact those callers. Some have a bug, some need a bulk operation, some need a higher limit.
3. Publish it, then enforce with a grace period for existing callers. For a caller who breaks a usage rule, cite the written rule and help them comply before cutting access, unless the service is at risk now.
4. Watch rejections by caller afterwards. A flat total can hide one customer who is fully blocked.

On a **new** surface, start below what you can bear, since raising is easy. For existing ones, today's heaviest legitimate use is the starting point.

## Lowering one is a break

A job making 80 calls a minute runs well at a limit of 100 and fails for good at 20. With the same authorization, list callers above the new value, tell them with a date, and offer a plan, an extension or a cheaper way to do the same task. New accounts can take the new limit at once.

**When to act immediately.** The service owner can authorize limiting a caller or flood that threatens the service now. Keep it as narrow as possible, say why, and treat it as an incident measure, not as the new contract.

**Before granting an exception,** check whether callers loop over single reads because no bulk one exists. A better operation helps everyone, and an exception only helps one.

Limit your own services' calls too, since two that call each other can flood themselves, and drop counters for idle callers so memory does not grow.

Several servers counting separately let through a multiple of the limit. Decide whether approximate is acceptable. For protection it usually is. For billing it is not. What happens if the counter store fails is a decision for security and operations.

Verify in a test environment by crossing a window boundary with a burst, by obeying the stated wait with a client that then succeeds, by confirming a rejected write had no effect, and by checking that one noisy caller does not reduce another's allowance.
