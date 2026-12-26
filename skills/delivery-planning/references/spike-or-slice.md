# Should the first build be a throwaway or the start of the real thing?

Before an early build, declare which it is: a disposable spike that answers one written question, or a thin slice through every layer built to production standard and kept. A spike needs an explicit discard step, and a quickly generated demo counts as one until hardened. If someone is likely to insist on shipping the spike, build the slice instead. Work inside one layer behind a settled interface needs neither.

**Choose by the kind of doubt.**

| Doubt | Plan | Why |
| --- | --- | --- |
| One narrow question: can this library parse the format, is the query fast enough, does the vendor send this field | Spike | Quality work around the question delays the answer |
| Whether the parts fit: authentication, data, screen, deployment | Slice | Layers finished separately meet for the first time at the end, where every one of them is a suspect |
| Which of several approaches is better | One spike per approach, same test for each | Overlap is acceptable because at most one approach survives |
| What people want or how it should look | A sketch or clickable mock, shown to them | Working code adds cost without adding an answer |
| None, it is one layer behind a settled interface | Neither, build it | An early build with no question is ceremony |

**Write a spike as a contract.** State the question, what a yes and a no would look like, the time limit and what will be discarded. State what is kept as well: measurements, the decision, and responses and failing inputs with secrets and personal data removed. A spike that runs out of time has a result, which is "not answered in two days". Choose the fallback, or grant one more limited attempt with a changed approach. Extending it a day at a time is how a spike becomes the product.

**Make the spike face the condition that worries you.** Common false passes:

- A query is quick on 1,000 rows and scans all 40 million in production.
- A sandbox accepts requests the live service limits, signs differently or bills.
- The sample file is the clean one. Ask for the worst real file.
- One user works. The doubt was about fifty at once.

**Pick the vertical slice (a walking skeleton) so that it passes through the risk.** Take one real case through every layer, deployed the way the product will be, with real authentication and real storage. Narrow its breadth: one currency, one role, no settings. Keep its depth: tests, error handling and logging for that one case. A slice that fakes the layer nobody has tried is a demo. Say which layers are real when reporting progress.

Expect a second attempt at a design to come out better than the first, because the first one teaches what the question was. That favours keeping early attempts cheap enough to throw away, and leaving room after the first slice to redo a part that now looks wrong. It is no reason to plan a full second system.

The default reverses when:

- **People will insist on shipping the spike.** Build the slice, even though it answers later.
- **The slice would take most of the project.** The first real case may drag in half the platform. Spike the riskiest joint, then slice.
- **A failure during the attempt is expensive.** Use a simulator, a copy or an offline rig before any live path.
- **The spike turned out well and small.** It may be promoted if it goes through the same review and tests as anything else, as an explicit step with its own estimate. What must not happen is promotion by nobody deleting it.

In an unfamiliar stack the same split holds. A bench test of one valve is a spike. One bottle through the whole line at low speed is a slice.

**Verify** that each early build carries one of the two labels. For a spike, the plan has the question and a discard step. For a slice, name the riskiest layer and confirm it is real in the first version.
