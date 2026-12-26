# It calls the wrong tool or invents the arguments

Separate four faults, because each has a different fix: it should not have called anything, it chose the wrong tool, it chose the right tool with bad arguments, or it misread a correct result.

**Choosing**

- Compare what each tool's name and description say with what a new colleague would understand. State when to use it, when to use its neighbour instead, units, and what comes back.
- Merge tools that the model confuses and that always occur together. Split a tool whose `mode` argument changes its meaning or its risk.
- Offer only what the current task needs. Every extra definition uses context and competes for selection. With a large catalogue, choose a subset by task or search the catalogue first, then measure whether the needed tool was in the subset. A missing tool looks like a model error.
- Review usage counts and confused pairs. Do not delete a tool merely because it is rare: account recovery may be used once a month and still matter.

**Arguments**

1. Remove values the model has no business choosing. Bind user, tenant, role and approval state from the authenticated session.
2. Prefer choices to recall. Return candidates with identifiers from a search tool and accept only an identifier the caller may use. A model asked for an account number it was never shown will produce a plausible one.
3. Validate at execution: type, range, existence, ownership, current state and business rule. Enforce ownership and state inside the write itself, with a conditional update, a constraint or a row lock held from check to write, because state can change after a separate check. A valid order number belonging to someone else passes a schema.
4. If a required value is missing, make asking the user a normal outcome. "Transfer to Alex" with two people named Alex needs a question.
5. Do not repair a consequential argument silently. Rounding, nearest match and default currency are decisions.

**Results and errors**

- Return errors the model can act on: "date must be in the future, received 2020-01-02" leads to a correction, while a stack trace leads to guessing and may expose internals.
- Distinguish "no records", "failed" and "timed out, outcome unknown". Return "not permitted" only when the caller may already know the record exists. Otherwise return the same result as for a nonexistent one and record the refusal in the log, since the model will repeat whatever it is told. An empty list returned for a failed search becomes "you have no orders".
- Return the fields needed, with units and truncation marked. "20 of 340 shown" prevents a false total.
- Say whether repeating is safe. After an unknown outcome on a write, look up the effect before trying again, or repeat with the same deduplication key and arguments while the receiver still retains the key. A lookup that finds nothing is final only if it reads the authoritative record and was made after the first call could no longer take effect. The model's belief that it failed is not evidence.

**Execution.** Keep a mapping from allowed names to functions with an authorization check inside each function, not only in the prompt or menu. Set limits on calls, time, rows and spend. Parallel calls suit independent reads. Order writes that depend on one another. Generated code or queries are arguments with the largest possible range, so run code isolated with no credentials and limited network, files and time, run queries under a read-only role with narrow data access, or replace them with specific operations.

**Exception.** An exploratory internal tool over disposable data can expose broader capabilities if isolation is real. Reading does not make a tool disposable: private data and expensive scans still need authorization and caps.

**Verify.** With test accounts and stubbed effects, test the four faults separately: a request needing no tool, two near-neighbour tools, a well-formed identifier that does not exist or belongs to another user, and a tool that times out. Assert on calls and system state, not on the final sentence. Track argument rejection by tool. A rise often means a changed description or an upstream format change.
