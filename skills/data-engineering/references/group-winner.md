# Get the latest, largest or first row of each group

"Each customer's most recent order" needs a whole row per group, while GROUP BY produces one summary per group. In `SELECT customer_id, MAX(created_at), status ... GROUP BY customer_id`, nothing ties `status` to the row that holds the maximum. Most engines reject the query. Some settings accept it and return the value from an arbitrary row, which looks right on small test data. A few engines document that a lone minimum or maximum does pick its row; rely on that only where their documentation says so.

Two repairs that silence the error are wrong: adding `status` to the GROUP BY yields a row per customer and status, and `MAX(status)` yields the alphabetically last status, possibly from another order.

**Choose a form.**

| Form | Fits | Watch |
| --- | --- | --- |
| Number the rows with a window function partitioned by group, keep number 1 | Default, portable across current engines, and N per group by keeping up to N | Sorts every candidate row unless an index supplies the order |
| For each row of the parent table, fetch the top one in a lateral or correlated subquery | Few groups with many rows each, with an index on group, order column, key | One probe per group, slow when groups are very many |
| Join back to a derived table of `MAX` per group | Very old engines without window functions | Returns two rows on a tie |

**Break ties** by adding a unique column to the ordering. Without it, two orders in the same instant make the answer change between runs.

**Say where nulls sort.** Engines disagree on the default. Where a descending order puts nulls first, an unfinished row wins "latest completed".

**Filter before or after ranking deliberately.** "The latest paid order" filters first. "Customers whose latest order is paid" ranks first and filters the winners.

**When it is read constantly**, a column or table holding the current row per group, maintained with the writes, may pay. It then needs rules for deletions and late arrivals.

**Verify.** Include a tie, a null in the ordering column, a group with no rows and a group whose winner has a smaller status value than an older row.
