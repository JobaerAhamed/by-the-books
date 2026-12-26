# How should I design this table so bad data cannot get in?

Let the schema refuse whatever must never be true: not null, unique, foreign key and check before any application validation. A rule in application code binds only the program that contains it. A migration script, a repair typed by hand or a second program writes straight past it.

## Keys and uniqueness

A generated `id` proves only that rows differ, not that facts do. Ask what would count as the same thing entered twice, such as two rows putting one person on one team, and give that its own unique constraint. A junction table can use the pair as its primary key:

```sql
CREATE TABLE team_member (
  team_id bigint NOT NULL,
  user_id bigint NOT NULL,
  PRIMARY KEY (team_id, user_id),
  FOREIGN KEY (team_id) REFERENCES team (id),
  FOREIGN KEY (user_id) REFERENCES app_user (id)
);
CREATE INDEX team_member_user ON team_member (user_id);
```

Write foreign keys as table constraints: MySQL 8.4 accepts `REFERENCES` written on the column and ignores it. The second index serves the other direction, which the primary key cannot. Never store a list of ids in one column: it cannot be referenced, constrained or joined with an index. The same goes for `phone1`, `phone2`, `phone3`: use a child table.

A key that runs out is an outage. A 32-bit identifier stops near 2.1 billion, so use 64-bit for anything that grows. Gaps in a sequence are normal, so do not renumber.

## Types that lose data

| Data | Store | What goes wrong otherwise |
| --- | --- | --- |
| Money | Exact decimal or integer minor units, currency beside it | Binary floats cannot hold 0.1. A decimal with too few places rounds without failing |
| An instant | A zone-aware or UTC column | A zone-less column silently drops the offset in `10:00+05` on some engines. One common timestamp type ends in 2038 |
| A future appointment | Local date and time plus zone name | Zone rules change and the meeting moves |
| Text | Unbounded or generously sized | An explicit cast to a short type can cut silently |
| Closed set of values | Lookup table with a foreign key if it grows or carries labels, a check if small and fixed | A native enum is awkward to shrink or reorder |

## Relationships that resist foreign keys

- **A reference to one of several tables** (`parent_type`, `parent_id`) cannot be a foreign key. Use one nullable column per target with a check that exactly one is set, or a link table per target.
- **Trees.** Default to a `parent_id` column queried with a recursive query. Guard against cycles, which a plain foreign key allows. When whole subtrees are read constantly and moves are rare, a closure table (one row per ancestor and descendant pair) reads fast at the cost of maintenance.
- **Entity-attribute-value** tables lose types, required fields and foreign keys, and rebuilding one record takes a join per attribute. Use real columns. For attributes that are open-ended and rarely queried, one JSON column with a check is better.

## Soft delete and uniqueness

Decide whether a deleted record's name may be reused. Where reuse is fine, the unique rule must skip deleted rows (a partial index, or a generated marker column on engines without one), and an undelete can then collide, so settle its outcome now. Identifiers that others hold on to, such as a sign-in name or a document number, should stay taken: let the constraint cover deleted rows too. Every query must then exclude deleted rows, so put a view in front, and use soft delete only for records that need restoring or history. Foreign keys do not notice the mark, so children stay live.

## Existing tables

Add rules one at a time. Query for the rows that would break each rule, and have whoever owns the data say how to correct them.

**Verify.** Apply the migrations to an empty database and, with the application out of the way, insert one row that breaks each declared rule. Every insert fails. Ten entries of 0.10 sum to exactly 1.00.
