# Which experiments show that queries, constraints and migrations behave correctly?

**Run against production's engine and major version**, in a disposable instance, never against production. An in-memory substitute differs in types, collation, locking and isolation, so a pass there says little about them. Build the test schema by running the migrations, not from a separate definition that can drift.

| Risk | Experiment |
| --- | --- |
| A rule the schema should enforce | Write the bad row through a plain connection and expect refusal |
| A query returning the wrong rows | Small data with the awkward cases: null, tie, empty group, another tenant's record, a soft-deleted row |
| A migration failing on real data | Start from the previous release's schema, load representative and legacy-shaped rows, migrate, check values |
| A migration too slow or blocking | Time it on a production-sized copy with concurrent traffic |
| Two transactions breaking a rule | Two connections with controlled overlap, using an interleaving that suits the locking or isolation mechanism under test |
| A plan that degrades with volume | Realistic row counts and value skew. An empty table proves nothing |
| An environment whose schema differs from the migrations | Compare its schema, read only, with what the migrations produce, and explain any difference before release |

**Interleavings.** Without protection, hold both writers after their check and then release them, to expose the race. With a lock, the second writer cannot reach that point, so pause the first after it has the lock, start the second, confirm that it waits or receives the documented conflict, then release the first. Check the final invariant and both outcomes, and bound every wait.

**Separate the phases.** Arrange, act and assert in separate transactions, and read the final state back with a fresh query, so that a mapper's cache cannot answer for the database.

**Use real commits where commit matters.** A test wrapped in a transaction that is rolled back cannot show a second connection its data, never reaches deferred constraint checks, after-commit hooks or commit errors. Run those experiments with commits and clean up.

**Data.** Prefer generated data shaped like production. Production copies carry personal data: use one only if permitted, masked before it leaves the protected environment.

**Verify the experiment.** Remove the constraint, lock or tie-breaker it protects and see it fail.
