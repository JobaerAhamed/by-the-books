# A limit, threshold or approval rule keeps changing

## Is it policy or part of the meaning?

- **Policy:** a manager could change it next quarter and the thing would still be the same thing. Approval limits, late fees, free-shipping thresholds, who signs off.
- **Meaning:** changing it would change what the concept is. A payment allocation cannot exceed the payment. A closed period takes no postings. Keep these in code.

Evidence for policy: it differs by branch, region or tier, it has changed before, or it comes from a memo. A number that has never varied can stay a named constant. A settings screen for it adds untested combinations and lets someone switch off a safeguard.

A setting is also no way out of an undecided question. If nobody knows whether refunds need approval, get the decision.

## Date it and version it

Store policy as entries with a scope, a value, a start and usually an end. Refuse overlapping entries for one scope in the same atomic step as the write, and decide what a gap means. Refusing to decide is safer than falling back to an old limit or to none.

Overwriting the value in place loses two things: whether last month's approval was right when it was made, and the ability to schedule a change for the first of the month.

On every decision, record the policy version and the inputs it used. "Approved under limit v7, 25,000, amount 24,300" answers an auditor. Re-evaluating with today's policy does not.

## Which date selects the version?

This question causes most of the disputes, and the business has to answer it. An expense claim has at least four dates: money spent, claim submitted, claim approved, claim paid.

A meal costs 60 on 28 June. The cap falls from 75 to 50 on 1 July and the claim is submitted on 3 July. By spending date it is allowed, by submission date it is refused. Neither is a bug until someone decides. Common answers:

- The date of the underlying act, when people relied on the rule in force at the time.
- The date of the decision, when the policy limits the decider's authority.
- The date of agreement, when a contract fixed the terms.

For work in flight, choose explicitly: finish under the old policy, re-evaluate at the next step, or restart. Re-evaluating can revoke something the customer was told they had, so ask before making it the default.

A retroactive change is a separate act. Find the affected decisions, let the owner choose which to reopen, and record each reopening. Do not backdate the entry and let past results shift.

## Exceptions

Real policies have them: a director approves one case above the limit. Model that as a named override with who, why and which case. Without it, people raise the limit for an hour and lower it again, and every decision made in that hour is suspect.

Decide who may change the policy itself. If the person bound by a limit can edit it, the limit does nothing.

## How far to generalise

Start with a value the rule reads, then a small table keyed by scope. Consider a rule engine or an expression language only when non-developers truly author varied rules and someone will test and review them. Otherwise the logic moves to a place with no types, no tests and no review.

## Verify

Test the instant before and the instant of a change, a scope with no entry, and a case that starts before the change and ends after it. Then, in a test environment, alter today's policy and confirm that a stored past decision still explains itself.
