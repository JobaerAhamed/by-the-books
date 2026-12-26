---
name: data-engineering
description: "Use this skill when stored data is wrong, slow or at risk: double bookings, oversold stock, lost edits, a message applied twice, stale reads after a save, a cache or search index out of sync, slow queries, too many connections. Also for schema migrations, backfills, choosing a database or store, table design, bulk deletes, sharding, backups and restores. Not for warehouse pipelines."
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# Data engineering

Code can be redeployed; lost or wrong data cannot. Look first at the statement or migration, every other writer of that data, and the engine, version and isolation level. Keep the project's store and migration tool unless changing them is the task. Each arrow leads to the steps, limits and exceptions its line leaves out. Before you answer, open the one or two that match the case; skip them only for a quick question with little at stake.

## Rules that settle most arguments

1. **A transaction does not stop two requests passing the same check.** Under read committed or snapshot isolation both can take the last slot (write skew).
2. **Read, compute in code, write back loses updates,** even inside a transaction on many engines.
3. **Anything can run twice.** Record a stable ID under a unique constraint, in the same transaction as the effect.
4. **Every copy is stale until proven otherwise.** Decide money, stock and access on the authoritative row.
5. **Old code is still running.** Expand, migrate, contract: add, write both, backfill, switch reads, drop later.
6. **Integrity outranks freshness.** A late copy catches up; corrupt, lost and missed data do not.
7. **A replica is not a backup.** It copies your mistakes.

## Correct under concurrency

- **A check, then a write that depends on it** (free slot, seat limit): a unique or exclusion constraint, or a counter updated with its limit in the condition. → [set rule race](references/set-rule-race.md)
- **No constraint can express the rule:** every writer locks the same parent row, then checks in a new statement at read committed, since a snapshot level can still show old rows. Or all run serializable with a full rerun. → [set rule race](references/set-rule-race.md)
- **One save overwrites another:** compute in the statement, or write only if the version read is still current. Return the conflict; do not reload and overwrite. → [lost update](references/lost-update.md)
- **A write may repeat or arrive late:** it must not undo newer state, as a plain upsert can. Drop older messages only if each carries whole state and a source version, not a change. → [repeated write](references/repeated-write.md)
- **A deadlock or serialization failure:** rerun the whole transaction a few times, with remote calls outside it. → [database errors](references/database-errors.md)
- **A caught database error:** never report success; only the constraint you expected means "taken".
- **A connection lost at commit, or during an autocommitted statement:** the outcome is unknown. → [database errors](references/database-errors.md)
- **Pending work in a table, overlapping cron runs, or a worker that sends or charges:** claim small leased batches; make each task safe to repeat. → [table queue](references/table-queue.md)

## Copies, reads and speed

- **A change must reach another system:** if a miss matters, commit an outbox row with the change and relay it, in order per record where order matters. → [propagate change](references/propagate-change.md)
- **A cache:** fix the query first. Put tenant and permissions in the key, expire, delete after commit, and load test it empty, outside production. → [cache](references/cache.md), [capacity](references/cache-capacity.md)
- **A saved edit vanishes, then returns:** confirm a lagging replica served the read, then send post-save reads and decisions to the primary. → [stale read](references/stale-read.md)
- **A slow query:** read the measured plan on real volume before indexing. It runs the statement, so time a write only on an isolated copy with outside effects off, and a heavy read off the busy primary. → [slow query](references/slow-query.md)
- **A growing list, export or sync:** page from the last unique key; offset suits small sets. "Changed since last time" misses late commits and deletions. → [large read](references/large-read.md)
- **A total too costly per read:** store it, rebuildable from detail. → [precomputed read](references/precomputed-read.md), [event-time buckets](references/event-time-buckets.md)
- **Latest row per group:** rank rows with a unique tie-breaker. → [group winner](references/group-winner.md)

## Shape, capacity and change

- **What the schema enforces:** required, unique, reference and range rules, exact money types. On existing data, count violations and let the owner decide; do not delete rows to fit. → [constraints and types](references/constraints-and-types.md)
- **A table design:** test it against the main queries and updates; a list stored and shown whole may stay packed. → [table shape](references/table-shape.md)
- **Stored JSON changes on a re-save, or old documents fail to load:** update only your own keys, keep unknown ones, and test against a sample from each release. → [stored documents](references/stored-documents.md)
- **Another kind of store:** only for a measured need or stated requirement. → [store choice](references/store-choice.md)
- **Connections exhausted:** check pool size × maximum instances, and connections held across remote calls. → [connections](references/connections.md)
- **A transaction-mode pooler:** keep session settings and locks transaction-scoped, or they reach the next client.
- **Sharding:** name the limit or residency rule one node cannot meet. → [sharding](references/sharding.md)
- **Splitting a shared database:** one writer per table first; a way back, or an approved point of no return, before the new server takes writes. → [split database](references/split-database.md)
- **Dropping or renaming in a live schema:** confirm nothing reads the old shape and keep a restore point. → [schema rollout](references/schema-rollout.md)
- **Releasing code that stops writing a column:** first make it nullable or defaulted, or inserts fail.
- **One-step schema change:** only if every old reader and writer, rollback builds and queued data included, changes together. → [schema rollout](references/schema-rollout.md)
- **Filling existing rows:** get every writer maintaining the new form first, and never overwrite a newer value. Compare values before switching reads. → [backfill](references/backfill.md)
- **A migration may block:** set a short lock wait, even on a tiny table, and rehearse on a production-sized copy. → [migration locks](references/migration-locks.md)
- **An online index build:** it waits for older transactions, so a short lock limit can abort it. Give it a longer one, and clear a failed build before a retry. → [migration locks](references/migration-locks.md)
- **A migration already run in a shared environment:** add a new one.

## Losing and recovering data

- **Bulk delete or overwrite:** check the input's source, environment and completeness, cap the count, recheck eligibility in the delete, and keep a way back unless erasure must be immediate. → [bulk delete](references/bulk-delete.md)
- **A bulk delete with a failed, partial or implausible selection, or an empty keep list:** abort until a person clears it.
- **Undo, archive or erasure:** settle which. A deletion mark is not erasure, and erasures are reapplied after a restore. → [soft delete](references/soft-delete.md)
- **Bad data was written:** stop the source, save the current rows, then repair only rows the fault wrote, conditional on the state you inspected. → [data repair](references/data-repair.md)
- **"Is it backed up?"** Unknown until restored somewhere that cannot send or charge. → [restore readiness](references/restore-readiness.md)
- **Promoting a replica:** unreplicated writes are lost; get that approved and fence the old primary first. → [restore readiness](references/restore-readiness.md)

If a skill for this repository's language, framework, database or platform is installed, open it as well: it holds the version limits and the code this one leaves out.

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

A timeout means unknown, not failed, and finding no record proves nothing while the first attempt can still land. Repeat only if one of these holds: repeating is harmless; the receiver still deduplicates the same operation ID with the same arguments; or the first attempt can no longer take effect and the authoritative record, read after that point, shows nothing. Otherwise leave it pending until a definitive answer or a person settles it. Do not refund or undo it on a guess.

- Confirm the database and environment before any write. Keep parameter values out of logs.

## Finish

Size the answer to the question. Give the interleaving, crash point or volume that breaks it, the smallest fix, its cost and what would change the choice. Label assumptions. Give one test that fails without the fix, [on production's engine](references/database-tests.md).
