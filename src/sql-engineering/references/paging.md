# How do I page through results without repeating or losing rows?

Ask for what comes after the last row already shown, called keyset paging, over a sort that no two rows share. `OFFSET` is acceptable when the set is small and capped, or when users truly need numbered pages.

An offset is a count of rows to throw away, so page 4,001 of 50 does the work of 4,001 pages. It also shifts under you: add a row ahead of the reader and one they have seen comes round again, delete one and another is skipped unseen.

## The order

A timestamp alone is not a safe sort key: one import can give thousands of rows the same value, and the rows on the far side of a page break are skipped. Add the primary key as the last sort column. Choose sort values that stay put, because a row that moves while someone pages can show up again or never. A nullable sort column needs its own branch in the condition, or the null rows drop out.

## The condition differs by engine

Index `(tenant_id, created_at, id)`, filter columns first. For newest first:

```sql
-- PostgreSQL: the row comparison uses the whole index
WHERE tenant_id = ? AND (created_at, id) < (?, ?)
ORDER BY created_at DESC, id DESC LIMIT 50;

-- MySQL: write it expanded
WHERE tenant_id = ?
  AND (created_at < ? OR (created_at = ? AND id < ?))
ORDER BY created_at DESC, id DESC LIMIT 50;
```

Do not swap them. In a test on 200,000 rows, MySQL used only `tenant_id` for the row form and read 4,051 entries to return 50. On 500,000 rows, PostgreSQL did the reverse with the expanded form: it applied the condition as a filter and threw away 16,001 rows. Comparing the two columns independently (`created_at < ? AND id < ?`) is wrong in both.

Mixed directions, such as name ascending and date descending, cannot use one row comparison. Write the expanded form and an index declared in those directions. On PostgreSQL, add a redundant bound on the leading sort column so the index has a range to start from:

```sql
WHERE name >= ? AND (name > ? OR (name = ? AND created_at < ?))
ORDER BY name, created_at DESC
```

## What it costs

You lose page numbers and cheap totals. Raise that before changing the screen, and offer search or a date picker instead of page 200. Where a count is wanted, ask whether a rough or capped figure will do. The cursor handed to callers should be opaque, so its parts can change.

## Reading a whole table while it changes

A job that reads everything should take one key range at a time (a few thousand rows), commit, and save where it got to, so that it can resume after a crash. This keeps cleanup of old row versions moving, which a single hours-long transaction blocks. The catch is that the ranges are read at different moments, so two accounts on either side of a transfer may not add up. When the figures must reconcile, export from a frozen copy, or hold one snapshot on purpose while load is low. Check that the driver streams instead of loading the whole result.

Incremental feeds built on `updated_at > last_run` leak in two ways. A row gets its timestamp before it commits, so a slow writer can land behind the mark you already saved. A deleted row never shows up. Reread a margin that exceeds your slowest write, make applying a row twice harmless, and keep a marker row for each deletion.

## Existing endpoints

Add a cursor parameter beside `page`, move callers over, then bound or remove the offset. Adding the tie-breaking column to the order is safe on its own, so do it first.

**Verify.** Give many rows one timestamp, then page to the end while a second session adds and removes rows: each row that existed throughout appears exactly once. The plan for page 1,000 should read no more than the plan for page 1.
