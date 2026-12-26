# The service costs too much or burns too much for the work it does

Efficiency is useful work per unit of resource, not how fast one request returns. Spend effort only where the bill or capacity limit is large enough to repay it.

## Find where it goes

State the target first: the resource, per unit of work, as a function of input size, at what load, and what reaching it is worth. Without one there is no point at which to stop.

Attribute from measurement, not from suspicion. Break spend into compute, memory, storage, data transfer and purchased services, then by service and operation. Do a rough sum before building anything, using orders of magnitude: main memory 100 ns, a local solid-state read 100 µs, a round trip inside a data center 0.5 ms, across an ocean 100 ms.

Match the profile to the symptom in a running instance: processor profile for high CPU, heap for memory, task or thread dump for piling work, off-processor or wait profile when latency is high and CPU is idle. Get approval before capturing from production and prefer a low-overhead sampling profile. A full heap dump can pause the process and holds live data, so take it from an instance out of rotation and protect it like production data. Where the platform supports continuous profiling, compare releases to see when a cost arrived.

## Act at the level where the waste is

| Level | Examples | Cost of the change |
| --- | --- | --- |
| Do less | Drop unused features, data, copies and calls | Often hours. Deleted data and copies do not come back |
| Retention | Shorter history for logs, backups, versions or records | Irreversible: it deletes what is already older than the new limit. Treat it as dropping data and meet the conditions below first |
| Algorithm and query | Replace work that grows with the square of input, add the missing index | Moderate, often the largest gain |
| Configuration | Pool sizes, instance shape, compression of new data | Usually small and reversible, after a load check |
| Capacity and purchase | Scale down, commit to discounts, change product | Fast, and it keeps the waste |

Before dropping data or a copy, confirm from access records that nothing reads it, check retention duties and whether it is the backup, and get the owner's approval. A discount commitment is hard to reverse and needs the budget owner's approval.

Buying capacity is right when engineering time costs more than the saving, and it is wrong when a single inefficient operation drives the growth.

Performance trades against availability, security and readability. Make the trade on purpose. When users wait on something that cannot be made cheaper, caching, fetching ahead or doing part of it later may improve what they perceive at lower cost.

Removing spare instances is also removing failure headroom. Recheck the capacity needed with one unit lost before claiming a saving.

**Verify.** Compare the same unit cost under comparable load before and after, run side by side or back to back, and confirm that latency and error rate did not move.
