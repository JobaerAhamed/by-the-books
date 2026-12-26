# Write skew: two requests pass the same check and break a rule about a set of rows

Typical cases: two bookings for one slot, a second default address, the last admin removed, a team over its seat limit.

**How it fails.** Room 7 is free. Request A counts overlapping bookings and gets 0. Request B does the same and gets 0. A inserts and commits, B inserts and commits. Neither saw the other's row, neither waited, and both ran inside a transaction. Read committed and snapshot isolation both allow this write skew, because the two writes touch different rows, and the row that would have changed the answer is a phantom: it did not exist when either looked. Locking the rows that were read does not help when the answer was "no rows". The level's name is weak evidence: on some engines "repeatable read", or even "serializable", means snapshot. Look up which anomalies the configured level on this engine prevents.

**What each level usually stops.** Engines differ, so treat the names as a starting point.

| Level | Still possible |
| --- | --- |
| Read uncommitted | Everything below, plus dirty reads: seeing data that is later rolled back |
| Read committed | Non-repeatable reads (a row changes between two reads), phantoms, lost updates, write skew |
| Snapshot, often called repeatable read | Write skew. Some engines also lose updates |
| Serializable | None of these, at the price of aborts or blocking |

**Choose by the shape of the rule.** Take the first row that fits.

| Rule | Enforcement | Watch for |
| --- | --- | --- |
| At most one row per key, perhaps under a condition | Unique constraint, composite or partial | Nullable columns in the key are often treated as distinct, so duplicates slip in |
| No overlapping ranges | Range exclusion constraint if the engine has one, otherwise one row per slot under a unique key | A booking that spans slots inserts all its slot rows in one transaction, in a fixed order |
| A total or count under a limit | A counter on the parent row, changed by one conditional update in the same transaction as the insert | Every path that adds, removes or moves a member has to maintain it |
| At least one must remain, or a condition across several rows | Serialise writers on a parent row, or true serializable isolation | See below |

A constraint is the default because it also covers imports, scripts and code nobody has written yet. Treat the violation as the ordinary losing answer ("slot taken"), not as a server error. On engines where a violation aborts the whole transaction, use the insert-if-absent form or a savepoint; catching the error and carrying on in the same transaction fails.

**Serialising on a parent row.** Every writer first takes the same row (the room, the team), then checks, then writes. Three conditions make it hold:

1. Every writer follows it. One admin script that skips the lock reopens the race. Search for all writes to the table before relying on it.
2. The check runs on data read after the lock was granted. At read committed each statement usually sees fresh data. Under a transaction-wide snapshot, a request that waited for the lock may still read the snapshot taken before it waited, count the old rows and pass.
3. Where a snapshot is in force, update the parent row (bump a version) instead of only locking it, so the engine detects the conflict and refuses the stale transaction. Confirm that this engine does so.

Lock parents in one order when a transaction needs several, otherwise two requests deadlock.

**Serializable isolation.** It suits rules that are hard to express any other way. It holds only when all transactions touching the rule run at that level. Depending on the engine, it aborts conflicting transactions (serializable snapshot isolation), blocks them with locks until some deadlock (two-phase locking) or runs them one at a time. Keep these transactions short. A refused one has to be rerun whole, including the reads and the decision, with a cap on attempts. Keep emails and remote calls outside the block that reruns.

**When not to prevent it.** If the business has said a brief violation is acceptable and repairable (sell slightly over, then refund), write without coordination, and ship the detector and the repair in the same change. That a repair is technically possible does not show that anyone has accepted it. Ask, or keep the rule.

**When no single store sees every writer** (separate services, several write leaders, shards whose key is not part of the rule), a local constraint covers only its own part. Route the decision through one owner, partition so the rule's key lives in one place, or schedule a query that counts violations and alerts someone.

**In an unfamiliar store**, find the transaction, conditional write or create-if-absent primitive, read how many records it covers, and give the conflicting thing a deterministic key (`room7#2025-03-01T10`) so that two creations collide.

**Verify.** In a disposable environment with production's engine, version and isolation level, use an interleaving that suits the protection. For the unprotected version, synchronize both writers after the check to expose the race. For a locking version, pause the first after it acquires its lock, start the second and confirm that it waits or receives the documented conflict, then release the first. A second writer that waits for the lock can never reach a barrier placed after the check. Verify the final invariant and both outcomes: one success and one defined refusal. Bound every wait. Repeat with every other writer of the table. An in-memory substitute has different isolation, so a pass there says nothing.
