# How do we split this between several workers?

Workers may be people or automated ones. Split by what can proceed without waiting or colliding, not by how many are free.

**First ask what the split can gain.** Ten days of work, where four must happen in sequence and the other six cannot start until those are done, takes at least 4 + 6/4 = 5.5 days with four workers, before any coordination. If the whole job is three days, one worker is likely faster. The same holds where the code is so tangled that one change touches everything, since more workers mostly produce merge conflicts.

**For each pair of streams, compare what they touch:** files, tables, interfaces, and shared resources such as a test database, a staging slot, a port or a lock file.

| Overlap | Plan |
| --- | --- |
| None | Run in parallel |
| An interface not yet agreed | Agree the contract as a step of its own, then fan out |
| Additive edits to one shared file, such as routes, migrations or translations | Parallel, with one owner of the order or numbering |
| Same function, column or lines | In sequence, or give both to one worker |
| A shared environment | Isolated copies, or a booking order |

**A clean merge is not a clean combination.** One stream renames `total` to `netTotal` and updates the callers it can see. Another adds a new caller of `total`. The files differ, both merge without conflict, and the combined build fails. Worse, one stream changes a value from gross to net and everything still compiles. Look for shared meaning as well as shared lines, and run the full checks on the combination.

**A contract worth fanning out on** contains examples both sides can execute: a normal response, an empty one, each error, the paging behaviour and who owns each field. Names and types alone leave the disagreements for integration day. Prove it early with one thin path through all the layers if it is new. Run those examples in the build of each side (contract tests), so a breaking change fails before integration. When it changes later, treat that as an integration point and tell all streams that day.

**Choose slices or layers knowingly.** One worker per user-visible slice needs little coordination on interfaces and tends to collide in shared files. One worker per layer keeps files apart and makes everybody wait for a contract. A common compromise is one worker laying the shared base, a schema and a skeleton path, for a day or two, followed by slices.

**Count review as capacity.** Four streams each producing three changes a day at half an hour of review need six hours of reviewing daily. If one person reviews, either changes queue and go stale or they are waved through. Cut the number of streams until review keeps up.

**Integrate often.** Combine at least at each contract change and daily where the project's branching rules permit. The cost of a merge grows with how far both sides have moved. A broken combined build is fixed before anything more lands on it. Put unfinished work behind the project's usual switch instead of on a long branch.

**Give each stream its own finish line:** what it delivers, what it may not touch, and a check it can run without the others. Who takes which stream, and how to brief them, is a separate management question.

Overlap is acceptable when workers explore alternatives in separate copies, because at most one result is kept. Give them the same test, so the results can be compared.

**Verify** with a grid of stream pairs. Each cell says empty, additive with a named owner, covered by an agreed contract, or a shared environment with isolated copies or a booking order. Any other answer means those two run in sequence. Then add up daily review hours and compare them with what reviewers have.
