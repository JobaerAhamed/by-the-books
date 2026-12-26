# Does this data need a different kind of store?

Start with the database the project already runs. A second store adds a copy to keep in sync, another backup and restore, another failure mode and another thing to operate. It earns that when a named query or write load fails on the current one, measured, after the ordinary fixes. Ask of any candidate which workloads it is bad at, and check whether one of yours is on that list.

| The data is | Usually fits | Move away when |
| --- | --- | --- |
| Facts shared among many records, with rules across them | Relational tables | Rarely. This is the default when unsure |
| A self-contained tree, loaded and saved whole | A document, which can be a semi-structured column beside relational data | Parts are shared or updated separately, or the document grows without bound and every small edit rewrites it |
| Highly connected, traversed to unknown depth | A graph store | The depth is fixed or small. A recursive query then suffices |
| Text to search | The database's own full-text index | You need typo tolerance, tuned relevance, many languages or facets over large volume. Then a search engine, as a rebuildable copy |
| Aggregates over history | A columnar or warehouse copy, or a summary table for a few known figures | Running big scans on the transactional primary competes with users |
| Large files | Object storage plus a row that describes the file | The files are small and few, or must commit and restore exactly with the row. Then store them in the database |
| Short-lived shared state | A cache or key-value store with expiry | Losing it would lose a fact. Then it belongs in the authoritative store |

"Schemaless" moves the schema into each reader. Without a validator on the write path, each past version of a record remains a case the code must handle.

**Consistency is part of the choice.** Before moving data, list which rules depend on constraints and multi-record transactions today, and find what the candidate offers for each. Read the scope of the guarantee: some stores are atomic per record, some per partition, some let you choose per request. "Majority reads and writes" in a quorum store narrows staleness but, depending on configuration, does not amount to a transaction or rule out concurrent overwrites. Several write leaders that replicate asynchronously cannot enforce uniqueness or a non-negative balance between them, so avoid that layout unless offline use or distant regions require it. There, detect concurrent edits with version vectors and merge them, because last write wins drops acknowledged writes without an error. Clusters that agree on each write before commit can, at the cost of latency and aborted transactions.

**Files beside rows** fail in a particular way: the transaction covers the row and not the file. Write the file first under a new unique name, then commit the row, so a crash leaves an unreferenced file and not a broken link. To delete, remove the row first and the file later. Replace by writing a new name and switching the row, not by overwriting. When a row stops referring to a file, record the time and keep the file until the database's restore window has passed since then. Sweep files that never had a row once they are older than the longest possible time from upload to commit, enforced by refusing later commits. Make sure a file cannot be attached again while it is being deleted, and limit how many a run may delete. Include the files in the restore plan, because a database restored to yesterday points to files deleted today. Object storage lists and renames differently from a filesystem, so do not use a rename as a commit.

**History as the primary record.** If the need is "who changed what", an audit table written in the same transaction is enough. Storing events as the source of truth also allows state to be rebuilt and new views derived. The costs come later: each old event shape has to remain readable, replay must not resend emails, values such as exchange rates must be stored in the event, and erasing a person conflicts with an immutable log. Choose it when rebuilding or time travel is a real requirement.

**Reversal.** If the team already operates the second store well and the workload is plainly its strength, using it is reasonable. An explicit rule such as "no new infrastructure" settles the question the other way: find the best form inside the existing database.

**Verify.** Load a realistic volume into the candidate and into the best version of the current database, run the actual top queries and the hardest consistency case on both, and compare. Then, in that test environment, stop the second store and show what users see and how it is rebuilt.
