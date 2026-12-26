# Rewrite it, reshape it or keep patching?

Start with the outcome wanted. "The module is awful" is not a goal. "A tax rule change takes three weeks and should take two days" is, and it lets the options be compared. If the pain is one slow release step or one fragile file, address that alone.

**Gather evidence before naming the size of the job.**

- What depends on it and what it depends on, counted as crossing points and not as lines of code.
- Which files change together in the history, if history exists. Files that repeatedly change together across the boundary mark a false boundary.
- Which data it shares with the rest, and who else writes it.
- Whether requests can be intercepted from outside: a gateway, a queue, one entry function, a file drop.
- How its true behaviour could be learned: tests, a specification, recorded inputs and outputs, people who remember.
- Where changes and failures have concentrated. Much of the code may never need touching, and a few modules often account for most of the trouble.

**Do not pull out a piece only because it hurts this month.** One with no clear boundary and no interception point tends to carry the same tangle into one more deployment.

**Compare the options using that evidence.**

| Option | Suits | Main cost |
| --- | --- | --- |
| Leave it, patch as needed | It rarely changes, or retirement is planned | Each change stays slow |
| Reshape in place | Clear entry points, behaviour worth keeping, regular changes | Discipline over months |
| Replace piece by piece behind a stable boundary (strangler fig) | An interception point exists, inside or at the outer edge | Running and synchronizing both |
| Replace one tangled area | The mess is local | Building the interface around it first |
| Replace it whole | Small and well specified, the platform is a dead end, or most of the old behaviour is unwanted | A long time before any value, and unknown behaviour to rediscover |

Score the options against this system's constraints and not from a generic list of pros and cons, which can point the wrong way once, say, a fixed release date or a shared table is applied. Compare things of the same kind, such as two ways of moving the billing part, not one new component against a whole new platform, and check that no option is missing or counted twice.

**Tangled internals establish risk, not a verdict.** A knotted system whose traffic all passes through one front door can often be replaced route by route without untangling it first. There, shared data is the harder part: while both versions handle orders, decide which one writes each record. Conversely, tidy modules around one shared mutable table may resist any split.

**Put route-by-route switching outside the old application,** in a gateway or proxy where one exists. Routing done inside the old system waits for its release schedule and shares its failures.

**Learn why it is there before removing or rewriting it** (Chesterton's fence). Odd code often carries a fix whose reason nobody wrote down.

**Price a full replacement honestly.** It chases a moving target. If the old system receives features for a year while the new one is built, each is built twice or refused. The old one holds hundreds of small corrections that nobody wrote down, and users will report their absence one by one. Include:

- the period in which both run: two sets of fixes, two on-call subjects, synchronized data;
- establishing equal behaviour, for example by feeding both the same real inputs and comparing outputs, with the new system's writes, messages and payments captured and not carried out;
- the final switch, and removing the old system.

Decide how the new part could later be retired while it is still cheap to build that in.

**Prefer an order in which stopping early still leaves value.** Take one piece that is painful, representative and separable, replace it completely including removal of the old part, and measure. Split a little, look at latency and data consistency in production, and be ready to stop there. Estimate the rest from that. If the plan delivers nothing until month nine, the decision to continue will be made on faith each month.

**What to tell whoever asks:** the outcome, the evidence, two or three options each as a range with its coexistence cost, a recommendation and the first piece that would test it. If the evidence has not been gathered, offer a few days to gather it in place of a verdict. How the new part should be structured is a separate design decision.

A small component with a clear boundary and good tests needs none of this survey. If the outcome calls for replacing it, replace it and compare against its tests. Otherwise patch it or leave it.

**Verify** that the recommendation cites counted crossing points, shared data and an interception point or its absence. Then name the evidence that would have led to a different option.
