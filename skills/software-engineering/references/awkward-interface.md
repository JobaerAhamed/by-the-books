# Callers keep using this module wrong or must know too much

Judge an interface by what a correct caller has to know: names, order of calls, units, which settings matter, what to do with each error. When that is nearly as much as the implementation contains, the module is shallow: it saves little and each caller becomes a place to get it wrong.

| Symptom | Likely remedy | Limit |
| --- | --- | --- |
| Calls must happen in a fixed order, and forgetting one fails quietly | One operation that does all of it, or a scoped form that opens, runs the caller's code and closes | Keep the pieces when callers really interleave other work |
| Every caller supplies the same setting | Choose the default inside, allow an override | A default that is dangerous when wrong, such as a timeout of forever or a public visibility, should be explicit |
| `render(doc, true, false)` | Separate named functions, or a named option | A flag the caller already holds as data can stay a parameter |
| `transfer(from, to, amount, fee)` with two ids and two numbers | Distinct types or one named-field argument, so a swap is rejected or visible | Overkill for private code with one caller |
| A value passes through six functions that ignore it | Hand it to the object that uses it when that is built, or use a context object | A context becomes a bag of globals. Keep it small, immutable and typed |
| Callers fetch fields, decide, then write back | Move the decision into the module as one operation. The same goes for reaching through one object into another's parts (Law of Demeter) | Pure display code may read freely |
| A setter for every field | Operations named for what callers accomplish | Plain data carriers are fine as plain data |
| The function both changes state and answers a question | Split them so the question can be asked safely (command-query separation) | Atomic operations such as pop or claim-next must return what they changed. Splitting them creates a race |

**Absorb difficulty that belongs inside.** If each caller retries, chunks or converts units the same way, do it once in the module, retrying there only what is safe to repeat. Do not absorb what the module cannot decide. A payment client that reports every timeout as "declined" looks simple and makes a reliable program impossible, because a refusal and an unknown outcome look the same.

**One level of abstraction, one contract.** A module whose operations mix `bookShift` with `flushRow` leaks what it was meant to hide. State what each operation requires, what it promises and what stays true (design by contract). Accept little more than you can honor and promise no more than you keep. A broken contract is a bug to fail on, not user input to handle.

**Accept loosely, return strictly, within meaning.** A function that only iterates can accept any sequence. Return one complete shape so callers need no checks for optional leftovers. Loose acceptance stops where interpretation starts: guessing the order of `03/04/2025` moves an error out of sight.

**Remove special cases from the normal path.** If every order carries a list of surcharges, empty when none apply, pricing code adds up the list and never asks whether there is one. Do this when empty truly behaves like the general case. If "none" and "empty" lead to different actions, keep them distinct.

**Sketch a second design before settling** when several callers will depend on it. The first idea is seldom the best. Write the call site for the common use and the hardest use under each. Seeing both side by side costs minutes and often yields a third. Skip this for a private helper.

**Write the caller's documentation first.** State what it does, units, whether bounds are inclusive, what null means, who releases returned resources and what may be thrown. If that needs an account of the internals, the interface is leaking. Put the constraint into a type or name where the language allows, and in a comment where it does not, leaving out what the type already says.

**Changing it later.** Add the better operation, let the old ones call it, and move callers. Existing users of the clumsy form may rely on its quirks.

Verify by writing the common call from the documentation alone, then attempting the most likely misuse: wrong order, swapped arguments, missing cleanup. It should be impossible, rejected or loudly wrong, not quietly accepted.
