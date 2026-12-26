# Is the first slice healthy enough to continue?

A slice helps only if it could have shown the problem. Decide what comparison, sample and time would reveal a bad release before looking at any graph.

## Compare like with like

Run the slice against instances of the old version over the same minutes with the same traffic mix. Comparing with yesterday mixes the release with the time of day, a campaign or a dependency's bad hour. If the old fleet is long-running and warm, start a few fresh old-version instances as the control, or give the slice time to warm. A cold cache makes a good build look slow.

Check that the slice receives representative work. Routing by user or tenant can give it one huge customer or none. Routing each request separately can bounce one user between versions and break a multi-step flow, so keep assignment stable for user-visible changes.

## Work out what the sample can show

These are fixed-sample planning approximations for independent observations. The zero-failure rows use a one-sided 95% bound. The comparison rows assume roughly 80% power and a two-sided 5% significance level with equal groups, so the old-version control needs as many requests as the slice. Recalculate for the required sensitivity, clustering and monitoring rule. Repeatedly testing and stopping at the first apparent difference requires a sequentially valid procedure.

| Situation | Requests needed in the slice |
| --- | --- |
| No failures seen, want 95% confidence the true rate is below 1% | about 300 |
| Same, below 0.1% | about 3,000 |
| Detect failures doubling from 0.1% to 0.2% | roughly 24,000 on each side |
| Detect failures rising from 1% to 5% | a few hundred on each side |

At 2,000 requests a second in total, a 1% slice sees 24,000 in twenty minutes. If the slice itself receives one a second, it takes almost seven hours, and a 1% slice of a service that handles one a second in total would need about four weeks. So with modest traffic, look for large breakage in the slice, and do not claim it ruled out small regressions. Rare operations need their own count: 10,000 requests with four refunds say nothing about refunds.

These figures assume independent requests. One customer retrying in a loop is one event, not five hundred.

## Pick signals that can fail

- User outcomes first: success of the operation, its latency distribution, wrong or empty results where they can be detected.
- Then leading signs per instance: memory slope, pool waiting, garbage-collection time, restarts.
- Then what the slice does to others: calls per request to each dependency, new error classes, database load. A slice at 1% that makes ten times the queries looks healthy until it is at 100%.
- Break results down by route and client type. An average hides one broken path.

An intermediate cache can keep serving the old version's good answers, so the slice shows no errors until entries expire. Bypass it for the comparison or wait past the lifetime.

## Decide

| Result | Action |
| --- | --- |
| Halt condition met | Stop widening. Send the slice back if the old version can live with what the slice wrote, otherwise contain it by disabling the path or stopping its writes. Investigate after |
| Slice better or equal, sample sufficient | Continue |
| Ambiguous, or sample too small | Hold at this size and extend. Do not widen to get more data unless the harm of a bad result at that size is acceptable |
| Both versions got worse together | Either an outside fault or the slice harming something shared. Pause, then compare the start time and the slice's load on shared stores, locks, caches and queues. If they line up, or it cannot be ruled out quickly, withdraw or contain the slice as for a met halt condition |
| Surprising improvement | Treat as unexplained. Missing work, such as a skipped write, also makes requests faster |

Set the halt threshold from tolerable harm. A slice of 5% failing completely for ten minutes costs as much as half a minute of total outage. Automate the halt when the signal is trustworthy. A tired person watching a graph approves almost anything.

**Verify.** Replay the rule against a past bad release or an injected fault in a test environment: it halts. Replay it against a known good release: it continues. Passing both shows that the rule distinguishes these examples. Check more historical releases, traffic mixes and failure modes before relying on automatic promotion or rollback.

## Comparing old and new logic side by side

When the question is whether a rewrite gives the same answers, run both on real inputs, return the old result and record differences and timing. Treat it as an experiment with a stated expectation and an end. The new path must have no side effects, the extra load on shared dependencies must be affordable, its failure or slowness must not reach the caller, and known harmless differences such as ordering or timestamps are filtered before judging.
