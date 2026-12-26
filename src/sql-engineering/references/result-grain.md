# Why does my query return duplicated rows or totals that are too high?

Say what one row of the result means before writing the joins, for example "one row per order". Every join to a table with many matches changes that grain, and everything summed afterwards is multiplied.

## Two children double the sums

An order with two items (10 and 20) and three payments (30, 5, 5), joined to both, produces six rows. `SUM(item.amount)` gives 90 instead of 30 and `SUM(payment.amount)` gives 80 instead of 40. Aggregate each child to the grain of the parent first, then join:

```sql
WITH items AS (
  SELECT order_id, SUM(amount) AS total FROM item GROUP BY order_id
), paid AS (
  SELECT order_id, SUM(amount) AS total FROM payment GROUP BY order_id
)
SELECT o.id, COALESCE(i.total, 0) AS items, COALESCE(p.total, 0) AS paid
FROM orders o
LEFT JOIN items i ON i.order_id = o.id
LEFT JOIN paid p ON p.order_id = o.id;
```

On large tables, restrict each subquery to the orders in scope, or use a lateral join, so it does not aggregate everything.

`DISTINCT` is not the fix. It removes rows that look identical, so two real payments of 5 collapse into one, and it hides that the join was wrong. `SUM(DISTINCT ...)` is wrong for the same reason.

## Filtering on a child

To list orders that have a refunded item, use `WHERE EXISTS (...)`. A join returns the order once per matching item.

## Limits

`LIMIT 50` after a join limits joined rows, and a page meant to show 50 orders can show only a handful. Select the 50 parents first, then join their children.

## The latest row per group

Grouping gives one summary per customer, not one order. A `status` selected beside `MAX(created_at)` is not tied to the order that holds that date, and aggregating or grouping the extra column changes the question instead of answering it. Number each customer's orders and keep number one:

```sql
SELECT * FROM (
  SELECT o.*, ROW_NUMBER() OVER (
    PARTITION BY customer_id ORDER BY created_at DESC, id DESC) AS rn
  FROM orders o
) ranked WHERE rn = 1;
```

- The unique column in the ordering breaks ties, or the answer changes between runs.
- If the date can be null, state where nulls go. A descending sort can otherwise crown a row that has no date at all.
- Put the filter on the right side of the ranking. Inside, it picks the newest among paid orders. Outside, it asks whether the newest order happens to be paid.
- With few customers and many orders each, a lateral query per customer, using an index on (customer_id, created_at, id), reads far less than ranking every row. PostgreSQL also has `DISTINCT ON`.

## Grouping by time or joining history

A join to a price or rate table with several rows over time multiplies too. Join on the validity interval, start included and end excluded, so exactly one row matches.

## In existing queries

When a total is wrong, count the rows of the joined query without aggregates and compare with the parents. Fix the join that multiplies, and leave the rest.

**Verify.** Use a fixture where one parent has two rows in one child and three in another, a parent with none, and a tie in the ordering column. Each sum equals a direct sum over its own table, every parent appears once, and the winner is stable across runs.
