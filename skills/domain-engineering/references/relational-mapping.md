# Keeping a model and its relational tables in step

Open this when the model is stored in a relational database. The question is how objects or variants become rows without rules being lost or bypassed on the way.

## Prefer the mapping a reader can predict

Where the tables only hold this model, map plainly: a table per concept, a column per field, matching names. A clever mapping hides which row a change touches, so a plainer object or some duplicated data is often a fair price. Where other systems, reports or a long history already own the schema, do not bend the model to it; translate at the storage edge and keep the translation in one place.

| Model | Common mapping | Watch for |
| --- | --- | --- |
| Value such as money or a date range | Columns on the owning row | Amount stored without currency, one end of a range updated alone |
| Variants with mostly shared data | One table, a tag column, nullable columns | Combinations the model forbids, unless a check restates them |
| Variants with very different data | A base table plus one table per variant | A tag that disagrees with which child row exists |
| Parts that change with their root | Child table keyed to the root | A part saved without the root's version moving |
| Reference to another unit | An identifier column | An object link that loads and saves the other unit by accident |

A list packed into one text column or a document column is fine while nothing needs to query, constrain or reference one entry.

## Mapping tools bypass rules quietly

Check what the project's mapper actually does:

- Loading may set fields without running the constructor, so stored rows are never validated.
- Saving may write every column of the loaded object, overwriting a concurrent change.
- Bulk update and query builders may skip operations, hooks and version handling. Check whether each runs hooks, advances the version and refuses a stale one.
- Cascades may delete or save across a boundary the model treats as separate.
- A change to a child row may leave the root's version untouched, so two edits both succeed.

## One writer

A close mapping holds only if the owning code is the sole writer. A second application, a report job that "fixes" rows or a manual script writes states the model never produces and depends on columns you meant to change. Route writes through the owner. Where one cannot be routed, restate the simple rules as constraints and treat what it writes as unverified input.

## Changing shape

A renamed field is free in code and not in storage. Decide whether the column name follows. Existing rows were written under older rules, so count those that will not load before tightening a type.

## Verify

Save each variant, load it and compare. In a test database, load a hand-made row that breaks each rule and expect a report, not a default. Read the statements the mapper issues for one operation and confirm which columns and rows change, and whether the version condition is there.
