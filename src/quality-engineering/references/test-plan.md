# Someone asks for a test plan or written test cases

The value lies in agreeing what will be tested, how, and what will not be. A filled-in template that nobody argued with agrees nothing. Find out who reads it and what decision it supports, and size it to that.

**A plan that fits on a page or two.**

1. Scope: what changes and what is deliberately left alone.
2. Ranked risks, each with the check that covers it.
3. Levels, environments and data, including what cannot be reproduced before release.
4. Exclusions and their reasons, for someone to accept.
5. Who does what, when checks can first run, and what would block the release.
6. Open questions and assumptions.

Name the people who own the requirement, the code and the release, and suggest that they review it while changes are still cheap.

**Written cases** are worth their upkeep when a check must be repeated by others, tracked or proven later. Each needs a starting state, steps or input, and an expected result that can be judged. An automated test with a clear name can be the case. Keep manual cases in whatever the team already uses, linked to the requirement, and match the detail to the reader. Unscripted exploring finds things plans miss, but record what was covered so that it can be repeated.

**Fit the way the project is delivered.** With small frequent releases, test as each piece lands and keep the plan current. Where testing is scheduled at the end, say that the window is what gets squeezed, and move review of requirements and design earlier. A regulated project may prescribe documents and traceability, and then follow that.

**Testing reports on quality and does not create it.** A plan cannot promise the absence of defects. If the risk is in an unclear requirement or a fragile design, say so instead of adding cases.

**Verify.** A reader can name what will not be tested, and each ranked risk points to a check, an owner and a time.
