# You cannot tell what this code does

Reading harder has poor returns once a function exceeds what fits in your head. Set a target instead: you know enough when you can predict what your change will affect, including which outputs stay the same. Full understanding of the module is seldom needed. Reluctance to touch it is evidence too: the design may be wrong, or the problem misread.

**Cheapest sources first.**

1. **Run it on one input,** synthetic or a permitted and scrubbed real one, in a copy with outward calls stubbed or disposable, and follow the values with a debugger or trace. If you cannot tell what a run would touch, do not run it; trace it by reading. Watching which branches execute removes most of the code from consideration.
2. **Read from the edges.** Who calls it, with what, and what they do with the result often explains it faster than the body.
3. **Read history and tests.** The first version of a tangled function is usually short and shows the original idea. Later commits explain each wart.
4. **Sketch effects.** For the variable you will change, list what reads it next, through returns, mutated arguments and shared state. Missed shared state is the usual source of surprises.
5. **Refactor to learn, then discard** (scratch refactoring). In a separate checkout, rename, extract and delete freely until the shape appears. Then throw that copy away.

What you worked out and checked belongs in a name or a comment on the real branch, where edits are in scope, so the next reader is spared the same work.

**Why discard.** Edits made before you understand the code can change behavior while looking clean. Do this in a separate worktree or copy so existing uncommitted edits are untouched (a new worktree starts from a commit and will not contain them); discarding exploratory work with a reset inside the user's tree would take theirs too. If trustworthy tests already cover the code, these edits are ordinary refactoring and can stay.

**When the overall structure is lost,** explain the system in a few sentences to someone who knows nothing of it, then again, until a simple core appears. What you cannot explain is the next thing to run.

**Treat every explanation as a claim to test,** whether it comes from a comment, a document, a colleague or generated analysis. Turn it into a prediction: "for a refund in a closed period, this returns zero and writes no row". Run it. A wrong prediction is the valuable outcome, because it marks a belief that would have broken your change. Comments drift from code, and names do as well: something called `validate` may also save.

**Structure that misleads.**

- A variable reused for several purposes through one function. Rename each use separately in the scratch copy.
- Flags set early and read hundreds of lines later. Search every assignment before trusting the name.
- Behavior outside the text: triggers, annotations, middleware, macros, overridden methods, build-time substitution.
- Code run in an order set by registration or configuration.
- Statements that appear pointless but keep timing, locking or initialization order.

**An unfamiliar language** adds rules that make correct reading impossible until known. Look up its scoping, implicit typing, argument passing, integer division and what persists between calls. In Fortran 77, for example, `COMMON` storage matches by position and not by name, so two routines can call the same memory different things. Unless an `IMPLICIT` statement says otherwise, undeclared names starting with I to N are integers. Inserting a variable in one routine's block shifts what others read.

**When to stop and ask.** If the code encodes a business rule and two readings are plausible, running it tells you what it does, not what was intended. Bring the owner the concrete input and both outcomes.

Verify by writing down three predictions about the area you will change, at least one on an unusual input, and running them on the untouched code. Then confirm that no exploratory edit reached the real branch and that earlier uncommitted work is still present.
