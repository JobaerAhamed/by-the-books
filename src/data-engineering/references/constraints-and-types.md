# Which rules and types should the schema itself enforce?

Application checks cover only their own code path, not imports, consoles, jobs or the next service, and "does this email exist" races. Declare what the engine can check, and keep the application check for the friendly message.

**Declare by default.**

- **Required.** Not null unless absence has a meaning you can state.
- **Real uniqueness.** A generated `id` proves nothing about duplicate facts. Find the rule people assume (one membership per user and team) and declare it as well.
- **References.** A foreign key prevents orphans. Choose the delete behaviour deliberately: restrict for records with their own meaning, cascade for parts owned by the parent, set null where the link is optional. A cascade from a central table can remove far more than the author pictured, so trace it before adding it.
- **Simple facts.** Quantity at least 0, end after start, exactly one of two columns set.

**Delete behaviour at volume.** A cascade or set-null from a parent with millions of children is one long transaction that holds locks and delays replicas. Where that can happen, mark the parent as deleting, remove children in batches and delete the parent last, keeping the restrict rule as the backstop and refusing new children once the parent is marked. Where a reference crosses a boundary no constraint can cover, or cascading would mean millions of writes, let it dangle on purpose and make every reader handle a missing target. Two tables that reference each other need a nullable side or a constraint checked at commit, where the engine supports it, or neither row can be created or removed.

**Traps.**

- *Null in a unique key.* Many engines treat nulls as distinct, so unique (tenant, external_id) admits any number of rows without an external_id. Use a partial index, a nulls-equal option or a separate rule.
- *Null in comparisons.* `status <> 'closed'` drops rows with no status, and `NOT IN` against a list containing null matches nothing.
- *Sentinels.* 0, -1, '' or 1970-01-01 in place of "unknown" leak into averages, joins and reports. Use null, plus a reason column if there are several kinds of absence.
- *Case and spaces.* Unique email compares by the column's collation. Decide whether A@x and a@x are one person, then enforce that form. Do not fold opaque identifiers.
- *Referencing columns.* Some engines do not index the child side of a foreign key, so deleting a parent scans the child table.

**Choosing types.**

| Data | Store | Why |
| --- | --- | --- |
| Money, quantities that must add up | Exact decimal or integer minor units, with the currency beside it | Binary floats cannot hold 0.1, and sums drift. Not every currency has two decimals |
| An instant that happened | A time-zone-aware or UTC instant | A local time without a zone occurs twice when clocks go back and does not exist when they go forward |
| A future appointment | Local date and time plus the zone name | Zone rules change, and a stored UTC instant would move the meeting |
| A birthday, a due date | A date | Midnight in some zone becomes the previous day in another |
| An identifier made of digits | Text | Leading zeros matter and nobody adds them up |

**Sets of allowed values.** A lookup table with a foreign key suits sets that grow, retire values or carry labels, since a new value is then a row and not a schema change. A check or native enum suits a small closed set that code branches on anyway. Before adding a value, make sure the deployed readers tolerate it.

**Adding a rule to a table that already has data.** Count the violations first. If there are any, decide with the owner what each class should become. Deleting orphans to make the constraint pass is data loss. Fix the writers, clean the data, then enforce the rule.

**When to leave it out.** The rule spans stores or shards, a measured ingest rate cannot pay for the check, or the rule is a policy that changes often and has exceptions. Then the replacement is a scheduled query that counts violations and has an owner. A comment saying the application guarantees it is not a replacement.

In a store without constraints, get uniqueness from deterministic keys, required fields from a schema validator in the one write path, and references from the scheduled check.

**Verify.** On a test database built from the migrations, through a plain database client that bypasses the application, try an orphan, a duplicate, a missing required value and an out-of-range amount. Each must be refused. For money, sum ten entries of 0.10 and expect exactly 1.00.
