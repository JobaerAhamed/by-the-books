# Several components share one database and it should be separated

Assign each piece of state a single owner: the only code that writes it and the place its rules are enforced. Everything else asks the owner or consumes what it publishes. Where several parties must write the same data, split it, route the writes through one of them, or merge the parties, since shared writes leave rules half enforced. To check, list every code path that writes each field; a second writer is a finding.

**Should it be split at all?** Sharing hurts when a column change needs three teams, one component's queries slow another, or nobody can say who may write a table. If the pain is only the first or third, ownership and permissions inside one server may be enough, and they are cheap to reverse. Other reasons to separate are a part that changes far more often than the rest, a different scale or runtime need, a fault that must stay contained, and data such as card numbers whose isolation shrinks what must be audited. Weigh them against the reasons to stay together: shared transactions, chatty workflows and tightly related data. Several instances of the same service sharing a database is normal. Count what physical separation removes: joins, foreign keys, one transaction, one consistent backup, simple reports. If two groups of tables have to change atomically in the main workflow, keep them together.

**Stages. Each is useful alone, and you may stop after any of them.**

1. **Map access.** For each table, list every component that reads or writes it, from query logs and grants as well as the code. Include reports, cron jobs, and people. More than one writer is a finding to settle before moving anything. Where all components write one table (audit, notifications), give it an owner and send it entries through a durable queue. Where two write different columns, splitting the table often resolves it. Where two really share a rule, they may be one component.
2. **Group tables** by business area inside the same server, one schema or namespace each. Nothing has moved physically.
3. **Enforce the groups.** Give each component credentials for its own schema only. First log violations, then revoke once the owners of the affected components agree. This is the slowest stage, because it exposes each hidden join. For reads across groups, choose an owner's interface or a copy with a stated age.
4. **Remove cross-group ties.** Replace foreign keys across groups with a plain ID plus a scheduled check for dangling ones, and decide what happens when the other side deletes. Break transactions across groups into steps that can be resumed or compensated, knowing that others can see the half-finished state meanwhile, or conclude that the groups belong together. Run this way in production for a while. Most logical problems of the split now show up, while the data is still on one server. Going back means restoring the grants, the foreign keys (after cleaning any dangling references) and the old transaction code, but no data has to move. Network latency, partial failure and separate backups are not exercised until stage 5.
5. **Separate physically.** Replicate the group to the new server, let it catch up, then pause writes and make the old copy read-only at the database, so that a forgotten client fails visibly instead of writing where nobody reads. Let replication drain, confirm that both agree, move sequences forward, switch the connection, resume.

**The point of no return** in stage 5 is the first write accepted by the new server. Going back after that loses writes unless they flow back to the old one. Either set up replication in reverse before switching, or have the data's owner approve the point of no return, including how long you will watch and what you will do in place of returning.

**What teams forget.**

- Reports that joined everything. They need a combined read-only copy, with an owner, before the join is removed. Have each owning component publish what reporting needs as a deliberate, documented shape, delivered asynchronously. Pulling raw tables into a central store strips the meaning the owner knows and breaks on every internal rename, and writing to it inside the business transaction ties the two systems' uptime together.
- Backups. Two databases restored to different moments disagree with each other. Write the reconciliation query now.
- Connections. Each new service brings pools, and all of them count against the server while it is shared.
- Copies of another group's data that begin to be edited locally. A copy is read-only, with one source.
- Dual writes as a "temporary" way to keep both in step. They diverge without an error, so replicate from the one authority instead.

**When a different order fits.** For isolation of regulated data, the physical and credential separation may be the goal and come first, with the lost joins accepted. For one noisy table with a single writer and no joins, go directly to stage 5.

**Verify.** After stage 3, query logs show no access across groups over a full business cycle, including month end. Before the switch in stage 5, compare counts and checksums by key range. Rehearse the switch and the way back on a copy, and time the write pause.
