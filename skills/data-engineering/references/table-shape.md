# Is this table design going to hurt?

Normalize by default and denormalize as a measured choice: a copy that saves a join costs a rule that keeps it true. Write the three queries that will run most often, and the one update that has to stay consistent, against the proposed shape. A shape is wrong when one of those needs pattern matching inside a column, a join per attribute, a union over look-alike tables, or the same fact changed in several rows. If none does, leave it alone.

| Symptom | Likely shape | Better | Fine as it is when |
| --- | --- | --- | --- |
| Searching for 4 scans and matches 14, no reference check, concurrent adds overwrite each other | IDs in one delimited column | A bridge table, one row per pair, unique on the pair | It is stored and shown whole, never filtered or joined |
| Each new period is a schema change, and cross-period queries are unions | A table or column per year or tenant | One table with a period column, partitioned by the engine if size demands it | Archives that are not queried together, or tenants isolated on purpose |
| Orphans collect because no foreign key is possible | `parent_type` plus `parent_id` | A bridge table per parent, one nullable reference per parent with "exactly one set", or a shared parent table | A log or audit trail that should outlive its parents |
| Uniqueness and search need every column, one more value is a migration | Numbered columns such as `contact1`, `contact2` | A child table | The slots are different facts, such as work and recovery email |
| No types, no required fields, a join per attribute to rebuild one record | Generic entity, attribute, value rows | Columns for the known attributes, one semi-structured column for the open-ended rest | Users define fields at runtime and nobody filters on many at once |
| Copies of a name or price disagree after a missed update | The same fact in two tables | Reference it, or name the process that keeps the copy current | It records history: an invoice line keeps the price charged and must not follow the product |

The last exception matters. "Normalise it" is wrong for a fact about the moment of sale.

**Trees** (categories, comments, org charts). Choose by the operations:

| Need | Shape |
| --- | --- |
| Direct children, or a modest subtree on an engine with recursive queries | Parent reference. Default |
| Whole subtrees and ancestors read constantly, moves infrequent | An extra table of ancestor and descendant pairs with depth. Moving a branch rewrites its pairs |
| Show a breadcrumb, find by prefix | A stored path. The engine does not check it, and a rename or move rewrites every descendant |
| Read-mostly and ordered as a whole | Numbered intervals. One insert can renumber much of the tree, so avoid it where editing is concurrent |

With a parent reference, prevent cycles on move. The check races when two moves happen together, so serialise all moves in the table.

**Subtypes** (card and bank payments). One table with nullable columns works while the types share most fields. Add a check that each type has its required ones. Use a table per subtype sharing the parent's key once the differences dominate or other tables must reference one subtype only.

**A semi-structured column** suits fields read together with the row. Once a key inside it is filtered, joined, required or summed, promote it to a real column. A schema still exists inside the document, only in code, so readers have to cope with every version ever stored.

**Keys.** A generated key plus a declared unique rule on the natural one is a sound default, because natural identifiers get corrected and references do not enjoy that. A bridge table usually needs only its composite key. Gaps in generated numbers are normal. Renumbering breaks references, and numbers that legally may not have gaps need their own allocation inside the issuing transaction.

**Mapping objects to tables.** Where one application owns the database, keep the mapping plain: a class to a table, a reference to a foreign key. A second application writing the same tables bypasses the rules in the objects, so route its writes through the owner or move those rules into constraints. Where the schema is shared or predates the code, design it for the data and translate in one layer.

**Changing an existing shape** is a data migration touching every reader. Recommend it when the current task pays for it: the new feature needs the query the old shape cannot serve. Otherwise name the limit and move on.

**Verify.** On a test database, run the three queries and the consistent update on the proposed tables with realistic row counts. Then try to store the two bad states the design should exclude, such as a duplicate pair or a child with no parent.
