# Filling a new column or table while the application keeps writing

A backfill competes with users, and finishing the loop does not show that the data is right.

**Who else writes the source?** List every writer: current instances, old instances still draining, workers, scheduled jobs, admin scripts, other services. If any of them writes only the old column, this happens: row 12 is backfilled, an old worker changes the old column at 14:02, and the new column keeps the earlier value. A job that selects "new column is null" never looks at row 12 again. Close it in one of these ways:

- wait until no such writer exists, and check by observing versions and connections, not by the deploy having finished;
- keep the columns in step inside the database with a trigger for the duration, which covers writers you do not control. Watch its cost, and avoid two triggers updating each other;
- if neither is possible, repeat a reconcile pass, and do not switch reads until such writers have stopped. A pass repairs the past only.

**Do not overwrite a newer value.** The job reads the old value, the application updates both columns, the job writes what it computed from the earlier read. Let one statement compute from the current row, and touch only rows that differ: set new to f(old) where new differs from f(old), null included. If the computation needs application code, make the write conditional on the old value or version it read, and revisit the rows that fail.

While reads use the old column, it is the authority and the repair direction is old to new. After reads and edits move to the new one, the direction reverses. Running the first job again at that point destroys edits, so remove or disable it.

**Pace.**

1. Walk by primary key range, not by offset and not by rescanning for unfilled rows. Start small and size batches from measurements.
2. One transaction per batch, with a pause. Aim for well under a second, because row locks last until commit.
3. Save the last key, so that a restart continues.
4. Watch replica lag, lock waits and disk. Pause above a limit, and resume by itself when it falls.
5. Expect side effects of touching each row: triggers, updated-at columns, change-capture events and cache invalidations. A hundred million no-op updates can flood every downstream consumer. Decide which should fire.

Work out the duration before starting: 200 million rows at 2,000 per second is about 28 hours. If that is too slow, consider building a new table and switching, or filling lazily on read with the job for the remainder.

**Rows that do not convert.** Some will not: an unparseable address, a currency nobody mapped. Record them in a list with the reason and get a decision. A default such as "unknown" that looks like real data hides the loss. A job that stops at the first bad row will stop often.

**Gate for switching reads.**

- Count rows where new differs from f(old). Total counts can match while values do not.
- Run it repeatedly with live traffic. Zero once may be luck. Zero over a period that includes the weekly job is evidence.
- Where the logic is not a simple function, read both in the application, serve the old value, and record differences without logging personal content.
- Tighten constraints after this, not before.

**When it can be simple.** A small table where every writer of the old form, including jobs, imports and queued work, is stopped or upgraded together: one statement in the migration will do. For a constant value, many engines add a defaulted column without rewriting, so no backfill is needed.

**Verify.** In a test, backfill a row, then have the previous release update the old column, and check what the new reader returns. Interleave an application update between the job's read and its write. Kill the job midway and restart it. The mismatch count ends at zero in all three.
