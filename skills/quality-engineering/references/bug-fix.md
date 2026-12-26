# A defect is being fixed: what test proves it, and what else is broken

This is about proof. Finding an unknown cause is a separate job and comes first.

1. **Reproduce the report as a failing test before the fix.** Use the smallest input that still fails, at the lowest level where the fault is visible. See it fail for the reported reason. A test that fails because of a typo in its setup proves nothing.
2. **Fix the cause and watch the same test pass.** If the fix was already written, take it out temporarily by hand or test the previous version in a separate checkout. Do not discard uncommitted work to do so.
3. **Probe the neighborhood.** One reported value is a sample of a wrong rule. If a coupon is refused on its last valid day, check the days on either side and the comparison used for its start date. Look for:
   - the values on each side
   - the opposite operation: if saving is wrong, is loading?
   - the same pattern copied elsewhere, found by search
   - the same mistake in stored data, which the code fix leaves wrong
4. **Ask what should have caught it.** A missing boundary case, a stub that answered nicely, a suite that does not run on this path, a requirement nobody wrote. Close that gap if it is small. If it is larger, name it. The answer decides whether one test or a different kind of check is needed. If your code depends on behavior that someone else changed and nothing went red, the missing check is yours to add.

**Choose what the test guards.** Name it for the rule, with the ticket as a note. "Coupon is accepted on its last valid day" still makes sense in two years. Assert the correct behavior, not the absence of the old symptom: checking that no exception is thrown also passes when the feature does nothing.

**Level.** If the defect was in wiring, configuration or a query, a unit test with the correct wiring assumed passes before and after. Test where it broke. If the user-visible failure needed several parts, one test at that level and one narrow test of the cause may both be justified.

**Worth adjusting when.**

- **An outage is in progress.** Restoring service comes first; take any action on the live system only with the approval of whoever runs the incident. Add the test before the matter is closed.
- **It cannot be automated at reasonable cost:** particular hardware, a rare timing, a third party. Try to automate the decision around it. For the rest, write the manual steps, the conditions, how many attempts reproduced it before and how many clean attempts followed. "Failed 6 of 40 before, 0 of 120 after, same board" is evidence. "Tested manually" is not.
- **A race.** Force the order with a pause point. If that is impossible, repeat enough times for the old rate and call the evidence statistical.
- **The fix is a deletion or an upgrade.** Test the behavior users need, not the removed code.
- **An equivalent failing test exists.** Use it and add no copy.
- **Only a typo in displayed text.** A test of the string adds upkeep and no protection, unless something parses it.

**Stored data.** Repairing what the defect already wrote is a separate, approved step: report it first.

**A security defect.** Keep the test for the specific hole and vary the attack: another endpoint, another identity, another encoding. Try these only on a disposable deployment with test identities. Before publishing the test, check with the owner whether it reveals the hole while deployments are still exposed.

**Unreproducible reports.** Record what was tried and what would be needed next: version, account state, time, logs. Add an assertion or a log at the suspected point. Do not close it with a speculative change described as the fix.

**Verify.** The new test fails on the old code with the reported symptom and passes on the new. At least one neighboring case is covered or was examined with a stated result. The summary says whether existing data needs repair and which related places were searched.
