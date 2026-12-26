# A rule keeps growing flags and special cases

## Recognise it

- Each new request adds a boolean, and some combinations are meaningless or untested. Four flags give 16 combinations. Ask which the business recognises.
- The same condition is re-derived in several places with small differences.
- A function resists a name, or its name needs "and".
- Staff use a word with no counterpart in the code: "grace period", "house account", "stand-by".
- A relationship has facts of its own. Person and team are modelled, but role, start date and who approved it have nowhere to go. The missing concept is the membership.
- A rule sits awkwardly where it lives. A clinic appointment that works out who pays for cancelling late, and when to waive it, is missing something like "cancellation terms".

Not every long conditional hides a concept. If the branches are stable, exclusive and readable, leave them, or use a table. If the problem is only layout, restructuring is enough.

A rule that is awkward to state often means its concept has no name yet.

## Find it

1. List real cases by the name the business gives them, with the flags each one sets. The clusters suggest the concept.
2. Ask what the staff would say to explain a wrong result. "That's a loyalty offer, they don't stack with clearance" contains two concepts and a rule.
3. Look for the pairs that conflict and ask who wins. The answer is often a precedence or a budget nobody wrote down.
4. If nobody has a word for it, describe it and ask. A name invented by developers becomes one more thing to translate.

For discounts, `isVip`, `isStaff`, `stackable` and `skipMinimum` might become an offer, which has an eligibility, an effect and a rule for combining. The combining rule was the real problem, because it involves two offers and no flag on one of them can state it. A new campaign is then a new offer and a check against the existing combinations, not a fifth flag.

## Introduce it safely

- Record what current code does for the real cases, including odd ones, before moving anything. Some oddities are bugs, and some are promises to a customer.
- Introduce the type or operation, route one caller through it, compare results on real inputs, then move the others.
- Retire the flags once every caller has moved, since a new concept beside them leaves two sources of truth. Drop stored flags only after existing rows are converted and compared, combinations that fit nothing are decided, nothing outside reads them and a way back exists.
- Report differences you find. Do not settle them quietly in either direction.

A sequence that computes the old and the new answer side by side, with the new path free of effects, is worth it when money is involved. Compare for a period that includes a month end or a campaign change.

The cost of living with a model that no longer fits cannot be proved in advance, so do not require proof before changing it; require real cases.

## When to hold back

Close to a release, make the small patch and write down the suspected concept with the cases that suggest it. With only one or two examples you cannot yet see what varies, and an early abstraction fixes the wrong part. Wait for the third unless the first two already conflict.

Beware the general framework. "Any condition, any effect" with stored expressions moves the same confusion out of tested code. A concept should reduce what can be said to what the business means.

Large improvements often follow a small one. When the new concept makes neighbouring code simpler or removes a special case elsewhere, it is probably right. When it needs its own exceptions in the first week, look again.

## Verify

Describe three recent requests in the new terms. Each should be a new instance or a value, not a new branch. Put the conflicting pairs through it and have the business confirm the winner. Compare old and new results on recorded cases, and explain every difference.
