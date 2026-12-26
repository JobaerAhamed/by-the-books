# The same write arrives twice, late or out of order

Retries, redeliveries and reruns happen. The write has to be correct under repetition, and separately under reordering. Those are different properties, and deduplication gives only the first.

**Twice.** A setting named "exactly once" covers the hop it is configured on. A consumer that commits its debit and dies before acknowledging will see the message again. Close it in the database:

1. Take an identifier for the intent that stays the same across retries (operation ID, message ID). An ID generated per attempt, or a tracing ID, does not qualify.
2. In one transaction, insert it into a table with a unique constraint and apply the effect.
3. If the insert finds it present, make no change and acknowledge. If the stored intent differs from this one (same ID, other amount or target), report an error instead.

The order "check whether seen, apply, then record" fails between any two steps. An in-memory or cache-only record of seen IDs disappears in the restart that causes the redelivery. Scope the key to the consumer or operation, since two consumers can both need message 81. Keep keys longer than the longest possible redelivery, including a manual replay from a dead-letter queue, then prune them. How callers supply a key and what response a repeat receives belong to the interface contract.

**"It is an upsert, so repeating is safe" needs proof.** Repeating is harmless only if nothing changed in between and nothing else happens. Create an order as pending, approve it, then receive the create again: an upsert sets it back to pending. An upsert that adds to a counter, touches an updated-at that others poll, or fires a trigger is not repeatable either. Use insert-if-absent for creations, and a version or expected state for changes.

**Out of order.** Decide what the message carries.

| Message means | Correct handling | Handling that corrupts |
| --- | --- | --- |
| Whole current state, with a version from the source | Apply if newer than stored, drop if older, comparing in the writing statement | Comparing arrival times or clocks from different machines |
| A change to add ("+5 received") | Apply each once by ID, in any order | Dropping "older" ones: +5 then +3 arriving reversed loses the 5 |
| A step in a sequence ("shipped" after "paid") | Apply if it follows the stored state, otherwise hold and wait for the gap, or reread the source | Skipping the gap, or rejecting the early one permanently |

If the source can choose, whole state with a version is the easiest to consume and repairs itself on the next message. Changes are needed when several sources contribute to one figure. Deletions need a version as well: keep a tombstone long enough that a delayed update cannot recreate the row.

Gaps in changes or steps cannot be noticed from the messages that did arrive. Carry a per-record sequence, or compare with the source on a schedule and correct the difference.

**Effects outside the database.** The unique key cannot undo an email or a charge at a remote provider. Record the intent in the transaction, perform the call from a worker, and pass the provider the same operation ID if it deduplicates. If the outcome is unknown and the provider does not deduplicate, or its deduplication window has passed, look the operation up before trying again. A "not found" soon after a timeout is inconclusive, because the first request may still be in progress. Repeat only if the provider's authoritative record, read after the first request can no longer take effect, still shows nothing: it may have succeeded with only the reply lost. If that cannot be established, hold it for a person, and do not refund or release meanwhile.

**Bulk imports** restarted midway follow the same rule: a unique key from the source row.

**Which way to err** when you cannot have both. A repeated resize or index update wastes a little work, so stay available and allow it. A repeated payment does harm, so stop and wait instead.

**When no key is needed.** The whole operation sets the same value, has one source, triggers nothing and cannot arrive after a newer one. Write down that reasoning where the handler lives.

**Verify.** In a test environment, deliver one message twice, once in sequence and once in parallel, and assert one effect. Then create, update and replay the create: the update must survive. For additive messages deliver two distinct ones reversed and repeat one: both count exactly once.
