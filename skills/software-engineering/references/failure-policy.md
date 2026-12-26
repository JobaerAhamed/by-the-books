# What should this code do when something fails

Look for the project's own error policy first and follow it, including for return codes versus exceptions. A habit found everywhere, such as catching everything and returning null, is evidence of how callers behave. It is not necessarily a policy anyone chose.

**Sort each failure before writing a handler.**

| Kind | Default | Reverses when |
| --- | --- | --- |
| Situation that need not be an error | Redefine the operation. Removing something absent succeeds; a search returns an empty list | A caller would act on the difference, such as "nothing deleted" revealing a wrong id |
| Expected bad input | Reject where it enters, with a message the sender can act on | See the project's own rules for partial batches |
| Broken internal assumption | Stop the affected unit of work loudly, near the cause, with context | The system must keep controlling something. Enter its defined safe state |
| Dependency failure, timeout, full disk | Pass up to the level that can choose another route, inform someone or retry what is safe to repeat | A correct local recovery exists, such as reading from a second replica |
| Truly optional side work | Record it and continue | The work is less optional than it looks: audit entries, notifications required by law |

**Handling once** means one place decides. Layers between either let the failure through or add what they know (which file, which order) while keeping the original cause attached. Logging and rethrowing at every layer produces five entries for one fault. Translate at a module's edge, so callers of a repository are not catching a database driver's type, and keep internal detail out of what outsiders see: give them a plain message and a reference id that finds the full entry in your logs.

**Catch-and-continue is the case to challenge.** An unknown status treated as "active" lets a suspended account trade. An empty list returned for a failed query makes "no orders" and "could not ask" identical, and a cleanup job may then delete everything. Continuing is right when the result does not depend on the failed work and someone can still notice: a metrics call that fails must not fail a purchase. Catch the narrow failure, record it at a limited rate, and never let the silence look like success.

**Leave a consistent state.** A failure in the middle matters more than the error type. For each step ask what remains if the next one fails.

- Release what was acquired, in a scoped or finally form, in reverse order. A failing cleanup should not replace the original error.
- Prefer computing first and changing state last. Write a new file beside the old one, flush it, then rename it into place instead of truncating, and check that the platform makes that replacement atomic.
- Undo steps that can be undone. For those that cannot, record progress so a later run can continue.

A timeout means unknown, not failed, and finding no record proves nothing while the first attempt can still land. Repeat only if one of these holds: repeating is harmless; the receiver still deduplicates the same operation ID with the same arguments; or the first attempt can no longer take effect and the authoritative record, read after that point, shows nothing. Otherwise leave it pending until a definitive answer or a person settles it. Do not refund or undo it on a guess.

**How far should stopping reach?** Match the damage. A web server abandons the request and carries on. If shared in-memory state may be corrupt, restarting the process is safer than serving from it. A dose controller neither aborts nor continues with a substituted number; it moves to the state its designers defined. Software where a wrong answer is worse than none should halt, and software where interruption is worse may degrade visibly. That choice belongs to the project, so ask when it is not written down.

**Changing how an existing function fails is a behavior change.** Before replacing a returned null with an exception, find the callers that test for null, the ones that ignore it, and any loop that relied on continuing to the next item. Convert callers with the function or keep the old form as a wrapper until they move.

**Assertions** state what must be true if the code is right. Leave them on in production, where states occur that no test produced; switch off only a check that measurably costs too much. In a controller, a failed one must lead to the safe state, not an abort. Do not use them for input users can get wrong, and put no needed work inside them. Some builds strip them by default, so confirm, and use an explicit check where a failure must never pass silently.

Verify by forcing one failure at the bottom, one bad input at the edge and one interruption halfway. Each should surface once, at the intended level, with its cause, leaving no leaked resource or half-written state. Search the diff for handlers that neither act nor pass on.
