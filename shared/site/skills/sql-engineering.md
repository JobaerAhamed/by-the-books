## What it does

Most SQL bugs return a wrong answer instead of an error, such as a sum counted twice or a row lost to a null.

This skill covers queries, tables and schema changes on PostgreSQL and MySQL. It also gives a test that shows the fault.

## When to reach for it

Use it for any query, table, index or migration, even in application code.

| What you have | Reach for |
| --- | --- |
| A report whose totals are too high | This skill |
| Rows that vanish from a filtered list | This skill |
| A migration for a table being written to | This skill |
| Two buyers, one item: the PostgreSQL or MySQL statement and lock | This skill |
| Choosing which kind of database to use | [Data engineering](skill:data-engineering) |
| Deciding what a cancelled order is allowed to do | [Domain engineering](skill:domain-engineering) |

Data engineering chooses the store and moves data between systems.

## How it works

1. The skill has your agent check the engine and version, table definitions, other writers, indexes and the real plan.
2. Before joining or summing, it says what one result row means.
3. It opens one or two matching references, plus your engine's file when locks or versions matter.
4. It states its assumptions, gives a test that shows the fault and looks for rows already written wrong.

The entry is read first, and the rest only when the statement needs it ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Protect a rule from concurrent writes in the database** - append-only rows, a column with one writer by construction, or a value where the last write should win need no protection. See [concurrent writes](ref:concurrent-writes).
- **Make columns `NOT NULL`** - allow null only when you can say what an empty value tells the reader. See [nulls](ref:nulls).
- **Page from the last row seen, not by `OFFSET`** - an offset is acceptable when the set is small and capped, or when users need numbered pages. See [paging](ref:paging).
- **Change a live table by adding, writing both, backfilling, then removing** - one step is enough when the application is stopped and nothing else is connected, the table is new and unread, or you only add an optional column. See [schema changes](ref:schema-changes).
- **Index the filter when a plan shows many rows read for few returned** - skip it for a small table, a one-off query or a write-heavy table where a slow read is acceptable. See [indexes and plans](ref:indexes-and-plans).

## Get the most from it

Give the engine and version, table definitions, the real query and any plan.

```text
This invoice summary shows paid amounts that are too large. Here is the query.
Write the migration to make account.email unique on MySQL.
Review this repository file for injection and query-per-row problems.
```

[The install page](doc:install#tell-your-agent-to-use-them) has a line that asks your agent to open skills.

## Common questions

**How is it different from data engineering?**

[Data engineering](skill:data-engineering) covers how a store enforces the rule on any engine; this skill gives the PostgreSQL or MySQL statement and lock.

**Will it run things against my database?**

It asks for a clear yes before touching a live system, and for writes to be tried on a disposable copy.

**What if my database is something else?**

On another SQL engine the general advice holds, but the manual should be checked for isolation, locks and schema changes before syntax is given.

## It's working if

- The answer says what one result row stands for.
- A race is fixed in the database and shown with two sessions.
- A migration sets a short lock wait, and stages its steps where the table is live.
- The engine and version assumed are stated.

## Where it fits

This skill takes over once you know what must be true and where it is stored.

```text
domain-engineering → data-engineering → sql-engineering → quality-engineering
```

The rule and the store come first; [quality engineering](skill:quality-engineering) then judges the proof.
