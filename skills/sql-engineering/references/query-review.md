# What should I look for when reviewing SQL inside application code?

Check first that every value is bound, every write has a condition and the number of queries does not grow with the number of rows. These cause the incidents. Style matters far less.

## Built strings

```text
"... WHERE name = '" + name + "'"        injection
"... WHERE name = ?"  with [name]        safe
```

A parameter carries a value only. Table names, column names, sort direction and keywords cannot be bound, so map the user's choice onto a fixed list in code and refuse anything else:

```text
column = {"date": "created_at", "total": "total"}[input]   unknown input raises
direction = input == "asc" ? "ASC" : "DESC"
```

Look inside raw-query escape hatches of mappers and query builders, and inside stored procedures that build statements. Escaping by hand is not a substitute.

## Writes

- An `UPDATE` or `DELETE` with no `WHERE`, or a condition built from optional filters that can all be empty. The empty case then changes everything. Refuse to run when no filter is set.
- An `IN ()` list from an empty collection, which is a syntax error or, in some builders, silently dropped.
- The affected row count ignored. An update that touched nothing usually means the caller's picture was wrong.
- `INSERT` without a column list, which breaks when a column is added.

## Query counts

A query inside a loop, or a relation loaded lazily while rendering a list, sends one query per row. A page of 50 orders becomes 51. Fetch the children for all 50 ids together. Count the queries in a test so a new lazy access fails it. Sending many single-row inserts has the same shape: use a multi-row insert or the bulk load path.

## Reading too much

- `SELECT *` fetches large columns nobody uses, defeats covering indexes and can leak a newly added secret column into a response. List columns. Ad hoc exploration is fine.
- A query with no limit works until the table grows. Find the bound: in the statement, in a capped page size or in an enforced fact about the data.
- Huge `IN` lists hit parameter limits and produce a new plan per length. Long lists are better loaded into a scratch table and joined, or bound as a single array parameter.
- `ORDER BY random()` or `RAND()` with a limit ranks the whole table. Pick a random key in range or use table sampling.

## Dynamic filters

Add a clause only for a filter that is set, with its value bound. One statement full of `$1 IS NULL OR col = $1` tends to get a plan that suits none of the combinations. Check that tenant and permission conditions are appended always, not only when a filter is present, and that user-chosen filters cannot override them.

## One big statement

A statement whose joins no one can explain should be broken into named steps, each with a known grain. `DISTINCT` added "to remove duplicates" is usually hiding a join that multiplies.

## In existing code

Fix injectable strings and unconditioned writes now. For query counts and wide reads, measure and fix the paths that hurt, and add the check to new code.

**Verify.** Run the path with query logging on a fixture of one row and of fifty: the number of statements is the same. Send a quote character and an unknown sort key: the first is stored literally, the second refused. Call the write with every filter empty: nothing changes.
