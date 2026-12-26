# Tests that touch a relational database

Open this when the repository uses SQL and the question is how to isolate or trust those tests.

**First check the target.** Many suites truncate or migrate whatever the connection string names. Before running one, read the resolved host and database name and confirm that they are disposable. Put a guard in the setup that refuses anything not marked as a test database, before the first destructive statement.

**What a pass is evidence of.** Run queries, constraints and migrations on the production engine and major version, with the same collation, time zone and isolation level, since a substitute can accept what production refuses. In at least one job build the schema with the real migrations, and start a migration that rewrites data from the previous schema with awkward rows. Keep schema, reference data and migrations in source control, and correct a migration that has run elsewhere by adding another, unless leaving it would lose data. Where neither can run locally, run these tests where they can and list the gap.

**Isolation between tests.** Give each developer and each parallel worker a database or schema of their own, and pay for stronger separation, such as a separate server, as the cost of a collision rises.

| Method | Works when | Fails when |
| --- | --- | --- |
| Roll back a transaction around each test | All writes go through the test's transaction and can be rolled back, and nothing commits | Code commits (some statements do so implicitly), uses a second connection, writes outside the transaction, or the behavior happens at commit |
| Empty the mutable tables before each test | Serial runs | Parallel runs against one database |
| A database or schema per worker | Parallel runs | Something hard-codes the name |
| Unique keys per test | Shared environments you cannot reset | Tests that count all rows |

**What rollback hides.** Deferred constraints are normally checked at commit, so they do not fire. After-commit hooks may never run, since nothing commits: some frameworks simulate the commit and others skip them, so check yours before trusting a test that expects an email or event. In PostgreSQL `now()` returns the transaction's start, so all rows in the test share one timestamp. Another connection normally cannot see the uncommitted rows, so concurrency tests need committed setup data. Sequence values are not returned, so do not assert on generated identifiers. Use rollback for the bulk and committed data for tests about these behaviors.

**Clean at the start.** Cleanup at the end is skipped by a crash and removes the evidence of a failure. Keep reference data out of the cleanup, or reload it through the same migrations.

**Read back independently.** After a write, flush it, then clear the object cache or use a fresh session. Otherwise the assertion inspects the object in memory and passes although a column was never mapped.

**Which queries deserve a test.** Writes first, since a wrong write stays. Then reads with joins, optional filters, grouping, null handling, paging or tenant conditions. Seed rows that must not appear: another tenant's record, a parent without children, a tie on the sort key. A join tested with one matching row cannot tell an inner join from an outer one, and cannot show duplicated totals. A plain lookup by key is covered by whatever else uses it.

**Constraints and concurrency.** Assert that the database refuses the duplicate, not only that the application checks for it. For two writers use two connections, the production isolation level and a time limit on every wait, so that a blocked pair fails instead of hanging.

**Plans.** Ten rows make every plan look good. Assert the number of statements for a list page and leave query plans to a check on production-sized data.

**When less is enough.** Logic that happens to load an entity can use an in-memory repository, provided the real repository is tested elsewhere. If project rules forbid a database in this suite, honor that and place the query test in one that allows it.

**Verify.** Run one test alone, twice in a row, then the suite in another order. Change the join type or drop the tenant condition and see a test fail. Confirm the guard by pointing the suite at an empty database that you created for this check, without the test marker, and watching it refuse. Never try it on a database holding anything you would miss, because a broken guard wipes the target.
