# Two or more services write the same data

Assign each piece of state a single owner: the only code that writes it and the place its rules are enforced. Everything else asks the owner or consumes what it publishes. Where several parties must write the same data, split it, route the writes through one of them, or merge the parties, since shared writes leave rules half enforced. To check, list every code path that writes each field; a second writer is a finding.

First confirm it is the same fact. Two services that insert separate rows into an audit table do not conflict the way two services that update one balance do. Then list the writers with what each writes and under which rule. Search for direct SQL, scheduled jobs, triggers, admin scripts and imports as well as the services. Those are the usual missed writers.

| What the list shows | Resolution | What it costs |
| --- | --- | --- |
| Each service writes different columns of one row | Split the table by owner, joined by the same identifier | Creating and deleting now involve two owners |
| One service holds the rules and another makes a small change | The owner exposes that operation and the other calls it | The caller depends on the owner, or must queue the request |
| Many services append, and none reads back at once | A dedicated owner fed by a durable queue | Delay, duplicate delivery and one more thing to run |
| Both must change it within one transaction | Merge the services, or at least the capability | A larger unit |
| Both genuinely decide the value | A missing concept: record each decision separately and let one owner derive the result | Some modeling work |

Expose an operation, not a setter, and check and apply inside it in one atomic step, such as a conditional update, since copies of the owner race too. `increaseCreditLimit(customer, amount, reason)` lets the owner refuse. `setCreditLimit(value)` moves the race to the network: two callers both read 100, add 20 and 30, then write 120 and 130, and one increase is lost.

A queue in front of the owner separates the services in time, but does not order or deduplicate by itself. Give each request an identity so a repeat is recognized. If the sender needs to know whether the owner refused, it needs a reply path and a pending state. A refused command nobody reads is a silent failure.

## When several writers are acceptable

- **Copies of the same service.** They run the same rules. Ordinary concurrency control applies.
- **A stage in a migration.** Name the end condition, and which writer wins a conflict until then.
- **The rule can live in the database.** With a small stable constraint, one team and no spare capacity for a new service, an enforced constraint, or a stored operation used by all writers, can be a sound owner. With a stored operation, withdraw direct table writes, or it is only a suggestion.
- **Mergeable data.** Independent additions to a set, or counters combined by addition, can accept writes in several places if the merge does not depend on order and each contribution is counted once. A limit such as "never below zero" breaks that.

A shared library that wraps the writes centralizes code, but not control. Consumers run different versions, so two versions of the rule act on the same row.

## Moving to one owner

1. Record every write path and its rate.
2. Add the owner's operation and move writers one at a time.
3. Log writes from the other credentials, long enough to cover rare jobs such as year end. This finds the job nobody remembered.
4. Withdraw the write permission once none remain and the owners of the data and the affected jobs approve.

In an unfamiliar stack the shared resource may not be a table. An in-memory table, a file, a cache key or a cloud bucket used by two components calls for the same decision.

Verify with permissions: in a test environment with the same grants, attempt the write using another service's test credentials and confirm it is refused. Then send two overlapping changes through the owner and confirm both effects survive.
