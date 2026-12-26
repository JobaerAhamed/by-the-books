# Tests are wanted and nobody said which

The mistake to avoid is even coverage: working through files in order, so accessors and glue get tests while the branch that overwrites customer data gets none and nobody hears about it.

**Build the list of failures first, not the list of functions.** For each thing the change or module does, write what a wrong result would look like and score two things.

- **Damage:** can it be undone, how many people or how much money, and would anyone notice? A silent wrong number outranks a crash of the same reach, because the crash reports itself.
- **Likelihood:** branching logic, code changed recently or by many people, a file with past defect fixes, an unfamiliar library, and anything described as simple that nobody checked. Version history answers most of this. Fixes per file over the last year is a better guide than complexity alone, because defects cluster.

| | Likely | Unlikely |
| --- | --- | --- |
| **Hard to undo** | Test first, several cases, include the failure path | One test of the guard that prevents it |
| **Easy to undo** | Test the main branches | Skip and say so |

**Look one step outside the diff.** List callers of whatever changed, readers of any column or message it writes, and jobs that run on the same data. A changed default is often harmless in its own file and wrong in the third caller.

**Usually skip:** plain accessors, framework behavior, generated code, inputs the type system already rejects. Test them anyway when a ranked failure lands there: a mapping is trivial code, but a mapping that swaps net and gross is a money defect. Keep runtime tests for inputs a type checker cannot see, such as parsed payloads and data written by older versions.

A precondition that stops at once, before anything is written, also adds little as a test of its own, unless the condition is a business rule. A missed check that would let bad data through is a different case.

**When the default reverses.**

- A throwaway script whose output a person inspects once needs no ranking and perhaps no test. Check that it is thrown away and does not write to shared data.
- A regulated or safety-related component may require coverage of everything with traceability. Follow that rule, then use ranking to choose the order.
- A tiny change in risky code is not small for this purpose. One changed comparison in a refund path deserves its boundary cases even if the diff is one character.
- When defects keep appearing in one module after several rounds of tests, report that. More tests there may cost less value than simplifying or replacing it, which is the owner's decision.

**When time is short,** trade breadth before depth. Two tests that truly guard the destructive path beat twelve that touch every endpoint and assert a success code. Do the most damaging item first so that stopping early still leaves the best state, and keep each item complete enough to merge alone.

**Know when to stop.** Stop when the next failure on the list is one the owner would accept finding in use. Repeating similar passing cases adds little. If a test set has stopped finding anything (the pesticide paradox), change the kind of check (different inputs, a different level, a person exploring) before adding more of the same.

**In an unfamiliar stack,** the ranking needs no tooling: ask what this code can destroy, what it can miscalculate, and what it can expose.

**Verify.** Each top item names its check, each check names its item, and the summary has a short list of what stays untested with the reason. If a check maps to no item, drop it or name the failure it guards.
