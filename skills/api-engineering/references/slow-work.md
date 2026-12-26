# The work takes longer than a request can wait

The limit is the shortest timeout on the path: client, proxy, load balancer, server. Raising one moves the failure to the next. If the slow case can approach that limit, return a handle.

**Contract.**

1. Start returns quickly with an operation identity, after the operation is durably recorded.
2. Fetch returns the state: queued, running, succeeded, failed or cancelled. Finished states never change.
3. Success carries the result or where to get it. Failure carries an error in the usual shape.

Use the project's existing job or status convention if it has one.

**Make starting repeatable.** Callers that timed out ask again. The same intent returns the existing operation, running or finished. Decide what "same intent" means. For a report it is the parameters **and** the data date. Matching parameters alone hands Tuesday's caller Monday's report. Let callers ask explicitly for a fresh run. A caller-supplied key separates "I am retrying" from "run it again". A database uniqueness rule, scoped to the account and operation, on the caller key or on the intent plus a run number, handles two simultaneous starts, which a lookup before enqueueing does not. Let it cover finished operations for as long as they are retained, because a rule on active work alone lets a late duplicate run again just after the first finishes. An explicit fresh run gets a new key or run number.

**Two failure layers.** Fetching an operation that failed is a successful fetch with a failure inside. A failed fetch means the lookup did not work, or the operation is unknown. If a failed job reads as a server error, clients retry the lookup forever and monitoring blames the wrong component.

**Work that dies silently.** A crashed worker leaves an operation running for ever, and the caller polls for ever. Record a heartbeat or lease and have something else resolve expired ones. An expired lease does not prove the old worker stopped, so first make its late writes fail, for example with a lease number checked at commit. Rerun only if the work is repeat-safe or resumes from a checkpoint, and its outside calls are deduplicated. Otherwise mark it failed and say what was applied, unless an outside effect is unresolved: then show it as unknown until reconciled.

The trigger can be lost too. Write the job in the same transaction as the operation, or have a sweep enqueue operations that have stayed queued too long. Have each worker claim the operation before starting, so a job enqueued twice runs once. Do not enqueue before the commit, since a worker may look for a row that is not there yet.

**Waiting.** Suggest a polling interval in the response, and slow it for long jobs. A blocking wait with a bounded duration can be a separate call. Completion pushes are a convenience and can be lost, so keep fetching authoritative.

**Cancel** only if you can stop safely. It is a request: the work may finish first, and the final state must say which happened. State whether partial effects remain.

**Progress** should be something true, such as items done of a known total. If the total is unknown, report the phase. A percentage that sits at 99 teaches callers to restart.

**Retention.** Say how long finished operations and their output stay, and return a distinct "expired" instead of "not found", which reads as "never started". Results with their own life belong in their own resource. Check access on every fetch, since a guessable handle exposes another tenant's report.

**Separate configuring from running** when the same job repeats, is scheduled, or is configured by one person and run by another: a stored job with a run action.

**When not to.** If work reliably finishes well inside the limit, answer directly, because polling adds client code and failure handling. If it is usually fast and sometimes slow, you may answer directly when done in time and return the handle otherwise, but document both forms from the start. For high-volume samples such as metrics, accept and forget, and document the visibility delay.

Verify in a test environment by starting the slow case and measuring time to the handle. Start the same intent twice at once and count runs. Kill the worker midway and confirm the operation reaches a final state or is visibly held as unknown. Fetch a failed one, an expired one and one owned by another account.
