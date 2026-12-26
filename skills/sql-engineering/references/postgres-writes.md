# PostgreSQL: how do constraints and upserts behave when two writes collide?

Declare the rule as a constraint and treat its violation as the ordinary losing answer. An application check before the insert cannot see a row that another transaction has not committed.

## Constraints that carry rules

- **Live rows only.** `CREATE UNIQUE INDEX ON project (tenant_id, name) WHERE deleted_at IS NULL;`
- **Nulls.** A unique constraint admits any number of nulls. From version 15, `UNIQUE NULLS NOT DISTINCT` allows one.
- **No overlap.** `EXCLUDE USING gist (room_id WITH =, during WITH &&)`, with the `btree_gist` extension for the plain column. Half-open ranges `[)` let one booking start exactly when another ends. Add `WHERE (status <> 'cancelled')` if cancelled rows stay.
- **Referencing columns** of a foreign key are not indexed automatically. Without an index, deleting a parent scans the child table.
- **Checks** pass when the expression is null. `CHECK (q > 0)` accepts a null `q`, so add `NOT NULL` if it is required.

## Upserts

`INSERT ... ON CONFLICT` is atomic against concurrent inserts, which a select followed by an insert is not.

- Name the conflict target. For a partial unique index, repeat its predicate: `ON CONFLICT (tenant_id, name) WHERE deleted_at IS NULL`. Without the predicate the statement fails with "no unique or exclusion constraint matching".
- A conflict on any other unique constraint still raises an error.
- `DO NOTHING RETURNING id` returns no row on a conflict. Code that expects one must select it afterwards.
- Version 19 adds `ON CONFLICT DO SELECT ... RETURNING`, which returns the existing row. On earlier versions a `DO UPDATE` that sets a column to itself also returns it, but it writes a new row version and fires update triggers.
- `ON CONFLICT` cannot use an exclusion constraint for `DO UPDATE`.

## Reading new rows in commit order (outbox polling)

The simple form is a relay that takes undelivered rows with `FOR UPDATE SKIP LOCKED`. It loses nothing and does not preserve order.

Position by sequence id alone does lose rows: a row can take a lower number and commit after a higher one was already read. Where the table stores `pg_current_xact_id()` (version 13 and later), read only rows whose value is below `pg_snapshot_xmin(pg_current_snapshot())`, and keep the position as the pair (transaction ID, row id).

The price and the limits:

- A long transaction that has been assigned an ID, normally one that writes or locks rows, delays delivery from anywhere in the cluster.
- The order does not match the order in which one record was changed: a transaction that got its ID early can update the record late. Carry a per-record version if consumers need order.
- A logical dump keeps the stored IDs while the new server restarts its counter, so restored rows can sit above the limit and stay unread. Before restarting the relay, restamp undelivered rows with the new server's ID and reset the position.

## Existing tables

Count violations before adding a constraint, decide with the owner what each class becomes, and fix the writers first. Deleting rows to make the constraint pass is data loss.

**Verify.** From a plain client, try the duplicate, the overlap and the null that the rule should refuse, plus one that it should allow (a deleted predecessor, a touching range). Then run the same insert from two sessions, committing the first while the second waits.
