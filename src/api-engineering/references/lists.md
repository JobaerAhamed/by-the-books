# Designing a list, its paging and its filters

**Look at the existing lists first.** If forty endpoints return bare arrays with an offset, the forty-first should too, and generated clients depend on it. Say what that form gives up. A separate, deliberate move to a new form can follow. The defaults below are for a new API or one with no settled pattern.

**Page before you need to.** Adding a page limit later truncates existing callers without an error. Return an object holding the items and a continuation token, even for a list that is small now. A set with a small, documented, hard maximum may be returned whole.

**The end is an absent token, not a short page.** A server that filters after fetching, or stops at a time budget, can return 3 items, or none, and still have more. State this in the contract. Clients that stop on a short page lose data.

**Cursor or offset.** Rows are sorted newest first, 10 per page. The caller reads page one, then someone inserts a row. Page two at offset 10 starts with the old tenth row again. If a row on page one is deleted instead, row eleven is never returned. A cursor resumes after the last key seen, so neither happens, and with an index on the sort order deep pages cost about the same as the first.

| Choose offset if | Choose cursor if |
| --- | --- |
| People jump to page 7, the set is modest and small errors are harmless | Data changes during reading, sets are large, or callers export or sync |

**A cursor needs a unique order.** Sorting by creation time alone breaks on ties: with five rows in one millisecond and the page ending at the third, "after this time" skips two. Add the ID as a second key. Ordering by a mutable field such as last update lets rows move while being read. For sync, order it ascending, so an edited row moves ahead and is at worst repeated. In descending order an unread row that is edited jumps behind the cursor and is missed. Deleted rows, and rows that stop matching the filter, never appear in such a list, so for sync return deletion markers for a stated period or tell callers to compare against a periodic full pass. A transaction that commits late with an earlier time or position can also be missed. Page over a commit-ordered log, or expose only positions before the oldest transaction still open. Overlapping ranges closes the gap only if the database enforces a maximum transaction time shorter than the overlap, and readers must then drop repeats.

**Token rules.**

- Opaque in practice, by encrypting it or by handing out a random reference to state kept on the server. Signing stops callers forging a token but not reading it, so a signed token must hold nothing sensitive, and its contents may still be relied on.
- Bound to the filters and order it was made with. Reject a token used with different ones.
- Not a grant. Check permission on every page.
- If it expires, use a distinct error that tells the caller to restart, not an empty page.

**Page size** is the caller's maximum. The server may return fewer. Document the default and cap, and say whether a larger request is reduced or refused.

**State what a full pass sees.** Most lists are live: changes during the pass may or may not appear. If callers need one consistent moment, offer an export from a snapshot.

**Filters.** Offering a few beats having callers download everything. Reject an unknown or misspelled filter. If `statsu=closed` is ignored, the caller gets every record and may then delete them. On a live list that has ignored them, starting to reject is a break: log what callers send first. Named parameters suit a few exact matches. An expression string suits growth, with a documented grammar, bounded cost and no lookups across resources. Allow only sort fields you can serve from an index.

**Totals** look free at a thousand rows and dominate the query at a hundred million. Leave them out, or name the field as an estimate so it can become one. A separate count call lets those who need it pay for it.

**Changing a list that is live** is a compatibility question: old callers must keep the complete result or get an explicit error.

Verify on test data by paging while inserting and deleting, with several rows sharing a sort value: every untouched row appears exactly once. Return a short page with a token and check the client continues. Send a misspelled filter and a token with changed filters, and expect errors.
