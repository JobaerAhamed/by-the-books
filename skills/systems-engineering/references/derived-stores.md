# The same data lives in several stores or services and they disagree

Draw the stores and an arrow for each write. For each fact, one store is the record and the others are derived. A derived store with two incoming arrows, or a fact with two records, is the place to look first.

The common fault is the **dual write**: one handler writes to a database and then to a second system. Four things go wrong, and none raises an error in the store that is left behind:

1. The process stops between the writes.
2. The second write fails or times out and is swallowed.
3. The first transaction rolls back after the second system was told.
4. Two edits race. A saves 10, B saves 12, B updates the index, then A updates it. The database says 12 and the index says 10 until someone edits again.

A retry repairs only the second, and can make the fourth more likely.

## The default

Let only the record take writes. Capture the intent to propagate together with the change, either in the same transaction or from the store's own change log, and update each derived store from that. Most derivations need order per record, not one order for the whole system, so partition by record identifier. A relay that reads pending rows by "number higher than the last one seen" can skip a row whose transaction commits late, so mark rows as sent or use the store's log. Writing the pending rows in the same transaction as the change is the **transactional outbox**.

Publishing an event from application code after commit is the same two-step write with a different second system.

The reverse case: use the direct write when losing it is acceptable and stated, for example a usage counter, a cache entry with a short expiry, or a courtesy notification. A propagation pipeline for those costs more than the loss. A nightly comparison that repairs differences may also be enough when a day of error is tolerable.

## Applying changes safely

What a receiver may do with a late or repeated message depends on what the message says:

| Message | Repeated | Out of order |
| --- | --- | --- |
| Full current state with a version | Harmless | Keep the higher version and drop the older |
| A difference, such as "stock +5" | Must be detected by event identity and applied once | Safe if the operations commute. Dropping the older one loses stock |
| A step, such as "paid" then "shipped" | Detect by identity | Hold until the missing step arrives, or fetch current state |
| Only an identifier: "order 7 changed" | Harmless | Fetch current state from an up-to-date source, then apply by version, since two fetches can also finish in reverse |

"Ignore anything older" is right only for state applied by version. A deletion needs a version as well, kept until no older update can still arrive, by delivery, replay or restore, or a late update brings the record back. Record the event identity in the same transaction as its effect, or a crash between them applies it twice. A store that cannot do both at once needs an effect that is safe to repeat, such as writing the whole record under its identifier with a version condition.

## Between services

Publish an event designed for others. Raw row changes make each private column a contract. A store the same service owns, such as its search index, can be fed from raw changes.

Replaying history must not repeat real-world effects. Separate the code that updates a view from the code that sends email or charges a card, so a rebuild runs only the first.

## Repairing one that has already drifted

Stopping new drift does not correct old records. Fix the write path, then rebuild from the record into a new copy, compare, and switch readers. If changes arrive during the rebuild, capture them and apply them afterwards by version. Measure the mismatch count before and after, since "we have not seen it again" proves little about a fault that occurs every few weeks.

## Alternatives to rule out

To bring stores together after the fact, start from how long a copy may lag. If the gap should be as small as possible when the caller gets an answer, a coordinator that calls each store in turn shortens it when all goes well, but answers slower and needs recorded progress and compensation because it can stop between two stores. If the copy should follow soon after, published changes are fast and independent but need failure handling and a dead-letter queue. If it can wait hours, a periodic sync job is simple and slow, and reaches into another owner's data.

A transaction spanning both systems is rarely available, and ties the record's availability to the copy's. If both sets of data are in one database, the answer is simpler: use one transaction.

Verify for each derived store, in a test environment: stop its feed, make two edits to one record, deliver them in reverse and one of them twice, and confirm that the store matches the record. Then rebuild it from empty and compare counts and a sample of contents.
