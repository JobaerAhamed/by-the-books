# A schema or stored format changes while old code is running

Old code outlives the deploy: instances still draining, workers restarted weekly, scripts, reports, and the previous release for as long as you might roll back. Each intermediate state has to work for all of them. Give schema changes the same versioning, review and tests as code, since they are harder to undo.

When a change cannot land as one verified edit, introduce the replacement alongside the existing form, migrate its users in batches that each pass the project's checks, and delete the existing form only once usage data shows nothing still depends on it. A fresh search is enough only when every possible user, stored value and running process lies inside what was searched. Name who finishes the migration and by when, because an announcement alone moves nobody. A private form with a few users in one place takes a single edit instead.

**First, can it be avoided?** A rename can live in the mapping layer or a view and cost one deploy. A new meaning for an old column is worse than a new column, because old readers will misread it without an error.

**What breaks the previous release.**

| Change | Breaks | Safe order |
| --- | --- | --- |
| Drop or rename a column | Reads and writes naming it, and mappers that list all columns | Drop: make it nullable or defaulted if it is required, release code that ignores it, then drop. Rename: treat it as a replacement column, in the order below |
| Required column without a default | Inserts from old code | Nullable or defaulted, writers fill it, backfill, then require |
| Tighter rule | Old writes that violate it | Fix writers, clean data, then enforce |
| New value in a status column | Readers with an exhaustive switch | Readers that tolerate it, then writers that produce it |
| Change of type or unit | Readers and writers of the old form, silently for a unit | New column |
| Added column | Usually nothing, except `SELECT *` consumers and inserts without a column list | Name columns in every query and insert, and search for the ones that do not |

**Order for a replacement column.**

1. Add the new column, optional.
2. Release writers that set both. Reads stay on the old one, which remains the authority.
3. When no writer of the earlier kind remains, or a trigger covers them, backfill and reconcile.
4. Switch reads once measured mismatches are zero and stay zero. Keep writing both, so that a rollback finds current data.
5. When rollback past step 4 is no longer needed, first make the old column nullable or give it a default, along with any check, trigger or unique rule that needs it. Then release code that stops writing it. Otherwise each insert from the new code fails.
6. In a later release, and with the data owner's approval, drop it alone. A down script can recreate the column but not its contents, so first check query logs for reports, exports and replication consumers, and keep a copy or a restore point.

Each number is a separate deploy because its safety depends on the previous one being complete everywhere. Give the sequence an owner and an end date, or the project keeps two columns for good.

**Migration files.** One that has been merged or applied to a shared environment is history. Editing it gives you environments that ran the old text and never the new, or a checksum failure on deploy. Write a new migration, even for a typo. One that exists only on your machine may be rewritten freely. The narrow exception is a file that would destroy data or cannot run where it is still pending: coordinate, fix it, and repair the environments that did run it by hand. Keep required reference data in migrations too, and large data movement out of them.

**Stored payloads** (serialised blobs, queued messages, cached objects, files). There is no single moment of change, because old records stay until rewritten.

- New readers accept the old shapes, or a version number selects the reader.
- Old code that loads, edits and saves a record must keep fields it does not know. Otherwise a field added on Tuesday is erased by an old worker on Wednesday. If it cannot, hold back the new field until the old code is gone.
- Do not reuse a removed field's name or number for something else.
- Avoid formats tied to one language's class layout, where renaming a class makes old data unreadable.

**When one step is right.** A single cutover works when all incompatible readers and writers can be stopped or upgraded together, stored and queued data is covered, and recovery fits the approved window. A stopped application is not enough on its own: check workers, scheduled jobs, external consumers, stored messages, the binaries a rollback would start and any standby environment. A disposable environment with no compatibility obligations can use a simpler migration. Then use one new versioned script, timed on a copy, with a restore point, a pass criterion and the last moment at which going back still fits in the window. Imposing a six-step rollout there adds risk and ignores a decision already made.

**Verify.** After each step, run the tests of every release that may still be running, or that a rollback would start, against the resulting schema. In staging, run both releases together, edit one record from each in turn, and check that neither loses the other's change.
