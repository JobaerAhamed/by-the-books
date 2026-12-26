# Someone wants to rewrite this module from scratch

"Nobody understands it" describes why the rewrite is risky, because the missing knowledge is exactly what a replacement must reproduce. Years of fixes live in the old code as odd branches, and the new version meets each case again in production.

**Separate it from the task at hand.** A feature due this sprint should not wait for, or silently become, a rewrite. Add the feature as a tested unit joined to the old code by one call. It can then move to the replacement unchanged if the rewrite happens.

**Weigh the options on evidence.**

| Signal | Points toward |
| --- | --- |
| Change concentrates in a few areas | Improve those in place, leave the rest |
| There is a point where calls can be intercepted | Replace piece by piece behind that point (strangler fig) |
| Small, inputs and outputs well specified, results checkable | Rewriting the unit, often cheaper than understanding it |
| Platform is unsupported, or the core data model cannot express current rules | Replacement, still in slices where possible |
| The complaint is style, age or language preference | Leave it |
| Tangled, unspecified and heavily used | Pin and improve first. A full replacement here fails most expensively |

Entanglement alone does not settle it. A tightly coupled module with a clean outer interface can still be swapped from outside.

**Before agreeing to replace, write down:**

1. The behaviors callers rely on, collected from callers, stored data, reports and support history as well as the code. Include ordering, rounding, error text and what happens on empty input.
2. Which of those the new version will deliberately drop, and who accepted that.
3. What happens to features and fixes meanwhile. Two live versions mean paying twice for each change, and a freeze has its own cost.
4. The first slice that will carry real traffic, and the result that would make you stop.

**Replace with the old version as judge.** Run both on the same inputs and compare outputs, then explain every difference as a bug in the old, a bug in the new or an agreed change. Recorded inputs are safest. Comparing on live traffic needs the owner's agreement and the new version's effects suppressed, or the customer gets two emails and two charges. Differences in time, ordering and generated identifiers need normalizing, or noise will hide real ones. Move one slice at a time with a way back, and keep the old path until the slice has met its rare cases, such as a month end.

**When a rewrite is right,** say so. A 150-line converter with a published format and a folder of sample files can be rebuilt in an afternoon and compared file by file. Insisting on incremental repair there wastes effort. The same is true of a prototype that was never meant to last, provided its lessons are written down.

How whole systems are divided into services is a different decision. This covers replacing a unit of code.

Verify that the relied-on behavior list exists before the new code does, that both versions agree on recorded inputs including failures, and that the old code has a named owner and date for deletion. A replacement that never retires its predecessor leaves you with two modules nobody understands.
