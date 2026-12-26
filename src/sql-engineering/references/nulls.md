# Why are rows missing when a column is null?

A comparison with null is neither true nor false but unknown, and `WHERE` keeps only true. So `status <> 'closed'` drops the rows that have no status. Decide what a missing value should mean in each condition and write it.

## The traps

| Written | What happens | Write instead |
| --- | --- | --- |
| `col = NULL` | Matches nothing | `col IS NULL` |
| `col <> 'x'` | Drops null rows | `col <> 'x' OR col IS NULL` |
| `id NOT IN (SELECT ref_id ...)` with one null `ref_id` | Returns no rows at all | `NOT EXISTS (...)` |
| `a = b` to detect change | Unknown when either is null | `a IS DISTINCT FROM b` in PostgreSQL, `NOT (a <=> b)` in MySQL |
| `LEFT JOIN p ... WHERE p.state = 'paid'` | Removes unmatched rows, so it is an inner join | Put the condition in `ON` |
| `SUM(x)` over no rows | Null, not zero | `COALESCE(SUM(x), 0)` |
| `COUNT(col)`, `AVG(col)` | Skip null values | `COUNT(*)` to count rows, decide what average means |

## Engine differences

- **Sort order.** PostgreSQL treats null as larger than any value, so `ORDER BY x DESC` puts nulls first. MySQL treats it as smaller, so they come last. PostgreSQL has `NULLS FIRST` and `NULLS LAST`. MySQL does not accept them: order by `x IS NULL` first.
- **String and comparison functions.** With a null argument, MySQL `CONCAT` and `GREATEST` return null. PostgreSQL's ignore the null, though `||` returns null there.

## Schema

- Default every column to `NOT NULL`, and allow null only when you can say what an empty value tells the reader. A not-null column removes a whole class of these bugs.
- Do not use 0, an empty string or 1970-01-01 as "unknown": they join, average and sort as real values. If there are several reasons for absence, store the reason in a second column.
- A unique constraint usually admits many nulls, so unique (tenant, external_id) does not limit rows that lack an external id.
- A check constraint passes when its expression is null. `CHECK (quantity > 0)` accepts a missing quantity.

## Optional filters

`WHERE status = $1 OR $1 IS NULL` reads well and often produces one plan that is poor for both cases. Build the condition only when the filter is set, with the value still bound.

## In existing code

Find the columns that are nullable and check every `<>`, `NOT IN`, `CASE` and outer-join condition that touches them. An `ELSE` branch in a `CASE` catches unknown, which may not be what the author meant. Making a column not null later needs a backfill with a value someone has agreed on, so agree it before writing the migration.

**Verify.** Insert a row with a null in each column the query tests, a matched and an unmatched row for each outer join, and run the query with an empty table. Each row appears or is absent as intended, and totals over nothing are zero where the screen shows a number.
