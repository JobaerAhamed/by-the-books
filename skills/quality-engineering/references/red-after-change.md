# An existing test went red after a change, or looks pointless

A red test says that code and test disagree. It does not say which is right. Both quick answers are bad: editing the expectation can bless a regression, and reverting the code can defend an outdated rule.

**Decide from the requirement.**

1. Read what the test claims in its name, comments and the change that introduced it.
2. Find the present rule: specification, ticket, contract, caller, owner.
3. Place it in this table.

| Finding | Action |
| --- | --- |
| The rule stands and the new code breaks it | Fix the code |
| The task deliberately changes the rule | Change the expectation to a literal taken from the new rule, and list it as an intended behavior change |
| The result is unchanged and only internals moved | Rewrite the test against the outcome. The same edit in many tests is the sign |
| It failed before the change too | Say so, keep it separate, do not fold an unrelated repair into this work |
| It passes on rerun | Intermittent. Classify that first, since the change may have widened a race |
| The rule cannot be found | Leave the test, treat its claim as true, and ask |

Check the "failed before" row by running the test on the version without the change. A separate checkout avoids disturbing uncommitted work.

**A restructuring or speed change** is meant to leave results alone. Any expectation it forces you to edit is then a finding about behavior, until you can show that only internals were asserted.

**A new expectation comes from the rule.** Copying what the code now returns is how a regression gets approved. If the rule says postcodes are stored without spaces, write `SW1A1AA` because of that rule, and it may turn out that the new code still misses another case.

**Follow a deliberate change outward.** One changed expectation often means stored data, other readers and other services still hold the old form. Report those. Updating the last failing test does not make the rest consistent.

**Avoid by default:** skipping, loosening equality to "contains", widening a tolerance, wrapping in a retry, deleting. Each has a valid use when it follows from the rule. An assertion that compared a whole response for a rule about one field should be narrowed. State the reason beside the edit.

**A test nobody can explain.** Being unable to name its purpose is a fact about the search so far: learn why it is there before removing it (Chesterton's fence). The test may be the last trace of an old production defect or a promise to one customer. Before proposing removal, look at:

- the change that added it and any linked report
- strange literals, which often come from a real incident
- callers or data that could still produce that input
- whether another test fails when the guarded behavior is broken

Break the behavior and see what fails. If this is the only one, it is unique coverage. Rename it to state what it guards, record the uncertainty and leave it. Remove it when redundancy is shown or an owner confirms the behavior is retired. If cleanup was asked for, list the candidates with this evidence and let the owner choose.

**Many tests red at once.** Find what they share before reading any assertion, because one fault can explain fifty failures.

- The same line of a helper or setup: start there.
- The same complaint about a signature, field or message that no longer matches: an interface changed. Check who else depends on it before updating the tests.
- Red without your change too: compare the failing checks, the symptoms and how often they fail. Report what matches apart from your work, and look into anything new or worse.
- Only on one machine, or from a certain date: look at a missing setting, an expired certificate, the clock or another service.
- The same unexpected value everywhere: a default or a shared rule changed.
- Each passes alone and fails in a group: tests share data, state or a resource.

Fix the shared cause and rerun. Read what is still red one by one.

**A suite that was already red.** A tolerated red teaches that red is normal (the broken-window effect): fix it, or quarantine it with an owner. Record the failures before your change and compare sets, not counts: one fixed and one newly broken gives the same total.

**Someone else's change broke what you rely on.** If no test in the shared build failed and no published contract was broken, the gap belongs to whoever depends on the behavior: if you need it, test it. A broken contract is the provider's defect either way. Restore service, then add the check where the changing team will run it. This is what lets the owners of a shared library or platform change it without hunting for every consumer. The reverse holds too: before a shared change, run its consumers' tests, not only your own.

**Verify.** For each edited expectation, name the rule it comes from. Rerun the suite and compare the set of passing, failing and skipped tests with the set from before the change. Any test that vanished or became skipped needs an explanation in the summary.
