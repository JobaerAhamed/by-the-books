# A query is slow on production data

**First find out which slowness it is.** Take the statement the application sends, with real parameters, and its measured plan on production-sized data. Rank statements by calls multiplied by mean time: a 4 ms query run 300 times per page costs more than a 900 ms report run hourly.

| Evidence | Meaning | Action |
| --- | --- | --- |
| Many near-identical fast queries per request | One query per row in a loop | Fetch the set in one query or a batch. An index will not fix it |
| Fast alone, slow under load, little work in the plan | Waiting on a lock or a connection | Find the blocker. The statement is a victim |
| Many rows examined, few returned | No index serves the filter | Index, below |
| Estimated rows far from actual | Stale statistics or correlated columns | Refresh or extend statistics before adding an index |
| Fast for most parameters, slow for one tenant | A skewed value, or a cached plan built for a different one | Test with the large tenant's parameters |
| Most of the table returned | No index helps much | Return less, precompute, or scan elsewhere |
| Sort or hash spilling to disk | Order or grouping not served by an index | Index in that order, or reduce rows first |

Measured plans run the statement. Take the measured plan of a write, or of a statement that calls something with side effects, only on an isolated copy with outside effects off: rolling back does not undo locks held meanwhile, sequence advances, effects triggers send outside the database or the load produced. An estimated plan normally does not execute the statement, so use that when no isolated copy exists, after checking the engine's manual for exceptions. Do not run a heavy statement on a busy primary.

**Designing the index.** Put equality columns first, then the sort or range column. For `tenant_id = ? AND status = ? ORDER BY created_at DESC LIMIT 50`, the index (tenant_id, status, created_at) reads about 50 entries. With created_at first, it walks everyone's rows until it finds 50 that match, which is quick for a large tenant and terrible for a small one. A second range column after the first mostly filters without narrowing the scan. If the query always carries the same condition, such as open orders only, a partial index stays small. Including the few selected columns can avoid visiting the table, at the price of a wider index.

**Things that bypass an index you already have:**

- a function or cast around the column, `lower(email)` or `date(created_at)`. Rewrite as a range, or index the expression;
- mismatched types or collations between the two sides of a join;
- a pattern that starts with a wildcard. Use text or trigram indexing;
- OR across different columns. Try a union of two indexed queries;
- a missing leading column of a composite index, unless the engine can skip-scan it.

**Every index taxes writes**, storage and cache, so extend an existing index that is almost right before adding one. Drop one only when usage statistics show no use on any node, replicas included, across a full business cycle since the counters were reset. A month-end report uses its index once a month. Indexes that back uniqueness or a reference exist for correctness, whatever the usage counter says.

Building an index on a live table can block writes. Use the engine's online form, outside peak.

**When the query is the problem.** Ordering by a random value with a limit reads and ranks the whole table to return one row; pick a random key in the range (accepting bias after gaps) or use the engine's table sampling. Duplicates hidden with DISTINCT usually mean a join multiplied the rows. A sum over two joined child tables counts each row several times, so aggregate each child first. Split a huge statement into steps if nobody can say what each join is for. Exact counts on large sets cost a scan: ask whether an estimate or "more than 1000" serves.

**When not to add an index.** The table is small, the query is a one-off, or writes dominate and the read may be slow. If production access is missing, ask for the plan and state the hypothesis as a hypothesis.

**Verify.** Compare the plan before and after on realistic volume, with typical and worst-case parameters: the index is used, rows examined fall and the total time improves. Check write latency on the table as well. A faster result in a 1,000-row test database proves little, because the engine may choose a different plan there.
