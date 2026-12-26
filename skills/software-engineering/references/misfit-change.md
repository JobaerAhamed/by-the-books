# The feature does not fit the code: reshape first or bolt it on

Decide by where the next change of the same kind would have to go. Suppose a price function branches on five customer types and each branch holds an else-if chain of three tiers. A fourth tier means five edits, and a branch you miss falls silently into the last `else`. Lift the fifteen amounts into a table keyed by type and tier, prove the results unchanged, and the fourth tier is five rows with a lookup that can reject a missing one.

Ripples are the general symptom: a change that sounds local touches many modules, people avoid certain files, or nobody can say who is affected. Coupling also travels, so follow it past the direct callers.

**Reshape first** when the change needs an edit in several places, another flag in a crowded function, or knowledge the code scatters. Do only the part of the reshaping this change needs, as steps in which no expected value changes. Then add the behavior as its own step.

**Bolt on** when one of these holds; say which, and record the reshaping you put off. The smallest diff is not automatically the safest, since each bolt-on leaves the next change harder.

- a live failure is being contained and the special case is quicker to verify
- the code is disposable, or rarely visited behind an interface that hides the mess
- the affected area has no check and building one costs more than the change is worth; put the new logic beside the old code instead of inside it
- the owner limited the task to the smallest diff
- the special case is truly one of a kind and reads clearly where it is

**Pick the reshaping from what hurts.**

| What you see | Shape that usually fits | Leave it alone when |
| --- | --- | --- |
| A chain whose branches differ in values | A lookup table | Branches differ in logic, so the table fills with functions and flags |
| The same type switch in several functions | One implementation per case, chosen once | The switch exists in one place; a plain conditional reads better |
| Many callers test for one special value and react alike | An object or value carrying that default behavior | Callers react differently, or absence is news they must act on |
| Two concerns interleaved, such as computing and formatting | Two phases joined by a plain data structure | Each phase would need most of the other's state |
| Two stored fields that must agree | Derive one from the other | The stored value is a record of the past, such as the price at purchase, or recomputing is measured as too slow |
| Code whose job is converting around an awkward data structure | Change the structure, after routing access through functions | The structure is a persisted or published format |
| Helpers cut along the wrong lines | Inline them into one unit, then extract along better ones | Other callers rely on the helpers |

**Limit the spread.** The reshaping is out of proportion when it touches modules the feature never reads or cannot proceed in steps that each pass. At that point offer it as separate work with its cost and take the smallest honest route for the feature. A flat refusal to add the feature until the design is fixed serves nobody.

**Warning signs** such as a long function, a method that mostly uses another object's data, or the same group of values passed everywhere say where to look. No metric decides for you.

**In an unfamiliar stack** the same test applies: find how the project already varies behavior by case (a registry, dispatch table, strategy, copybook) and use that form before importing one from another language. Where the language lacks a construct you need, such as an exhaustive enumeration or assertions, build a small convention for it instead of dropping the idea.

Verify in two parts. After reshaping, the existing checks pass with their expected values untouched. After the behavior step, feed a case the new entry should cover and one it should not, including a combination with no entry, and confirm the missing one is reported instead of priced by accident.
