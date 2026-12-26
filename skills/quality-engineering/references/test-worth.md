# Is this test worth keeping?

A test is an asset only while what it catches is worth more than what it costs to write, read, run and repair. A badly built suite can cost more than having none: people stop running it, or stop believing it, and the upkeep remains. The aim is that changing the code stays safe and cheap over time, which neither a test count nor a coverage figure shows.

**Weigh the catch against the bill.** Look at recent edits to the test. How much time went into setting it up, waiting for results and chasing failures after harmless rewrites? Compare that with the cost of shipping a fault this test would catch. A test with no fault to name is not paid for by being quick and tidy. A test for a serious fault still needs someone willing to run it.

**Choose its size by the fault.** Widen a test when the fault lives between parts, such as wiring or a query. A rule inside one function, such as tax rounding, is cheaper to check directly. In both, assert what a caller can see, so that a rewrite of the insides leaves it green. False alarms cost more the longer a project lives, because they teach people to ignore red or to stop refactoring.

**Test code is maintained code.** Copied setup, unclear names and clever helpers are defects in an asset. Give a painful test the care given to painful production code. A test being hard to write usually points at the design.

**What to do with a weak test.**

- Fails on harmless edits: rewrite it against the outcome.
- Never able to fail: give it an independent expected value, or remove it.
- Slow and duplicated by a narrower test that catches the same defect: remove it, keeping one that proves the parts are connected.
- Guards nothing you can name: that is a fact about the search so far. Break the behavior and see what else fails before proposing removal.

**When to decide otherwise.** A characterization test held for one restructuring may be brittle on purpose: delete it afterwards. A slow test of an irreversible path can be worth its minutes. Regulated work may require tests that this weighing would drop.

**Verify.** For a test you keep, name a plausible defect that turns it red and a harmless change that leaves it green.
