# Should this resource keep a history that callers can read?

Keep one only where a caller has a stated need: showing what a contract said when it was signed, comparing versions, or going back after a bad edit. History costs storage and permission decisions, and is hard to withdraw once linked. If the need is only to know who changed what, an audit log that is not part of the API is usually enough.

**Shape, when it is needed.**

- A revision is the same resource at one moment, not a second kind of object. It carries the same fields plus a revision ID and the time it was made.
- Use random revision IDs. Sequential ones reveal how often a record changes and leave visible holes when one is removed.
- Address it from the resource's own identity, such as `documents/42@a7f3` or `/documents/42/revisions/a7f3`, whichever the project's naming allows. The bare identity keeps meaning the current state.
- List revisions newest first and page them from the start, since the number only grows.

**Say what creates one.** Every write is predictable and grows fast. An explicit "save a version" call keeps history small but has gaps the caller chose. Name which one the contract promises, because callers who assume the first will rely on revisions that were never made.

**Restore adds, it does not rewrite.** Restoring copies an old revision into a new current one. The mistake and its correction both stay visible, and references to later revisions keep working.

**Old revisions still hold what you removed.** A password, a key or personal data pasted into a record survives every later edit. Purging does not make a leaked credential safe: tell its owner it needs rotating, and say whether backups and other copies still hold the data. Provide a way to permanently delete a single revision before history ships, restrict who may call it, and say what a caller sees when it asks for a deleted one. Who may read old revisions needs its own decision: access removed from a field today should not be recoverable from yesterday's copy.

**Retention.** State how long revisions are kept and what deleting the resource does to them. A bound can be a count or an age. Lowering it later removes things callers hold IDs for, so treat that as a break.

Verify by editing, restoring and listing through the API, then purging a revision that held a planted test secret and confirming no read, list or export still returns it.
