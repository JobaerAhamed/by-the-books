# Which level should this check live at, and should it block a merge

Pick the level by the failure it must catch, inside the levels the project already has. A level is right when the failure is possible there and the test is as narrow as that allows.

| The failure is in | Lowest level that can show it | A lower test would |
| --- | --- | --- |
| A decision, calculation or branch | The function or small group of classes, in memory | |
| A query, mapping, constraint or migration | The access layer against the real engine | Assert on what the stub was told to return |
| Wiring, configuration, permissions, serialization between parts | One request through the assembled application | Pass with the setting missing |
| Agreement with a separately deployed system | A check against its contract, sandbox or recorded traffic | Freeze yesterday's assumption |
| A journey across several systems | End to end | Miss the handover |

**A wide test fails and no narrow one does.** A narrow test is missing, or a stand-in disagrees with the real part. Add it where the fault was; debugging from the top each time is the cost of not doing so.

**Default shape** (the test pyramid). Many narrow tests of the logic, each in memory and done in milliseconds; a test that needs a running database or a network belongs with the integration tests wherever it is filed. For each important flow, one assembled success path that crosses the dependencies, plus the failures that only a real dependency produces: a unique violation, a rolled-back transaction, a refused permission. End-to-end runs only for journeys whose failure would be an incident. Prefer three narrow integration tests to one that crosses everything, because the wide one fails for thirty reasons and names none.

**When the shape inverts.** If the code mostly moves data between a store and a screen, there is little logic to isolate. Isolated tests there restate the wiring. Write mostly integration tests, possibly no end-to-end ones. Decide from the code: count branches that encode a business rule. If there are few, invert.

**When the logic cannot be reached cheaply.** Ten branches buried in a request handler tempt people into ten slow tests. Move the decision into a function that takes values and returns a decision, leave the handler as a thin shell (a humble object), test the decision with many cases and the shell with one. Do this only if refactoring is in scope. Otherwise test at the reachable level and record the cost. When the logic is simple and the handler already has a fast test client, leave it there.

**Do not test the same rule at three levels.** One rule change then breaks three suites. Keep the variations low, and let the higher test prove only that the rule is connected. Overlap is worth paying for on destructive or money paths, where a second independent check is deliberate.

**What blocks a merge.** Block on tests that are fast and reliable enough that a failure means something. Run slower or outside-dependent ones after merge or on a schedule, with a named owner and a fast way to revert. A broken blocking build comes before new work. State the window this opens: a query check that runs nightly means a broken query can live for a day. If the change touches exactly that area, run the slow suite once before merging.

**A suite too slow to run.** Measure before restructuring: per-test durations usually show a few tests, repeated environment startup or fixed waits taking most of the time. Then, in this order:

1. Remove waits on fixed delays and repeated startup of the same service.
2. Where the build allows it, declare every input of a step and run it isolated. The same commit then gives the same result, so unchanged targets can be cached instead of rerun; an undeclared input makes a cached pass a lie.
3. Move case variations out of slow tests into fast ones, keeping one slow test per connection.
4. Run in parallel, once each test owns its data.
5. Split into a blocking set and a later set.

Do not answer slowness by sharing mutable data between tests. It buys minutes and pays with order-dependent failures.

**Unfamiliar stack.** Levels differ by what is real in the test, not by tool names. Ask what runs for real here (process, storage, network, device) and which failures that leaves invisible. On embedded targets the host-run test covers decisions, and timing, interrupts and electrical behavior remain a named gap.

**Verify.** For each slow test, name the failure a faster test could not show. For each stubbed dependency, name the test elsewhere that exercises the real one. Then break one connection on purpose, such as a wrong column name or a missing route, and confirm that something in the blocking set or a named later set goes red.
