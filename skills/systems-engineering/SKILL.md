---
name: systems-engineering
description: Use this skill when choosing monolith, modules or microservices, splitting or merging services, reviewing an architecture or design record, or when services must deploy together, share tables or data, call in slow fragile chains, or leave an order half done. Also for sagas, event flows, shared libraries, gateway logic and single-instance jobs. Not for one service's internals, schema or API design.
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# Systems engineering

Every boundary you deploy buys independence and charges for it in failures, so make each one earn its place. Inspect what exists first: deployable units, who writes each store, calls between units, recent incidents and joint releases. Mandates, contracts and platform choices already made are constraints; if one looks harmful, say so and still design within it. Where evidence is missing, state your assumption, or ask the one question that would change the choice. Each arrow leads to the steps, limits and exceptions its line leaves out. Before you answer, open the one or two that match the case; skip them only for a quick question with little at stake.

## Rules that settle most arguments

1. **Keep one deployable with enforced modules** (a modular monolith) until a part demonstrably needs its own load, failure isolation, release cadence or access scope. → [one or many](references/one-or-many.md)
2. **Parts that routinely ship together are not separate.** Find what ties them (contract, schema, library, tests, ownership or boundary) and repair that, or merge. → [release together](references/release-together.md)
3. **Give each fact one owner.** Others ask it to act, through an operation that can refuse.
4. **Name what both sides must agree on** before calling them coupled. The harder the agreement is to see, the closer together its two sides belong. → [coupling strength](references/coupling-strength.md)
5. **A structural rule that matters becomes a check** that fails the build (a fitness function). Baseline present violations so only new ones fail. → [boundary checks](references/boundary-checks.md)

## What to deploy separately

- **Choosing or recording a design:** compare options at the same level, the present one with its cheapest repair included, through failures from this domain, and end on one trade-off the owner can accept. → [compare options](references/compare-options.md)
- **Where may it fail?** Collect and sort risks with the people who run the parts. → [risk review](references/risk-review.md)
- **Features queue across teams, or a part has no owner** (Conway's law): give a long-lived team each capability end to end, and move ownership before code where that is enough. → [team ownership](references/team-ownership.md)
- **Split or merge two services:** weigh what a split buys against what it cuts through. Frequent joint changes suggest a misplaced line; isolation for security can justify a service that every request calls. → [split or merge](references/split-or-merge.md)
- **Breaking up an existing system:** name the reason and measure, map dependencies and data access, tidy in place, then extract coarse parts behind a routing layer (strangler fig). An urgent, isolated need can go first. → [break-up sequence](references/break-up-sequence.md)
- **About to switch writes to the new part:** first settle how to return without losing data, or get the point of no return approved.
- **Overload or one noisy customer:** find the full resource. If it is a shared database, fix the queries or cut the load there; more copies make it worse. Otherwise copies, separate worker pools and per-customer limits come before a new service. → [scale out](references/scale-out.md)
- **About to add a second copy:** first move sessions, uploads, schedules and in-memory locks out of the process.
- **Batch or queue workers:** assume a job can run twice. → [queue workers](references/queue-workers.md)
- **Build, buy or generate:** build what sets the business apart; buy or adopt the generic. → [build or buy](references/build-or-buy.md)
- **Nobody knows where new logic goes:** fix boundaries and ownership before adding a system-wide scheme. → [large-scale structure](references/large-scale-structure.md)
- **New hosting or cloud:** choose a route per system and settle the way back before moving writes. → [hosting migration](references/hosting-migration.md)

## Who owns data

- **Two services write one thing:** confirm it is the same fact, then let the owner check and apply in one atomic step. Merge the services if the writes must commit together. → [shared writers](references/shared-writers.md)
- **Several services, one database:** separate schemas and credentials on one server can be sound; shared tables are the costly kind. → [shared database](references/shared-database.md)
- **A service needs another's fact:** ask the owner, or have the caller pass it if the receiver may trust it. If volume or the owner's outages rule that out, and this service may hold the data, keep a fed copy with a stated maximum age and the owner's access and erasure rules. → [cross-service reads](references/cross-service-reads.md)
- **A list or report spans services:** compose small pages at request time, prepare a read store when filtering or totals cross owners, and enforce each source's permissions either way. Show a missing source as missing, never as zero. → [cross-service queries](references/cross-service-queries.md)
- **Copies disagree:** name the record and derive the rest from changes captured in the same commit (transactional outbox) or read from the store's log. A direct second write is fine when its loss is acceptable and stated. → [derived stores](references/derived-stores.md)

## How services work together

- **Slow or fragile call chains:** remove or shorten calls first. Queue work only if the caller can proceed without the result. → [call chains](references/call-chains.md)
- **One action changes several services:** ask whether an intermediate state is acceptable. If none is, keep it in one database transaction, change the boundary, or use a shared transaction that every participant supports; failing all three, say the requirement is unmet. Expiring holds fit only once the owner accepts visible holds and expiry. → [workflow guarantees](references/workflow-guarantees.md)
- **Coordinator or events** (orchestration or choreography): many failure paths, deadlines or a need to see one instance favor a coordinator. Independent reactions favor events, with something watching for the reaction that never came. → [workflow coordination](references/workflow-coordination.md)
- **A process stopped half way:** learn each step's real outcome before repeating or refunding, and prefer going forward once the main outcome stands, unless the business, law or a contract requires reversal. → [workflow recovery](references/workflow-recovery.md)
- **Messages arrive twice, late or out of order:** record each event's identity with its effect. Skip older ones only for full state with a version; skipping an increment loses data.
- **Queue, topic or event contents:** decide first whether it is a request or a fact. → [message channels](references/message-channels.md)
- **Only one instance may act:** prefer harmless repeats. Otherwise each protected write must reject a stale owner (fencing) or carry a condition that alone enforces the rule, and if neither is possible, stop rather than risk a duplicate. → [single active owner](references/single-active-owner.md)

## What is shared

- **Common code or types:** domain types stay per service; stable logic with one right answer goes in a versioned library; one service decides where callers may not lag a change or the rule needs data only its owner holds. → [shared code](references/shared-code.md)
- **Logic in a gateway, mesh, broker or shell:** business rules stay with the owning service. → [intermediaries](references/intermediaries.md)

If a skill for this repository's language, framework, database or platform is installed, open it as well: it holds the version limits and the code this one leaves out.

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

A timeout means unknown, not failed, and finding no record proves nothing while the first attempt can still land. Repeat only if one of these holds: repeating is harmless; the receiver still deduplicates the same operation ID with the same arguments; or the first attempt can no longer take effect and the authoritative record, read after that point, shows nothing. Otherwise leave it pending until a definitive answer or a person settles it. Do not refund or undo it on a guess.

- Test failures, load and permissions in a test environment, never with credentials you merely came across.
- An undo is a new action that others see and that can fail. A possible refund does not make a forbidden charge acceptable.
- Two services reading one queue split the messages; each needs its own subscription.
- A replica count of one does not guarantee one instance.

## Finish

A review starts at the change; a full design goes: shape, data ownership, interactions, shared parts, then risk.

Give the recommendation, its evidence and cost, what would reverse it and one check that could prove it wrong. For a workflow, add what the user sees and where a stuck instance is found.

Stop when the boundary, owner or interaction is decided. Do not restructure a system when a fix was asked for.
