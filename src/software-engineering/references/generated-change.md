# Checking a change you did not write by hand

This applies to code produced by a generator or delegated to an automated or human helper. Whoever merges it answers for what it does, so plan review time for it: the effort saved in typing moves into reading and checking.

**Before handing work out**

- State the task small enough to verify, with acceptance checks that can fail.
- Say what may be changed and what may not, and supply the constraints, versions and known pitfalls the producer cannot see.
- Keep standing project conventions in a written file instead of repeating them from memory, and ask for questions where a guess would matter.
- Supervise more closely as the work gets newer, more intricate or more damaging when wrong.

**Reading what comes back**

1. Compare it with the request. Output tends toward the most common solution, which may not fit this context, and may implement part of what was asked while looking complete.
2. Read the whole diff, the files you did not expect included. Look for edits outside the task, new dependencies, altered configuration and deleted code.
3. Check each unfamiliar call against the version in use. Names and options can be plausible and nonexistent.
4. Inspect what tests do not reach: error paths, authorization, resource cleanup, concurrency and what happens on empty or hostile input.
5. Inspect the tests. Weakened assertions, skipped cases, special handling for test inputs and mocks that echo the implementation make a pass meaningless.

**Scale the depth to the damage.** A throwaway script may only need running. Code that moves money, deletes data or guards access needs line-by-line understanding and an independent check. If you cannot explain a part, do not ship it on the strength of a green run. Reshape what you keep until it reads like the rest of the code.

A strong existing test suite is what lets repeated attempts converge; without one, pin the current behavior before asking for changes.

Verify that the acceptance checks fail without the change and pass with it, that the diff touches only what was agreed, and that you can say what it does on one failing input.
