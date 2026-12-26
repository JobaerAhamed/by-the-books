# The plan edits code that has no trustworthy tests

Before editing code that no test covers, capture what it does today in tests placed at the narrowest point where the planned change will show, covering only the area you touch. Confirm they pass on the unmodified code and fail when you break it on purpose. Report odd behavior you find there instead of fixing it in passing. An existing higher-level check that exposes the whole change can serve as the pin.

In the plan this is its own step, ahead of the first behaviour change, with its own time limit.

**Decide where to pin by looking at where the planned edits converge.** These are characterization tests, and a place where behaviour can be observed or swapped without editing the code at that place is a seam. Suppose three edits are planned inside a pricing routine: a discount, a rounding change and a tax fix. All three show up in the total returned by one public function. Tests placed there guard all of them with one setup. Tests on each private helper would cost more and would be rewritten when the helpers move. Tests through the whole application would be slow and would blame the wrong part.

| Situation | Pin here |
| --- | --- |
| Several edits meet in one function's output | That function |
| One edit in one branch | The nearest callable unit around the branch |
| Output is a file, a message or a row | Capture the artifact for a set of inputs and compare |
| Nothing can be called without the full system | The outermost observable: a request and response, a report, a log of commands sent |

**Choose inputs from reality.** Take a few real cases for each branch being edited, with personal data and secrets removed, the boundaries, and one input that produces an error. Replace timestamps, random identifiers and ordering that carries no meaning with fixed values. Otherwise the pin fails on its own and people learn to ignore it.

**Then each behaviour step changes only its own expectations.** When the discount lands, discounted cases change and the rest stay equal. If a shipping case moves as well, the edit reached further than planned, and you learn it at that step. When code is moved or extracted, check too that it is still wired in. Cleanup that the pins now make safe gets its own step, or is dropped on purpose.

**The pins must run by themselves, and in seconds where possible,** or people stop running them. Run a slow one every few steps. Code that everyone is afraid to touch needs this first.

**To add behaviour without touching much untested code,** write it as a new tested function or wrapper and call it from one place. Plan the cleanup, or the logic ends up duplicated. Say that the old code stays untested.

**If the code will not run in a harness,** the plan gains a step before the pin: make the smallest change that lets it run, such as passing in the connection it creates for itself. That edit happens without a net, so keep it mechanical, review it line by line and give it the narrowest check available. If even that looks risky, add the behaviour outside the old code as described above.

**Odd behaviour found while pinning is a decision, not a cleanup.** Record it as it is, report it, and give the correction its own step once somebody has confirmed that nothing depends on it. A tax figure that looks wrong may match invoices already issued.

**Know what a pin cannot show.** It says behaviour is unchanged for the inputs chosen. It does not say the behaviour was right, and it seldom covers concurrency, load or data shapes nobody sampled. Name those gaps if the edit touches them.

Skip or shrink the pin when:

- the code is disposable, or will be deleted by this same plan;
- the behaviour is being replaced on purpose, in which case test the new requirement and pin only what must survive;
- an existing higher-level check already exposes the change;
- service is down and the fix is one contained line. Fix it, check by hand, and make the pin the next step;
- pinning would cost more than the edit could plausibly damage. State the risk accepted.

A request for a small change does not authorize a test suite for the whole module.

**Verify** in your own isolated copy, never a running system, by breaking the targeted code on purpose, for instance by flipping the comparison you are about to edit, and confirming the pin turns red. Undo only that edit and confirm green before the first real change.
