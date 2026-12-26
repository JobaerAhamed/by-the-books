# A list, export or sync reads more rows than expected

A query without a limit works for as long as the table is small. Find where the bound is: in the query, in a page size the caller cannot raise freely, or in a documented fact about the data such as "at most 12 per account, enforced".

**Paging.** The default for growing data is to continue from the last row seen. Offset is right for small bounded sets and for screens where people really jump to page 37 of 40.

Why offset degrades: `OFFSET 200000 LIMIT 50` reads at least 200,050 rows or index entries and discards 200,000. It is also inconsistent. If one row is inserted at the top between two requests, the last row of page 1 appears again on page 2, and a deletion makes one vanish.

Continuing by key:

1. Order by columns that together are unique, usually the sort column plus the primary key. With created_at alone, 80 rows from one bulk import share a timestamp and a page boundary inside them loses rows.
2. Ask for rows after the last pair: `(created_at, id) < (?, ?)` for descending order. Where row comparison is missing or poorly indexed, write `created_at < ? OR (created_at = ? AND id < ?)` and check the plan. Comparing the two columns independently is a common bug.
3. Index in the same order, with the filter columns first.
4. Prefer a sort column that does not change. Paging by updated_at, a row edited during the walk jumps and is seen twice or not at all.
5. Prefer sort columns that are not nullable. Otherwise fix where nulls sort and write the continuation condition to match, since a comparison with null matches nothing, and test page boundaries on both sides of the null group.

The cost is losing "page 37" and cheap totals. If the interface has those, say so, and offer filters or jump-to-date. A count you must show can be an estimate, labelled as one from the start. What the cursor looks like to external callers is an interface question.

**Exports and batch jobs.** Read in key-ordered chunks of perhaps 1,000 to 10,000 rows, each in a short transaction, and store the last key so that a restart continues. One long read transaction on a multi-version engine keeps old row versions alive for its duration, so a two-hour export can bloat every busy table. The tradeoff is consistency: chunks are not one moment in time, and debits and credits read an hour apart will not balance. If the output must be one point in time, read a copy that is not changing (a restored copy, or a replica with replay paused), or accept one long transaction at an isolation level that keeps a single snapshot, knowingly and off-peak. Keep the driver from buffering the whole result, which many do unless told to stream.

**Incremental sync, "everything changed since last time".** `updated_at > last_run` has two holes. A transaction may set the timestamp at 12:00:01 and commit at 12:00:09, after the 12:00:05 run has moved past it. And deleted rows do not appear at all. Overlap the window by more than the longest transaction and apply repeats harmlessly, which holds only if transaction time is actually capped, so reconcile periodically as well. Or read the engine's change log. Handle deletions with a tombstone or a periodic full comparison of keys.

**Loading children.** A page of 50 orders that lazily loads items issues 51 queries. Fetch the items for the 50 IDs together. A plain join with a limit counts joined rows, so 50 rows may be four orders. Limit the parents first, then join. One parent with 100,000 children needs its own limit.

**Large ID lists** hit parameter limits and build a new plan for each length. Beyond a few hundred, load the IDs into a temporary table or pass one array.

**Verify.** In a test environment, seed production-scale data including a block of identical timestamps. Walk all pages while another session inserts and deletes: each row that existed throughout is seen exactly once. Compare rows examined on the first and a deep page. They should be about equal.
