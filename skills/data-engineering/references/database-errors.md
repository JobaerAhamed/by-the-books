# What should the code do when the database returns an error?

Every call needs an outcome: retry, translate to a domain result, or fail loudly. Branch on the error code and constraint name the driver exposes, not on message text.

| Error | Meaning | Response |
| --- | --- | --- |
| Unique violation on a known constraint | The fact already exists | Return the domain answer (taken, already processed). Any other constraint is a failure |
| Foreign key, check, not null | Bad input or a bug | Reject. Retrying repeats it |
| Serialization failure, deadlock | The engine refused the work to protect others. Some undo only the statement | Roll back, then rerun the whole transaction, including its reads and decisions, with a small jittered limit |
| Lock wait or statement timeout | Contention or a slow plan | Roll back, then retry only if the caller still has time and the load allows. A timeout raised by your own client, with no reply from the server, is unknown instead |
| Connection lost inside an explicit transaction, before commit was sent | Rolled back only if every effect was part of the transaction (below) | Rerun from the start if so, otherwise treat as unknown and reconcile |
| Connection lost during an autocommitted statement | **Unknown.** The statement is its own commit | Treat as a loss during commit: look up the outcome before repeating |
| Connection lost during commit | **Unknown.** It may have committed | Look up the outcome on the primary by a unique operation ID. Finding nothing is not proof of failure, so repeat only under that ID, unique in the transaction of the effect, or when the record, read after the first attempt can no longer take effect, shows nothing. Otherwise leave it pending for a person |

**When a lost transaction is really gone.** If every effect belongs to a transactional unit and no commit or implicit commit could have happened, the server rolls the abandoned transaction back when it closes it. Schema statements that commit implicitly, non-transactional tables and procedures that commit on their own break this, so reconcile before repeating. The server may hold the old locks until it notices the disconnect, so bound the retries.

**The state after an error differs by engine.** Some refuse every further statement until you roll back. Others undo only the failed statement and leave the transaction open, so continuing and committing saves half the work. Roll back explicitly on every engine.

**Errors that do not raise.** An update that matched zero rows is often a lost race or a wrong ID, so check the affected count. Some drivers report a failure while iterating only after the loop ends, leaving a truncated result that looks complete, so check for it. An error at commit counts too.

**Effects inside a retried block** run again. Keep remote calls and emails outside it.

**Log enough to diagnose**: operation, error code, constraint, statement with placeholders, duration and a request ID. Leave out parameter values and raw error details by default, since they can carry passwords, tokens and personal data, and a unique violation message quotes the duplicate value. Do not show engine messages to end users.

**Verify.** In a disposable environment, force a duplicate, a deadlock with two connections and a killed connection around commit. Each gives the intended response, no half-written data and a log line someone can act on.
