---
name: sql-engineering
description: "Use this skill for any SQL work: before writing, changing or reviewing a query, table, index or migration, even inside application code, and for any question about how PostgreSQL or MySQL behaves, such as wrong or doubled results, nulls, slow plans, paging, races, locks, isolation, poolers, replicas or recovery. Not for choosing a kind of database, or for other data stores."
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# SQL engineering

Most SQL bugs return an answer, and the answer is wrong: a sum counted twice, a row lost to a null, a rule two sessions broke together. Look first at the engine and its version, then the table definitions, the indexes and the plan of the real statement. Each arrow leads to the SQL, versions and exceptions its line leaves out. Before you answer or write SQL, open the one or two that match, plus the file for your engine when locks, versions or schema changes matter. Skip them only for a quick question with little at stake.

**New tables and queries:** follow the defaults here. **Existing ones:** keep the project's style, count what already breaks a rule before adding it, and change a live table in steps.

## Rules that settle most arguments

1. **Say what one row means** before joining or summing. Every join to a table with many matches multiplies the rest.
2. **Put the rule in the database,** where every writer meets it: a constraint first, then a conditional update, then a lock.
3. **Null is "unknown".** `<>`, `NOT IN` and `CHECK` all treat it in ways people do not expect.
4. **Read the plan before adding an index.** An index costs every write.
5. **A transaction does not stop a race by itself.** Name the isolation level, and rerun the whole transaction when the engine refuses it.
6. **Bind values, and give every write a condition.** Names and sort directions come from a fixed list.

## Queries

- **Totals too high, or duplicate rows:** aggregate each child to the parent's grain, then join. `DISTINCT` hides the fault and drops real rows. → [result grain](references/result-grain.md)
- **Latest row per group:** rank with a unique tie-breaker; `MAX(date)` beside ungrouped columns is refused, or with strict grouping off returns them from another row. → [result grain](references/result-grain.md)
- **Rows missing:** a null in `<>` or `NOT IN`, or a filter on the outer table in `WHERE`. → [nulls](references/nulls.md)
- **Slow:** the measured plan with real parameters. Equality columns first, then the sort column. It runs the statement, so time a write only on an isolated copy. → [indexes and plans](references/indexes-and-plans.md)
- **A growing list or an export:** continue from the last row in a unique order; the fast form of that condition differs by engine. → [paging](references/paging.md)
- **SQL in application code:** bound values, no write whose filters can all be empty, and the same number of queries for one row and fifty. → [query review](references/query-review.md)

## Tables and writers

- **Designing a table:** unique rules beside the generated id, exact money, zoned times, no lists in a column and no attribute tables. → [table design](references/table-design.md)
- **Two requests at once:** one conditional update, a unique key or a parent lock, and no network call inside the transaction. Every writer must follow it. → [concurrent writes](references/concurrent-writes.md)
- **Changing a live table:** expand, write both, backfill in batches, read the new, then remove. Set a short lock wait, even for a tiny table. → [schema changes](references/schema-changes.md)

## Your engine

- **PostgreSQL:** [locks and isolation](references/postgres-locks.md) · [constraints and upserts](references/postgres-writes.md) · [schema changes](references/postgres-schema-changes.md) (what rewrites, `NOT VALID`, failed concurrent builds) · [poolers and session state](references/postgres-sessions.md) · [replicas and recovery](references/postgres-recovery.md)
- **MySQL:** [locks and isolation](references/mysql-locks.md) (repeatable read loses updates silently) · [constraints and upserts](references/mysql-writes.md) (an upsert fires on any unique key) · [schema changes](references/mysql-schema-changes.md) (not transactional) · [backup and recovery](references/mysql-recovery.md)
- **Another engine:** the general files hold. Check its manual for isolation, lock and schema change behaviour before giving syntax.

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

- Run a statement that writes on a disposable copy first. `EXPLAIN ANALYZE` executes it.
- Before an update or delete by hand: select with the same condition, check the count, and keep a way back.
- Do not delete rows to make a constraint pass, or end another session without knowing what it is.
- A connection lost at commit leaves the outcome unknown. Look it up before repeating.

## Finish

Read the schema and the other writers of the table, not only the query in front of you. Say which engine and version you assumed. If the fault has already written wrong data, find and repair those rows as well. In a review, report injection, unconditioned writes, races and wrong grain before style. Give the test that shows it: two sessions for a race, or a parent with two rows in one child and three in another for a sum. Mention other problems without fixing them.
