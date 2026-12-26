# The same input does different things depending on what happened before

Orders, subscriptions, sessions, wizards, linked screens, connections and device controllers can pass all their single-step tests and still get stuck, because the defect needs a particular order of events.

**Get the states.** Take them from the project's model, enum or status column, then add the hidden ones: a pending save, a lock held, a retry scheduled, a dirty flag, an event received but not handled. A boolean pair such as `paid` and `cancelled` is four states, and the fourth is where the questions are.

**Write a table** with states down the side and events across the top. Each cell is one of: goes to another state, ignored on purpose, rejected, or nobody knows. The unknown cells are findings. Ask about them or report them, and do not encode the code's current behavior as if it were the rule.

**Choose cells.** Small tables can be covered fully. Otherwise take, in this order:

1. Every state reached at least once.
2. Every error or waiting state together with the way out of it. Being stuck is the failure users report.
3. Transitions with a hard-to-undo effect: charge, ship, delete, notify.
4. At least one event that must be refused in each terminal state, asserting that state, data and outgoing effects are all unchanged. A refusal that still sends the email passes a status-only check.
5. The same event delivered twice.
6. The rarest legitimate transition, since daily use never exercises it.

**Interruption.** For each transition with more than one step, stop between the steps. Example: cancel arrives after payment is captured and before the order is marked paid.

| Step | Payment | Order |
| --- | --- | --- |
| capture succeeds | captured | pending |
| cancel is handled | captured | cancelled |
| capture handler resumes | captured | paid, or an error nobody handles |

The test pauses the handler at the second row with a controllable stand-in, delivers the cancel, lets the handler finish, then asserts one acceptable end state. Which end state is acceptable is a business answer: refunded and cancelled, or paid with the cancel refused.

**Reaching a state in setup.** Prefer driving the public operations, because a state written straight into storage may be one the system can never produce. If the path is long, build it once in a helper. Direct insertion is right when the state exists only in old data or after a crash, and then the test is about recovery and should say so.

**Long random walks.** If the table is large and an invariant is easy to state (total never negative, never two active subscriptions), generate sequences of valid and invalid events, check the invariant after each step and print the sequence and seed. Keep the named tests as well, since a random walk may never reach the rare one.

**When not to.** If output depends only on the arguments, input cases are enough. If a library owns the state machine, test your table and its effects and leave the engine alone. For three states with two transitions, a table is the test file itself.

**Unfamiliar stack.** If the logic is mixed with hardware or framework callbacks, feed events to the decision function and read its commands back as data. Name what that leaves out: real event order, debounce and timer accuracy.

**Verify.** Tick each state, each way out and each refused event against a named test. Then remove one guard from a transition and confirm the refusal test fails for the right reason.
