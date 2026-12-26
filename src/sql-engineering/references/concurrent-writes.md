# Two requests change the same data at once: how do I keep the rule true?

Protect the rule in the database, across every writer, in the strongest form that can express it. A transaction by itself does not: two can read the same state, both pass the check and both write. Name the isolation level you rely on, since defaults and level names mean different things on different engines.

## Match the protection to the rule

The rows are ordered from strongest and cheapest to most involved.

| Rule | Protection |
| --- | --- |
| At most one per key, or no overlap | Unique or exclusion constraint. The violation is the losing answer |
| New value computed from the stored value (stock, balance, counter) | One conditional update: `SET n = n - 1 WHERE id = ? AND n >= 1`. Zero rows means refused |
| A decision in application code, within one request | Lock the row first (`SELECT ... FOR UPDATE`), then read, decide, write |
| An edit form or remote client that reads now and saves later | A version column sent out with the record and required back |
| A state change | Put the expected state in the condition: `WHERE id = ? AND state = 'pending'` |
| A limit over many rows (seats, at least one admin) | Keep a tally on the parent and increment it only while under the limit; failing that, funnel writers through the parent row, or run them all serializable |

A version check:

```sql
UPDATE ticket SET priority = ?, version = version + 1
WHERE id = ? AND version = ?;
```

If nothing was updated, someone else saved first: tell the caller and let them look again. Reloading and saving anyway brings the lost update back.

## Conditions that make it hold

- **Every writer follows it.** A lock or version is only a convention, unlike a constraint: imports, jobs and console fixes can ignore it. Grep for everything that writes the table before trusting one.
- **The check runs on data read after the lock.** A snapshot taken before the wait does not include what the previous holder committed. In PostgreSQL at repeatable read, update the parent instead of only locking it, and the stale transaction is refused. MySQL does not refuse it: take the parent lock as the first statement, or make the check itself a locking read.
- **One lock order** across transactions, or they deadlock.
- **No network call inside.** A transaction that waits for a payment provider holds its locks and connection for as long as the provider takes. Save the intent and commit, make the call with that intent's key, then record the answer in a second transaction that first confirms the row is still as you left it. Set a server-side idle-in-transaction limit where the engine has one.
- **Frameworks write whole objects.** Log what the mapper really sends: an unchanged column written back can undo another save, and hand-written SQL bypasses its version column.

## Retry the whole transaction

Serialization failures and deadlocks mean the engine refused this attempt. Start over from the first read, because what you decided may no longer hold. Cap the attempts and add random delay between them. Retrying only the failed statement acts on stale decisions. Anything sent from inside the block is sent again on each attempt. A connection lost during commit is unknown, not failed: look up the outcome by an operation id before repeating.

## When no protection is needed

Append-only rows, a column with one writer by construction, or a preference where the last write is the wanted one. Say which applies. A limit the business can tolerate breaking briefly may be checked and repaired afterwards, but only if someone has accepted that.

**Verify.** Open two consoles against the same engine, version and isolation level as production. Let the first take its lock or write, start the second, confirm it waits or is refused, then commit the first. Check the final data and both answers. Then fire many more buyers than there is stock, for instance 50 at 20 items: exactly 20 succeed. Do this for each code path that writes.
