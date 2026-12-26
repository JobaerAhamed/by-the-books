# How do I change a table while the application is running?

Expand, then contract: add the new shape, make the code work with both, move the data, and remove the old shape only after nothing uses it. Old and new code run side by side during any rolling deploy, so each step must work with the release before it.

## The order of a rename or type change

1. Add the new column, nullable or with a constant default.
2. Deploy code that writes both and still reads the old one.
3. Backfill the old rows in batches.
4. Deploy code that reads the new one, still writing both, so rollback stays safe.
5. Stop writing the old one. If it is not null without a default, add a default or drop the constraint first, or inserts fail.
6. Once no deployed or recently deployed code reads it, drop it in a separate release.

A direct `RENAME` breaks every running instance that uses the old name. Dropping a column is the step that cannot be undone, so check reports, jobs and other services that read the table first.

## The lock wait

A migration that needs an exclusive lock waits behind any open transaction that has touched the table. On PostgreSQL and MySQL, later queries, plain reads included, then queue behind the waiting migration. A 40-row table can take the site down this way. Make the migration give up after a second or two and try again later. Hunt for the transaction in the way if it keeps failing. Do not batch several strong locks into one transaction, where the first is held until the last statement finishes. Killing that session discards whatever it had done, which needs someone with the authority to decide.

## Backfill

Run it outside the schema change, as a job that can stop and restart.

```sql
UPDATE account SET email_normalized = lower(email)
WHERE id > ? AND id <= ? AND email_normalized IS NULL;
```

- Walk by primary key ranges, commit each batch, store the last key.
- Size batches to finish in well under a second, and pause when replicas lag or latency rises.
- Make repeats harmless (`IS NULL` above), and do not overwrite a value that new code has already written.
- Start only when no instance of the previous release is still writing, or rows without the new value slip in behind the job.
- Finish by comparing, not only by counting nulls. An old instance may have changed `email` after a new one filled `email_normalized`, and `IS NULL` skips that row. Once old writers are gone, correct every row where the two disagree, reach zero, then add the constraint and switch reads.

## Constraints and indexes

Query for offending rows first and settle their fate with whoever owns the data. Where the engine can add a constraint unchecked and validate it separately, do that. Build indexes with the online form, which can fail and leave partial work, so check before retrying.

## When a simple change is enough

The application is stopped and nothing else is connected, including reports and replication. Or the table is new and nothing reads it yet. A catalogue-only change (adding an optional column) needs the lock limit but no expand and contract.

Which statements lock, rewrite or run online depends on the engine and version. Read the version in production before predicting, and state the expected algorithm where the engine allows.

**Verify.** Rehearse against realistic volume while something reads and writes. With a second console sitting inside a transaction that touched the table, the migration must back off and the other traffic must not stall. Then run it unblocked and record the duration and replica lag. Run the previous release's tests against the new schema.
