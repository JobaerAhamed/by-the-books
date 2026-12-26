# Handling events that arrive twice, late or out of order

You usually cannot change the sender, so make your side converge from whatever arrives.

**Sequence.**

1. Verify authenticity over the raw body, and that this sender has authority for the affected account.
2. Store the event durably under its documented identity scope, normally sender and event ID, adding subscription or account where the same ID can recur across them. If it already exists, acknowledge and stop.
3. Acknowledge within the sender's limit.
4. Process from the stored record, committing the effect and the processed mark together. Claim the record with a lock or conditional update in that transaction, so two workers cannot both apply it.

**Why inline work fails.** The sender waits 5 seconds and the handler takes 20. The sender records a failure and sends again while the first is still running. The handler creates its own duplicates, and more load makes it worse.

**Why the order matters.** Acknowledge before storing, and a crash loses the event. Mark it processed before the effect, and a crash skips it forever. Apply the effect first and mark later, and a crash applies it twice. An in-memory set of seen IDs fails on restart and across instances.

An external effect inside processing, such as an email, is outside the commit. Pass the provider a deduplication key built from the event identity and the effect. Where it cannot enforce one, accept a rare duplicate only for a harmless notice. Never automatically resend money or anything irreversible whose result is unknown.

## Deduplication is not ordering

The same event twice is one problem. Two different events in the wrong order is another, and the answer depends on what the event means.

| Event is | Example | Rule |
| --- | --- | --- |
| Snapshot | "Stock is 40, version 12" | Apply if newer than the version stored, else ignore |
| Independent delta | "Stock +5" | Apply each distinct ID once in any order. Never skip because a later one arrived |
| Ordered transition | "Paid", then "shipped" | Hold until the predecessor arrives, or fetch current state |
| Hint | "Order 9 changed" | Fetch current state and compare versions |

Compare the version and write in one conditional statement, or two workers can each pass the check and the older one can land last.

Events +5 (sequence 7) and +3 (sequence 8) arrive reversed. A handler that drops anything below the last sequence loses five units permanently. A snapshot handler that applies in arrival order has the opposite fault and moves back to an old value.

If the type is unclear, read what the payload says after both events. If the latest alone gives the full state, it is a snapshot.

**Gaps.** A missing sequence number, or a predecessor that never comes, needs a time limit, then a fetch of current state or a listing since the last position. Run a periodic comparison with the sender's API where the data matters, because an event never sent leaves no trace.

**Fetching instead of trusting the payload** avoids most ordering trouble, but the fetch can hit a lagging copy, deleted records return nothing, and a burst can exceed the API's limits. Compare versions and batch by resource.

**Answer the sender deliberately.**

- Temporary fault before storage: return failure so it retries.
- One stored event keeps failing: cap the attempts with growing delays, set it aside where someone can examine and resend it, and alert. Without the cap one bad message occupies worker after worker.
- Stored, but processing failed: you already accepted it. Retry from your own store.
- Unknown type: acknowledge and record it. Rejecting causes endless retries and may get the endpoint suspended.
- Malformed but authentic: store it aside with an alert.

**No event ID from the sender?** Derive one from fields that identify the occurrence, such as shipment, status and occurrence time. A hash of the body alone merges two genuine identical deltas.

Keep processed IDs longer than the sender's retry and replay horizon. For low volume with a cheap, repeat-safe effect, processing inline is fine if it reliably finishes within the limit.

Verify in a test environment by delivering one event twice at once, two distinct deltas reversed and then one again, and an old snapshot after a new one. Crash between each step. Each delta must count once and the newest snapshot must win.
