# This query is slow: which index, if any, should it have?

Read the plan of the real statement with real parameters before adding anything. The plan says whether the database examines many rows to return few (an index problem), returns most of the table (no index helps) or is fast and waiting on something else.

## Reading it

Ask for actual row counts, from a database as large as production: `EXPLAIN (ANALYZE, BUFFERS)` in PostgreSQL, `EXPLAIN ANALYZE` in MySQL. It runs the statement, so for writes use an isolated copy. Look for:

- rows removed by a filter, or many rows read by one node and few passed on;
- an estimate far from the actual count. Refresh statistics first. When two columns move together, PostgreSQL can be told with `CREATE STATISTICS`: one estimate of 230 rows against 5,000 actual came right at 4,900 after adding it;
- a sort that could have been served by index order;
- the same statement run once per row of another query. That needs one query, not an index.

## Column order

Lead with the columns tested for equality and follow with the one that orders or ranges:

```sql
-- newest open orders of one tenant
CREATE INDEX orders_tsc ON orders (tenant_id, status, created_at);
```

With both equalities fixed, the engine can walk the dates backwards and stop after one screenful. An index that starts with the date interleaves all tenants, so the query steps over other people's rows, and a small tenant pays most. Columns after the first range condition filter entries but do not narrow the range. A query that omits the leading column usually cannot use the index well. Both engines can sometimes skip it (PostgreSQL 18, MySQL 8), so read the plan instead of counting on it.

## What quietly defeats an index

- A function or cast on the column: `date(created_at) = ?`. Rewrite as a half-open range, or index the expression.
- A join or filter whose two sides differ in type or collation.
- A pattern that starts with `%`. Use text or trigram indexing.
- `OR` across different columns. Try one indexed query per branch, combined with `UNION`.

## Covering and partial

- **Covering.** If the index holds every column the query needs, the table need not be read. PostgreSQL: `INCLUDE (total)`, and the plan shows `Index Only Scan`, which still visits the table for recently changed pages. MySQL: `Using index`, and secondary indexes already carry the primary key.
- **Partial** (PostgreSQL only): `CREATE INDEX ... WHERE status = 'open'` stays small when the query always carries that condition. A prepared statement that sends `status = $1` under a generic plan cannot use it, so write the constant in the query. MySQL has no partial index: lead the composite with the column, or use a generated column.

## When not to add one

Every index costs writes, space and cache. Skip it for small tables, one-off queries, or write-heavy tables where the read may be slow. Widening a near match beats keeping two similar indexes. Before dropping one, check its use counter on the primary and each replica over a period long enough to include rare jobs such as month end. MySQL can make an index invisible first, which hides it from the planner while keeping it maintained. Indexes that back uniqueness or references exist for correctness, whatever the counters say.

Build indexes on live tables with the online form, outside peak.

**Verify.** Run the real statement before and after, with an ordinary parameter and the heaviest one, and confirm the new plan names the index and touches fewer rows. Then time the writes to that table. A toy data set tells you nothing: the planner picks differently at size.
