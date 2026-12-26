# MySQL with InnoDB: which constraints, upserts and keys behave differently?

Do not carry assumptions over from other engines: there is no partial unique index, and an upsert reacts to every unique key on the table. This describes 8.x. MariaDB and managed variants differ. Read the version and `sql_mode` from the project's configuration, or ask.

## Constraints

- **One live row per key.** Generate 1 for a live row and null for a deleted one, and include the marker after the complete business key. Nulls do not collide, so any number of deleted rows are allowed.

```sql
CREATE TABLE project (
  tenant_id bigint NOT NULL,
  name varchar(100) NOT NULL,
  deleted_at datetime,
  live tinyint AS (IF(deleted_at IS NULL, 1, NULL)),
  UNIQUE (tenant_id, name, live)
);
```

A unique index over the marker alone would allow one live row in the whole table. A null in any other key column escapes the rule, so make those not null.

- **Inline `REFERENCES` does nothing** in 8.4: the column form is parsed and no foreign key is created, so orphans are accepted. Use `FOREIGN KEY (col) REFERENCES t (id)`.
- **No range exclusion constraint.** Use one row per slot under a unique key, or a parent row lock.
- **Checks** pass when the expression is null. Versions before 8.0.16 accept `CHECK` and ignore it, so insert a violating row on a test instance.
- **Collations.** The default `utf8mb4_0900_ai_ci` ignores case and accents, so unique names and joins do too. Older collations also ignore trailing spaces. Two columns with different collations can lose the index in a join.
- **Strict mode.** Without it, bad values are truncated or converted with only a warning. Check `sql_mode` in every environment, tests included.

## Upserts

`INSERT ... ON DUPLICATE KEY UPDATE` fires on a collision with any unique key, not only the one you had in mind. With unique `email` and unique `handle`, a new email with an existing handle updates the other person's row. Use it on tables with one unique key. With several, do a plain `INSERT`, catch error 1062, read which key it names and then decide. Selecting with `FOR UPDATE` first does not help when the row is missing: it takes gap locks that two sessions can share and then deadlock on.

```sql
INSERT INTO counter (k, n) VALUES ('x', 1) AS new
  ON DUPLICATE KEY UPDATE n = counter.n + new.n;
```

Use the row alias (8.0.19 and later): the `VALUES()` function in this position is deprecated.

Affected rows are 1 for an insert, 2 for an update and 0 when nothing changed. Some connectors turn on "found rows", which changes these counts, so test what yours reports. `REPLACE` deletes and inserts, firing cascades and resetting columns you did not list. `INSERT IGNORE` turns other errors into warnings too, including check violations, so a bad row silently disappears.

The same counts matter for optimistic locking: a version-checked update that also increments the version changes the row, so zero means conflict. One that writes identical values reports zero with no conflict.

## Keys

Rows are stored in primary key order and every secondary index carries the primary key. A random identifier as primary key scatters inserts across the tree, and a long one enlarges every index. A sequence or a time-ordered identifier in binary form avoids most of that. Changing the key of a big existing table rebuilds it, so leave it unless measurement shows it matters.

**Verify.** On a test instance, try the duplicate the rule should refuse, with a deleted predecessor and with a different tenant. Run the upsert against a row that collides on each unique key separately and check which row changed.
