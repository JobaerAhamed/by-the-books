# Tests break on every refactor, or pass while the product is broken

Both come from asserting on how the code works. Such tests go red when nothing is wrong and stay green when the parts are called correctly and the answer is not.

**Order of preference.**

1. The returned value or raised error.
2. State read back through the interface a caller would use.
3. An outgoing effect, when the effect is the requirement.

Take the first that shows the requirement. Read-back should be independent of the write: a value fetched through the same cached object can be right in memory and never saved.

**When a call is the behavior.** An email, a payment request, a message another system consumes, an audit record someone must be able to produce: nothing in local state shows it, so asserting it is correct. Assert the fields the receiver relies on, the number of times it happened, and what should or should not happen on each failure path. Do not assert internal order around it unless order is the rule, such as reserve before charge. A cache or a metered service is similar: "the second read makes no request" is a requirement about a call.

**Signs of coupling to internals.**

- A rename or a move between classes, with unchanged results, needs test edits.
- The test mentions a private method or reads a private field.
- It checks that a collaborator was asked for data the code obviously needed. The result already proves that.
- Its assertions repeat the body of the function line by line.
- Production code carries a flag or branch that makes it behave differently under test.
- The name says which method was called and not what is true afterward.

**Entry point.** Go through what real callers use: the exported function, the endpoint, the visible control. If a private helper has so many cases that testing through the front is unbearable, that is evidence for making it a unit of its own with a real interface. If it cannot be reached from the front at all, it may be dead code. Testing a private member directly is acceptable as a temporary hold on legacy code before moving it.

**Precision.** Too loose misses defects: "not null", "status is 200", "contains". Too tight breaks for unrelated reasons: a whole response compared when the rule concerns one field, exact wording of a log line, timestamps. Ask which wrong results this assertion would let through and which harmless changes it would block. Compare whole objects when any unexpected difference matters, as in a public payload or a ledger entry. For a failure, assert the kind of error plus unchanged state, and the message only when users or programs depend on it.

**Logs.** Assert log content when someone outside the team relies on it, such as audit or support procedures. Leave developer diagnostics untested.

**Converting a brittle file.** First confirm which requirement each test guards. Rewrite two or three, show them, and convert the rest once the direction is accepted. For each, write the outcome assertion and see it pass, break the behavior and see it fail, then remove the call checks. Removing the call checks first leaves a period with no guard. If the outcome cannot be observed anywhere, keep the old test and say why.

**When the default reverses.** A project may require interaction tests by convention, or a component may exist only to coordinate: a scheduler or a retry wrapper has no result apart from the calls it makes. Test the calls there, at the level of what the other side sees.

**Verify.** Inline or rename an internal helper: nothing should need editing. Then return a wrong but well-typed value from the code: something should fail and its message should name the behavior. Undo both edits by reversing exactly what you changed.
