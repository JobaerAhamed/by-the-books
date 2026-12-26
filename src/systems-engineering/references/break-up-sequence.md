# An existing system is being broken up

Name the reason and the measure of success first. An extraction programme without one tends to continue until money or patience ends, leaving a system half in each shape.

## Assess before planning

Produce a map of which components call which, and which tables each reads or writes. Generate it from imports and queries, since drawings show the intended structure. Then compare routes:

| What the map shows | Route to consider |
| --- | --- |
| Recognizable components, few cycles | Tidy in place, then extract by component |
| Tangled code, but requests or events can be intercepted at the edge | Replace one capability at a time behind that interception point |
| No usable components and several teams that must separate | Give every part a full copy of the code, then strip out whatever that part has no use for. Accept duplicated code and a period of duplicated fixes |
| Small, well understood, little hidden behavior | A bounded rewrite may be cheapest |
| No unmet need after all | Leave it, and add boundary checks |

Tangling establishes risk, not the need for a rewrite. A full replacement chases a system that keeps gaining features, and earns no production experience until late. Recommend one only against a costed comparison with the incremental routes, and with the owner's agreement.

## The default order

Work through these stages in order, so that the changes that are cheap to undo come first.

**Inside the existing deployable.** Bring duplicated domain logic together, group the code into components by business capability, break the cycles between them and give each a small interface. Then gather the components into a few coarse domains. A wrong boundary found now costs a refactor. After extraction it costs a migration.

**A separate service on the shared database.** Extract one coarse domain. Give it its own database role limited to the tables it uses, and record the sharing as interim, with the condition that ends it.

**A separate service with its own data.** Move the data once its ownership is clean, and only for a reason that needs it. Divide a service further where measurement shows a need.

One part may have an urgent, isolated driver such as audit scope or a runaway load. Take that part out first. Its data may have to move with it, because leaving card numbers in the shared database would defeat the purpose.

## Which part goes first

Weigh how much separation would gain against how entangled it is. A unit that is easy but gains nothing is a reasonable first move only as an explicit trial of routing, pipeline, monitoring and rollback, small enough to reach production in weeks. Say that it is a trial. The hardest, most central part is a poor first move because every unknown arrives together.

## Moving traffic

Replacing a system piece by piece behind a router until nothing is left of the old one is the **strangler fig** pattern.

Put a routing layer in front of both, outside the old system, so callers see one address. Routing through the old application ties each switch to its release and keeps it on the path. A new service may call the old one, if that call is recorded as interim and translated at the edge (an **anticorruption layer**) so the old model does not leak in.

For each capability: route a small share or a test group, compare results, increase, then delete the old path once the agreed period for routing back has ended. If the two versions do not share a store, divide writes by a stable key such as customer or account, so that every read and write for one record goes to the same side, and before switching a key, stop its old writers, background jobs and requests in flight included, have the old side refuse further writes to it, and only then confirm that the new side holds its data including changes made during the copy. For reads, both can run while you compare answers. Do not run both for a write unless one is isolated from real effects, or the customer is charged twice.

Rollback has a limit. Routing back is safe only after new writes are stopped and drained, and only if the old store holds every acknowledged write and the old version can read and update that data. Otherwise keep the new owner and fix forward. Before the switch, either arrange that reverse flow or name the point of no return and who approves it.

## Work with no request to intercept

Batch jobs, desktop clients and scheduled imports have no route to flip. Look for another seam: an input file or queue that can be directed to either version, or a table the new version can fill in shadow for comparison.

Verify each extraction by deploying it alone, then rehearsing the route back in a test environment after writes have been made through the new service, and confirming nothing is lost. Track how many old paths have been deleted. Extraction without deletion leaves two systems to run.
