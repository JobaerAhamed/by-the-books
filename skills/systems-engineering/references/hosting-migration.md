# The system is moving to new hosting or a cloud: what happens to each part?

Decide per system, not once for the estate.

| The system | Do |
| --- | --- |
| Is needed by nobody, as shown by ownership checks and usage checks that cover rare cycles such as year end | Switch it off with the owner's approval, keeping its data restorable for an agreed period and for as long as retention rules require |
| Gains little from moving, is held by a constraint or will be retired later | Leave it where it is |
| Does something generic | Replace it with a bought service |
| Cannot meet a named quality without a new design | Change the design (refactor) |
| Is soundly designed but a burden to operate | Make small changes to use a managed database, runtime or storage (replatform) |
| Has to move for a deadline or data-center exit | Move it unchanged (rehost) |

Default to moving and redesigning in separate steps, so a fault can be traced to one of them. Reverse that when the present design cannot run at all on the target, or moving it unchanged would cost more than changing it.

## Watch the new distance

While some parts have moved and others have not, a call that was local crosses a network or a region. A request making 50 sequential calls that each gain 10 ms is half a second slower. Measure the calls per user action and the added latency before choosing the order, and move chatty neighbors together with their data.

Start at the edge: route traffic through an entry point that can send it to either side, move one service with few dependencies, compare latency, errors and cost, then continue.

Check what the old environment gave implicitly: a shared filesystem, fixed addresses, local scheduled jobs, network trust and licenses tied to machines. Object storage is not a filesystem. Expect higher latency and, unless the chosen service and bucket type document otherwise, no atomic rename.

Before moving writes, say how to return without losing data written at the new site, or have the point of no return approved by its owner.

Verify with a rehearsal, in a test environment or an approved window, that moves traffic over and back under realistic load, and compare the latency of the main user actions with the old figures.
