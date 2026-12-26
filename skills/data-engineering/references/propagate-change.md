# A saved change must also reach another system

The save commits in the database and something else has to follow: a search index, a message, an email, another store. Decide first what a missed or duplicated update costs.

**If a missed update matters, sequential writes are not enough.** Three separate failures:

1. Save, then crash before the second call. The change never arrives, and no error is recorded.
2. Publish first, then the transaction rolls back. Others act on something that did not happen.
3. Two edits save in order A, B but reach the index in order B, A. The index keeps the older one until someone edits again.

A retry loop in the handler helps only when the remote call fails and the process survives.

**Default: record the intent in the same transaction.** Insert a row in an outbox table along with the business change. A separate relay reads committed rows, delivers them, and marks them after success. A crash between delivery and marking causes a repeat, so delivery is "at least once, for as long as the relay keeps retrying", and consumers have to tolerate repeats. Decide what happens to a row that keeps failing: after a set number of attempts with growing delays, park it on a separate queue so that new work is not stuck behind it, alert, and know whether later rows for the same record may overtake it.

**The relay's hidden gap.** A poller that reads "id greater than the last one seen" loses rows. Transaction A takes id 101 and stays open. B takes 102 and commits. The poller reads 102 and moves its mark. A commits 101, which is never read. Generated numbers follow allocation, not commit order. Safe forms: claim undelivered rows by a flag under a lock that skips rows other workers hold, leaving them undelivered until delivery succeeds, or consume the engine's commit-ordered change stream. Waiting a few seconds only narrows the gap.

**Order.** Several relay workers, or skipping locked rows, reorder deliveries. If consumers need order, preserve it per record from the source through publication and consumption. Either serialize publication per key, or carry an authoritative sequence from the source and have consumers detect gaps and buffer or reconcile. Where each message holds the whole record, keeping the newest version is enough. A keyed partition preserves arrival order and cannot repair an earlier reversal: two relays can publish version 12 before 11 to the right partition. Global order is expensive and seldom required.

**What to send.** An ID alone ("product 7 changed") makes the consumer read current state, which repairs itself but adds load, and may read a lagging replica. Full state with a version avoids the callback, and its fields become a contract. When the engine's change log is already captured by the project, use it, but publish a deliberate shape, because raw table rows turn each internal column rename into someone else's outage. Watch retained log on the source: a consumer that stops can fill the primary's disk.

A slow consumer of a separate message log delays only itself and catches up later, which is the main reason to prefer a log to a shared transaction.

**When a direct write is right.** The copy is disposable, a miss is bounded by an expiry or a scheduled rebuild, and nobody acts irrevocably on it. Write after the commit, set the expiry, state the bound. An outbox there is machinery without a purpose. If the copy lives in the same database, no propagation is needed at all: update it in the transaction.

**What not to add.** In two-phase commit across different products, a prepared participant holds its locks until it learns the outcome, so an unreachable coordinator leaves them held. Within one engine that supports it natively, multi-node transactions are a normal feature.

**Emails and charges** go from the relay with the operation ID, and an unknown outcome stays unknown.

**Keep the copy rebuildable.** Name the authority, and write the job that rebuilds the copy from empty. A copy that accepts its own edits is a second authority with no tie-breaker, so settle that first. A rebuild races with live updates: the rebuild reads version 4, a live update writes 5, the rebuild then writes 4. Compare versions on write, keeping tombstones so that a deleted record cannot return, or build a new copy, replay the changes made since the start and switch readers over. To repair drift now, run that rebuild. To know about drift later, compare counts, and a sample of versions, on a schedule.

**Verify.** In a test environment, kill the process between the commit and the delivery, restart it, and see the copy converge. Hold one transaction open while a later one commits and the relay runs, then commit the first: both must arrive. Alert on the age of the oldest undelivered row.
