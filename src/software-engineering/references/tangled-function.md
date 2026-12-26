# New behavior must go into a long function nobody dares touch

Ask whether the change adds logic or alters logic already there. That decides everything else.

| Change | Approach |
| --- | --- |
| A new computation or rule at one point | Sprout it: a separate function, written test-first, called from that point |
| Something before or after the whole operation | Rename the original, put a wrapper under the old name |
| Several new steps sharing state | A new type that holds that state, called once |
| A different result from an existing calculation | Nothing can sit beside it. Pin the behavior, then edit in place |
| The third such addition to the same function | Stop adding. The function now deserves its own restructuring |

**Beside the old code.** Give the new function plain values and let it return a decision, leaving the old function to act on it. `isSuspicious(amount, country, history)` is testable; a helper that receives the 40-field context object and mutates it has only moved the tangle. The call site is still untested, so add one check that the function is reached with the right arguments. A correct rule wired after an early return never runs.

**Wrapping** changes when things happen, so answer three questions first:

1. If the original throws or returns early, should the new part still run?
2. If the new part fails after the original has saved, is the operation reported as failed? The caller may then repeat a completed action.
3. Does the original run inside a transaction or lock that ends before your addition begins?

Calls from within the class go to the renamed original or to the wrapper depending on which name they use. Check recursion and overrides too.

**Overriding in a subclass** is a further opening where the language and design already use inheritance: subclass, override the one step and leave the original untouched. It is quick and low-risk, and it is meant to be followed by moving the behavior to a better home. Overriding a concrete method that others rely on makes the hierarchy hard to reason about, and the subclass must still be usable wherever the parent is.

**Changing logic in place.** Pin the outputs, then make the area smaller before touching it:

- Extract only pieces you fully understand, starting with those that take few values in and give at most one back. A fragment that reads five locals and changes three is a poor first cut.
- Watch what extraction can alter: a `return`, `break` or `continue` that now leaves only the helper, a variable assigned inside and read much later, an exception caught at a different level, evaluation order of calls with side effects.
- When you cannot observe an intermediate decision, add a temporary recording variable, assert on it while restructuring, and remove it once the extracted function returns that value.
- Prefer automated refactorings where the tool is trustworthy for the language, and still read the result.

If the locals are hopelessly shared, move the whole function into its own type and turn the locals into fields. That is an intermediate state which makes further extraction mechanical. It is not a good resting place.

**Say what it costs.** New code beside old buys safety and leaves the old function as it was, sometimes with logic partly duplicated. State that in the handoff so the leftover is chosen, not hidden. If the function is well tested or short enough to understand, skip the detour and edit it properly.

**In a language without functions as values or subclasses,** a separate routine called at one point still works. Pass values explicitly instead of adding another shared global.

Verify that the diff to the old function is a single call or a rename when you worked beside it, that new logic has tests of its own including its failure case, and that one test through the old entry point shows the new behavior taking effect.
