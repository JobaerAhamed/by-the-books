# My batch job or scheduled task ran twice, never finished or silently stopped

Write the work so that running it twice or resuming it halfway is harmless, give every Job a deadline, and alert on the age of the last success. No setting makes a scheduled task run exactly once.

## One Job

```yaml
spec:
  backoffLimit: 4
  activeDeadlineSeconds: 3600
  ttlSecondsAfterFinished: 86400
  template:
    spec:
      restartPolicy: Never
      containers:
        - { name: report, image: "registry.example/report@sha256:..." }
```

- `backoffLimit` defaults to 6, with growing delays between retries.
- `activeDeadlineSeconds` covers the whole Job and wins over the retry limit. Without it a hung process runs for ever.
- `restartPolicy: Never` keeps failed pods and their logs. `OnFailure` restarts in place and the logs are easy to lose.
- A pod failure policy (stable since 1.31) can fail at once on an exit code that retrying cannot fix, and ignore disruptions such as a drain so that they do not use up retries.
- A replacement pod may start while the old one is still terminating. Set `podReplacementPolicy: Failed` (stable since 1.34) when two must not overlap.

## Scheduled

```yaml
kind: CronJob
spec:
  schedule: "17 2 * * *"
  timeZone: "Etc/UTC"               # stable since 1.27
  concurrencyPolicy: Forbid
  startingDeadlineSeconds: 600
```

- Occasionally two Jobs are created for one time, or none.
- `concurrencyPolicy` defaults to `Allow`, so a slow run piles up. `Forbid` skips the new one, which may still start late if its deadline has not passed. `Replace` kills the running one.
- Keep the starting deadline well above ten seconds, or the controller may never start it.
- Unsuspending a CronJob that has no starting deadline immediately runs the most recent missed time.
- Choose off-peak minutes and vary them across services. Everything scheduled on the hour arrives together.
- In a time zone with daylight saving, a time can be skipped or repeated, so prefer UTC.

Where a missed run is better than a double one, such as sending payments, use `Forbid` and record the period processed in your own store with a unique key. Where a run must not be lost, have each run work from that record, "everything not yet done", instead of "yesterday".

## Long work

Process in small batches and commit a checkpoint with each, so an eviction costs one batch. For many independent items, use an indexed Job or a queue with workers. A worker can receive the same item twice, so key each effect by the item. Count attempts and set aside an item that keeps failing, rather than letting it take down worker after worker.

A backlog after an outage deserves a decision: some items are stale and should be dropped, not replayed at full speed against a recovering system. Cap parallelism from what the downstream can take.

## A helper that keeps the Job alive

A plain second container that never exits, such as a proxy or log shipper, stops the Job from completing. Declare it as an init container with `restartPolicy: Always`, so that it is stopped once the main container finishes (on by default since 1.29, stable in 1.33).

## Existing jobs

Before changing concurrency or deadlines, check how long runs really take and whether any have overlapped. Make the work repeat-safe first: the settings only reduce how often it matters.

**Verify.** In a test namespace, delete the pod halfway through, then start a second Job for the same period. The results are complete and nothing is doubled. Make the job fail and see an alert when the last success is older than the schedule allows.
