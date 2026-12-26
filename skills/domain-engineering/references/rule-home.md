# Where should this rule live?

Decide by what the rule needs to know and who must obey it, not by where it is easiest to type.

| The rule | Home |
| --- | --- |
| Uses one object's data | An operation on that object |
| Calculates from amounts, dates or quantities | A function without side effects, or the value type itself |
| Needs several objects, none the natural owner | A stateless operation with a business name (domain service) |
| Is discussed as a thing: "the eligibility rule", "gold terms" | A named rule object or function (specification) |
| Spans a set and must survive concurrency | The set's single enforcement point |
| Controls who may use a feature | The project's access control, unless authority depends on the case itself, such as an approval limit |

Where the codebase is plain transaction functions or a framework's models, follow it. One well-named function beats a lone rich object nobody expects. What matters is that every path runs the rule and that a test can call it without a request, screen or network.

Name each operation for what it achieves, so a caller need not read its body. Use a design pattern here only when it says something about the business: interchangeable strategies fit when they are real, named policies.

An object that mirrors a table row is not a model by that fact. Put the rule in an operation it offers, or beside it.

## The coordinating handler

It loads, calls, saves and reports. It may branch on outcomes, such as refused or not found. It has gone too far when it branches on business facts: `if order.total > 500 and customer.tier == 'gold'`. The next entry point, usually an import or a second API, will not have that line.

If an operation can refuse, let the owner also answer "can this be done, and if not, why?" from the same code, so a screen can disable a button. The operation still checks for itself, because the answer may be stale by the time it is used.

## The rule needs data the object does not have

A credit check needs an outside score. Choose by cost and freshness:

1. **Fetch first and pass values in.** The default. The rule stays testable with plain values.
2. **Decide in stages.** When the fetch is slow or paid for and most cases do not need it, let the rule answer approved, refused or "needs a score", and let the handler fetch and ask again.
3. **Pass a lookup into the rule.** Accept this when the needed data depends on intermediate results. Tests now need a stand-in.

Data gathered beforehand can be old at commit. If that matters, carry its version or age and refuse when it is too old. An age limit only bounds staleness. Where data in your own store must still be unchanged at commit, lock it before reading it, or check and advance its version in the same commit. Another owner's data needs a hold or guarantee from that owner.

## The same rule in a query or in the client

A list of "customers eligible for renewal" often needs the rule as a query, because loading a million rows to call a function is not workable. Two forms are then legitimate if they are tied together: put them side by side under one name, and run a shared set of boundary cases through both. The usual drift is small and expensive: `>= 30 days` in one and `> 30 days` in the other.

A copy in the client gives quick feedback. Treat it as a courtesy, since the server's answer decides.

A database constraint is a good second line for a rule it can express exactly, and sometimes the main one under concurrency. A trigger that applies a branching business rule is harder to test and to find. Use one when some writer cannot be routed through your code.

## When not to extract

A guard used once, on its owner, that reads clearly should stay there. Extract when a second use appears, when the business names the rule, or when testing it needs elaborate setup. An interface with one implementation, added for flexibility, says nothing about the business.

## Verify

Search for the rule's constants and field comparisons across handlers, queries, jobs and clients. Each hit should be the home, a call to it, or a copy covered by the shared cases. Then, for a rule that does not rest on the store, run its test with the network and database unavailable.
