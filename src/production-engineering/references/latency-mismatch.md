# Users say it is slow, but the dashboard looks fine

Trust both and look for what the measurement leaves out. The usual gap is between what is averaged, where the clock starts and whose requests are counted.

## Check the measurement first

| Blind spot | Effect | Test |
| --- | --- | --- |
| Average | 99 requests at 50 ms and one at 10 s average about 150 ms | Look at p95, p99 and the maximum |
| Percentiles averaged over instances or time | The result is no percentile of anything. A sick instance is diluted | Merge histograms, then take the percentile. Or view each instance |
| Clock starts in the handler | Time in the accept queue, proxy or worker queue is missing | Compare with timing at the balancer or client |
| All operations in one series | Fast health checks and cached reads swamp the export | Split by operation. Leave out probe traffic |
| Failures counted as fast | A quick rejection improves the figure | Show successes and failures separately |
| Users who gave up | A cancelled request may be logged as short, or not at all | Record cancellation with the time elapsed |
| Coarse buckets | p99 is only as precise as its bucket and may stop at the highest finite boundary | Compare with raw records |
| Slow part is after the server | Network, asset download, rendering, a chain of ten calls | Measure in the client, by user action |

If timing at the balancer, including queue time, shows the servers fast for the entire user action, the cause is outside them. Say so and hand over the evidence.

## Many calls make rare slowness common

A shipment screen that makes 40 lookups, each slow 1% of the time, is slow for about 33% of views (1 − 0.99^40) if the lookups are independent and the screen waits for all of them. With five it is about 5%. Each service meets its own p99 and the screen still disappoints. Measure at the level of the user's action. Then make fewer calls, run them in parallel, leave optional ones out after a deadline, or cut the tail of the common dependency.

When the delay belongs to one copy and not to the work, ask another. If a call is still open after the time most calls need, send it again elsewhere, use the first answer and cancel the other (a hedged request). The wait sets the price: resending after the p95 adds about 5% more calls, after the p98 about 2%. Wait at least that p95, cap the extra load at a few percent, and pick a replica that differs in process, machine or data copy. Do this only for operations that are safe to repeat. Under general overload it makes things worse.

## Compare slow with normal

Do not start from the component you suspect. Take the slow requests and a matching set of normal ones over the same period. For every recorded field ask where the two sets differ: tenant, version, instance, region, input size, dependency, flag. A field that covers 90% of the slow and 5% of the normal is the lead. Filter to it and repeat. Then take one example and read its time split.

| Time is spent | Direction |
| --- | --- |
| Waiting for a worker or connection | Saturation, or something holding them. Adding capacity may help |
| Waiting for a lock or a row | Contention. Adding instances makes it worse |
| Inside one dependency | Its own waiting, or an expensive request of yours |
| Many small calls in sequence | One query per item. Batch them |
| Own processing | Profile this input. Size matters more than average cost |
| Unaccounted | Missing instrumentation, a runtime pause or a throttled processor |

A shared field is correlation. Confirm by predicting something else: if it is large exports, a synthetic large export for another tenant is slow as well.

An overall figure can hide one customer completely. A payroll service handles 200,000 requests a day, and one employer's month-end run is 2,000 of them. All 2,000 can be slow while the service still reports 99% good. Read the percentile for each large account on its own, since a big account can take paths that small ones never reach.

If the needed field was never recorded, add it and wait for the next occurrence. Guessing costs more.

**Verify.** The new view shows the reported slowness for a known affected user at the known time. After the fix, compare the same segment and the same percentile. An improved overall average does not prove it.
