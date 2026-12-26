# The write also charges a card, sends a message or calls another system

No local transaction covers the remote side. The aim is a record that always shows what might have happened, plus a path that resolves it.

**The failure.** Your handler inserts a ledger row, calls the provider, then commits. The provider charges, the connection drops, the transaction rolls back. The customer is charged and you have no record. Reversing the order is no better: a crash after commit and before the call leaves a paid order that was never charged.

**Default sequence.**

1. In one local transaction, record the intent as `pending` with an operation ID you generate, and commit.
2. Call the remote system outside any open transaction, passing that ID as its deduplication key or reference. A held transaction pins locks and connections for as long as the provider is slow.
3. Record the definite answer: succeeded or refused.
4. A timeout or ambiguous error changes nothing. The state stays pending, and the caller is told it is pending, not failed.
5. A recovery worker takes old pending records and resolves each one.

A process can die between any two steps, so the worker is part of the design, not a later addition. It claims each record before acting, which keeps workers from normally resolving the same one. A claim whose worker died must be taken over, and the first worker may still be running, so make the remote call safe under the same operation ID and make local writes from the old claim fail. Without remote deduplication, do not take over a claim by resending money or anything irreversible: hold the item as unknown.

**How the worker resolves an unknown.**

| The remote system offers | Do |
| --- | --- |
| Deduplication by your key | Resend with the same key, inside its documented retention |
| Lookup by your reference | Query first. Treat "not found" as final only once the original call can no longer arrive or complete, and the provider says the lookup shows every completed effect |
| A report or statement | Match it periodically, and hold the item as unknown until then |
| None of these | Choose which error you accept, below |

Compare retention periods. If the provider forgets keys after a day and your worker runs after a weekend outage, a resend is a fresh charge. Beyond the window, look up instead of resending, and leave the item pending for a person unless the answer is final as above.

**When the remote side cannot deduplicate or answer.** Mark the attempt before sending. For money or anything a person cannot undo, never resend an unknown automatically: leave it pending and route it to someone who can check. For a harmless notice, resend and accept an occasional duplicate. State the choice, because no design gives both without help from the other side.

**A refund is a new effect, not an undo.** It can fail, it is visible to the customer, others may already have acted on the first effect, and it needs its own operation ID. Being able to refund does not permit a charge without authorization.

**Several effects in one request.** Order them so the likeliest failure comes first and the least reversible last. Give each its own record, or a retry after partial success repeats the ones that worked. Move notices out of the request: one failing should not fail an order that was paid.

Combine this with a caller key at your own boundary. The caller's key stops two requests creating two intents, and the operation ID stops one intent causing two remote effects. Neither replaces the other.

**When less is enough.** If the remote effect is only a read, or a duplicate has no cost, call it inline and let the caller retry.

Verify in a test environment against a stand-in provider that applies the effect and then drops the connection, and one that never answers, sends a byte at a time or returns garbage. Kill the process after each step in turn. After recovery there must be exactly one remote effect, or an item visibly held as unknown, and never a caller told "failed" for something that succeeded.
