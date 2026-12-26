## What it does

This skill helps your agent keep stored data correct and recoverable.

It covers problems such as two requests taking the last seat, a cache showing old values, or a migration running while old code still writes. A fix comes with one test that fails without it.

## When to reach for it

Use it when stored data is wrong, slow or at risk.

| What you have | Reach for |
| --- | --- |
| A settled seat limit that concurrent requests still break | This skill |
| A column to rename while the old release still runs | This skill |
| A bulk delete with no sure way to undo it | This skill |
| Unclear rules about which state an order may move to | [Domain engineering](skill:domain-engineering) |
| A slow or wrong PostgreSQL or MySQL statement | [SQL engineering](skill:sql-engineering) |

A slow query on any engine can start here; SQL engineering holds the detail for a PostgreSQL or MySQL statement. What a caller sees belongs to [API engineering](skill:api-engineering).

## How it works

1. The skill has your agent look first at the statement or migration, other writers of the data, and the engine, version and isolation level.
2. It keeps your store and migration tool unless changing them is the task.
3. It confirms the environment before any write, and needs a clear yes before touching live data.
4. It answers with what breaks, the smallest fix, its cost, what would change the choice and one test that fails without the fix.

It opens one or two matching references, not all of them ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Enforce a rule about a set of rows in the store, because a transaction alone may not** - if the business has said a brief violation is acceptable and repairable, write without coordination and ship the detector and the repair in the same change. See [set rule race](ref:set-rule-race).
- **Change a live schema in stages, and drop the old shape last** - one step is fine only when every old reader and writer changes together, rollback builds and queued data included. See [schema rollout](ref:schema-rollout).
- **Record a stable ID under a unique constraint with the effect** - no key is needed when a write sets the same value, has one source, triggers nothing and cannot arrive after a newer one. See [repeated write](ref:repeated-write).
- **A backup is unproven until restored** - data fully rebuildable from an authoritative source needs a tested rebuild instead. See [restore readiness](ref:restore-readiness).

## Get the most from it

Give the statement or migration, other jobs that write those rows, and the engine and version.

```text
Two users booked the same room at 10:00. Why did the check in this handler not stop it?
Plan the rename of orders.total to orders.amount_minor without stopping the service.
Review this cleanup script before I run it against production.
```

Your project instructions need [the line about opening skills](doc:install#tell-your-agent-to-use-them).

## Common questions

**How is it different from SQL engineering?**

This skill says how a store enforces a rule under concurrent writes, on any engine. SQL engineering gives the PostgreSQL or MySQL statement and lock.

**Where does it stop?**

It leaves out warehouse pipelines and grants no permission to change anything.

**What if a default does not suit my data?**

Say so: many defaults name an exception. Offset paging, for one, suits a small set.

## It's working if

- The answer names the interleaving, crash point or volume that breaks it, not only "use a transaction".
- A staged migration is split into separate deploys.
- A delete script reports a count and a sample before it deletes, and keeps a way back.
- Engine assumptions are stated.

## Where it fits

Decide how to store the data once the business rules are clear.

```text
domain-engineering → systems-engineering → data-engineering → api-engineering → quality-engineering
```

[Domain](skill:domain-engineering) and [systems engineering](skill:systems-engineering) settle rules and owners. Callers and proof come after.
