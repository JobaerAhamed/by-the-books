# What breaks while old and new versions run together?

Old and new code overlap during any gradual release, and again whenever the release is rolled back. The overlap lasts as long as the slowest thing carrying the old form: a delayed job, a queued message, an open browser tab, a mobile client.

When a change cannot land as one verified edit, introduce the replacement alongside the existing form, migrate its users in batches that each pass the project's checks, and delete the existing form only once usage data shows nothing still depends on it. A fresh search is enough only when every possible user, stored value and running process lies inside what was searched. Name who finishes the migration and by when, because an announcement alone moves nobody. A private form with a few users in one place takes a single edit instead.

## Find every surface the two versions share

| Surface | How it fails | Compatible step |
| --- | --- | --- |
| Table or document | New release renames a column in its first step, and the old instances still serving query a name that is gone | Add, write both, copy old rows, move readers, stop old writes, remove in a later release |
| Record rewritten by old code | Old build saves without the field it does not know | Update named fields only, or preserve unknown ones |
| Queued message | Old worker receives a new shape and crashes, is retried and crashes the next | Ship workers that accept both, then start producing the new shape |
| Cache entry | Old code reads a value serialized by new code | Put a format version in the key. First release a build that still uses the old key but invalidates both keys on every write. Start using the new key only once no older instance remains, and keep invalidating both until no running or rollback build reads the old key. If that is not possible, give new entries a lifetime no longer than the staleness you can accept. Budget for the cold start |
| Session or signed cookie | User alternates between versions and is logged out each time | Accept both before issuing the new form |
| Call between services | New caller uses an operation the old instances lack | Release the provider everywhere, then the caller |
| Page and its assets | Page from new instances requests a file that only new instances hold | Keep both sets of assets available to all instances |
| Leader or scheduled job | Old and new both believe they own the work, or disagree on progress format | Keep progress format compatible, make the work repeat-safe |

The recurring order is: teach every reader the new form, then let writers produce it, then retire the old form. Reversing the first two is the usual mistake.

## Walk one change through

Renaming `customer_ref` to `account_id` with twelve instances replaced one at a time:

1. Add `account_id`, nullable. Old code that names its columns is unaffected.
2. Release code that writes both and reads the old one.
3. Once no instance or worker older than step 2 remains, copy the older rows, and reconcile any where the two differ, treating the old column as the truth since old code writes only that one. Set the new column from the old inside the update itself, never from a value read earlier, so that a concurrent write is not overwritten.
4. Release code that reads the new one and still writes both. Rollback to step 2 stays safe.
5. Relax the old column first: make `customer_ref` nullable or give it a default, and move any unique or foreign-key constraint that later code relies on to `account_id`. Then release code that stops writing the old one. From here rollback goes no further than step 4.
6. Drop the old column, with the data owner's approval, after the rollback window and after checking for scripts, reports and exports that use it.

Done in one release, the migration lands while eleven old instances still query the old name, so they fail until replaced. A rollback then fails for the same reason. The project's own migration practice governs locking and copying at volume.

## Decide how much ceremony is justified

- **Purely additive and ignored by old code**: one release.
- **The meaning changes but the shape does not**: treat as incompatible. A duration that moves from seconds to milliseconds passes every schema check. Use a new name.
- **The system accepts a full stop**: change in one step, record the downtime as chosen, and plan how to restore data if the start fails. This is the honest option for a single-instance product with a maintenance window.
- **Consumers outside your control**: overlap is measured in months and governed by the published contract, not by this release.

Watch each step in production before the next. Several steps merged into one deploy restore the original hazard.

**Verify.** For each adjacent pair of releases, run the older build against data and messages written by the newer one, and the newer against the older. Include one delayed job and one replayed message. Confirm from usage data that the old form is idle before removing it.
