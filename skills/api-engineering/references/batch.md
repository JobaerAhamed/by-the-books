# One request carries many items

**First ask whether a batch is the answer.** If callers loop because no filtered read exists, add the filter. If they need everything, offer an export. Batches help when a caller really has many independent writes or a list of known identities.

**All or nothing, or per item?**

| All or nothing | Per item |
| --- | --- |
| Items form one unit, such as the lines of a journal entry | Items are unrelated, such as contacts to import |
| All live in one transactional store | They cross stores, partitions or outside systems |
| The size is small | One bad row should not block 9,999 good ones |

Default to all or nothing for small batches in one store, since the caller has one outcome to handle. Do not promise it if any item has an external effect: a rollback does not recall an email.

**Partial results done properly.**

- Return one result per item, matched by position **and** by an identifier the caller supplied. Failed items get the normal error shape.
- Make overall success hard to misread. A client that checks only the top-level status will believe all succeeded, so put failed counts at the top and document it. If the API has a convention for this, follow it.
- Mark each item as applied, rejected or unknown.

**Repeating a batch.** A hundred creates are sent, 63 commit, the connection drops. The caller knows nothing. One key for the whole request helps only if the outcome is stored as a whole. For per-item processing, each item needs its own key, so a resend finds 63 already done and applies 37. If the caller regroups failures into a new batch, only per-item keys still work. Without them, an import run twice doubles the data.

**Limits.** Publish the maximum count and bytes, and refuse a larger one before doing any work. Never process the first 500 and ignore the rest. Charge rate limits by item, or a batch becomes the way around them. A batch that can approach the request timeout should return a trackable operation.

**Order and duplicates.** Say whether items are applied in order. If the same record appears twice, refuse it or define that order decides. Silent last-wins under parallel processing gives random results.

**Authorization is per item.** Checking the first, or only the parent, lets a caller slip in someone else's record.

**Batch reads.** For missing items, return a per-item "not found" if a stale identity is routine. Fail the whole request if any absence means the caller's assumption is wrong. Do not return a shorter list with no explanation.

**Import and export.** An import needs a stable external identifier per record and is not a restore. Say whether an export reads from one snapshot.

**For an existing batch** with all-or-nothing behavior, switching to partial results is a break, because old callers read any success as complete.

**Refuse conflicts, do not guess.** An item whose parent contradicts the one named for the whole batch, a copy that would break the destination's rules or an over-length value is an error. Silently choosing one, or truncating, is unpredictable and can destroy data.

Verify in a test environment with one invalid item among ten, a dropped reply after some commits followed by a full resend, the failures alone resent in a new batch, a duplicate item, one item from another account, and one more than the maximum.
