# What shape should this system take: one deployable, a few, or many?

Two separate questions hide here: how the code is divided, and how many things are deployed. Answer them in that order. Modules can be separated without being deployed separately, and most of the benefits people attribute to services come from the first.

Write down the outcome the current shape fails to deliver, then look up what it needs.

| Unmet need | Usually enough | Needs its own deployable when |
| --- | --- | --- |
| Changes are hard to localize or test | Modules with enforced boundaries | Rarely on this ground alone |
| Teams collide in the code | One owner per module, small published interfaces | They also queue on one release and splitting the pipeline is not enough |
| Cannot handle more load | More identical copies, or fixing the slow query | One part needs a different resource, or scales by a very different factor |
| One part's crash or leak takes down the rest | A separate process from the same codebase | The part must stay up while the rest is down, or the reverse |
| Sensitive data widens audit or access scope | Access control inside one unit, if the assessor accepts it | The scope has to exclude the other code and staff |
| One part needs another runtime or a specialist library | A subprocess or library binding | The part has its own lifecycle, hardware or scaling |

Default to one deployable with modules enforced by the build. Several processes started from one artifact, such as web and worker, still count as that default and often solve the load or isolation problem.

What reverses it: a row in the last column applies now, with evidence, or a mandate, contract or existing platform already fixes the shape. Then separate that part and leave the rest together. Many teams blocked on one release is a real reason, so do not argue an organization out of a split it can show it needs.

## What each extra unit costs

- A local call becomes one that can time out with an unknown outcome.
- A transaction becomes a process with visible intermediate states.
- A join becomes several calls or a copy that lags.
- A refactor across the boundary becomes a versioned change released in stages.
- Every unit needs a pipeline, alerts, access rules and someone who answers for it.

A small team pays these with the same few people, so ask how many units it can run, not how small they should be. More services than engineers is a warning to investigate. Software that customers install and run themselves rarely gains from services, since every customer inherits the operating work.

Before the second unit, make sure logs from all units can be searched in one place and followed by one request identifier; without that a cross-unit fault is found by guesswork. Treat this as the usual first investment. Other additions, such as a second language or a cluster, are options to adopt when a named pain appears, since learning them competes with learning to run a distributed system.

## Choosing the internal shape

- **Technical layers** suit a small application with little domain logic. If most requests pass through layers that add nothing, or each business change edits every layer, regroup by business capability.
- **Modules by business capability** suit most applications that will grow. Take them from workflows and actors. A module per database table yields record managers with the real logic smeared among their callers.
- **A small core with plug-ins** suits a product whose variation arrives as rules, formats or customer-specific features. The core must not name individual plug-ins.
- **A chain of steps** suits one-way transformation, such as import and conversion.
- **A few coarse services, possibly on one database,** suit several teams that need separate releases but still benefit from joins and transactions.
- **Event-driven parts** suit work where many reactions follow a fact and the initiator needs no answer. They are a poor fit where the user waits for a definite result.
- **Functions run on demand** suit short, stateless, irregular work. Splitting one service into a function per method does not make the pieces independent while they share its data and releases, and functions that scale out fast can swamp a database that does not.

These combine. A modular application with one event-driven part is ordinary.

## When the domain is new

Long-range predictions of what will change are usually wrong. Design so that change is cheap, and decide late what is expensive to reverse.

Boundaries drawn in a first version tend to move. Inside one codebase, moving one is a refactor. Across services it is an API change plus a data migration. Stay with modules until features stop crossing the same line. A team rebuilding a domain it has already run for years can start from known boundaries.

In an unfamiliar stack, find what enforces a boundary there, such as a package, assembly, crate, schema or supervised process, before assuming a network is needed.

Verify that each proposed unit has a named need, evidence for it and a measurement that would show improvement after the split. If a unit's row reads "cleaner" or "more scalable" with no number, keep it a module.
