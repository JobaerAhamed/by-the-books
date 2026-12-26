# The symptom is gone: is it fixed

Two sentences decide it. Why did it fail before? Why does it not fail now? If either answer is "the change seems to help", the work is unfinished. A delay, a retry, a lock, a cache clear or a reorder can each move a failure without removing it.

**Correct the origin.** Follow the bad value back to the first place it was wrong. A null check in the address formatter stops the crash, while the import that drops addresses keeps losing customer data. Work backwards: who passed it, who built it, which input produced it.

The point where it surfaced is still the right place when the value is legitimate there. If the schema now allows a missing address, the formatter handling absence is the fix, and the other readers of that field need the same decision. Guarding the symptom is also acceptable as stated containment when the origin is code you cannot change or a release cannot wait. Record the real cause, an owner and what will remove the guard.

**Reviewing someone else's fix.** Ask what the diff alone cannot show:

- Which competing operation or input caused it, by name? "Added a mutex around the read" helps only if every writer takes the same lock. A read locked against nobody is still racing.
- What did the failure look like on demand, and does that same run pass now?
- Did anything else change that could explain the improvement?

Asking for this is different from rejecting the change.

**Prove it in both directions.** Run the regression test against the code without the fix and see it fail for the expected reason, then with the fix. A test written afterwards that has never failed may be testing nothing. Remove the fix by reversing its patch in a scratch copy, so that nobody's uncommitted work is touched. If the failure needs load or luck, test the mechanism deterministically, for example by controlling the order of two operations, and keep the slow reproduction outside the ordinary suite. Where no automated test is practical, such as a hardware timing fault, record the manual procedure and its result before and after.

**Small fixes deserve full attention.** A one-line correction is made with the least context and reviewed least. Read the callers of the changed line, and check values at the boundary you moved: changing `<` to `<=` fixes one end and may break the other.

**Then look sideways and back.**

1. *Siblings.* Search for the same mistake in copied code, parallel paths and the other direction, such as import and export. Fix those in scope and report the rest.
2. *Damage already done.* Correcting the code does not repair records it wrote. Find how many are affected and offer a repair as a separate, reviewed step. Changing stored data needs its own approval and a way back.
3. *Workarounds.* Someone may have compensated downstream. With the cause gone, a double correction gives a new wrong answer.
4. *Diagnostics.* Remove temporary logging, delays and disabled code.
5. *The gap.* Ask why no existing check caught it, and close that gap if it is in scope.

**Do not trade a visible failure for a hidden one.** Catching the exception, returning a default or relaxing the assertion makes the report go away and the wrong result permanent.

Verify that the regression test fails without the fix and passes with it, the explanation covers every observation including the odd ones, and everything in the final diff is the fix, its regression test, or an in-scope sibling of the same mistake.
