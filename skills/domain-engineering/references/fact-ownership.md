# Several places write the same field

Assign each piece of state a single owner: the only code that writes it and the place its rules are enforced. Everything else asks the owner or consumes what it publishes. Where several parties must write the same data, split it, route the writes through one of them, or merge the parties, since shared writes leave rules half enforced. To check, list every code path that writes each field; a second writer is a finding.

Copies of the same owning program sharing one store count as one owner. Reading someone's published copy is fine. The problem is a second place that decides.

## How values get lost

Often nobody disagrees about the rule, and the damage comes from saving whole records.

1. A nightly import loads product 17: price 20, stock 8.
2. A sale reduces stock to 7.
3. The import saves price 22 along with every field it loaded, including stock 8.

The import had no opinion about stock and still destroyed the sale (a lost update). If a field reverts now and then, look for whole-record saves before looking for bad logic. As a stopgap, save only the fields this writer is responsible for, or refuse if the record changed since it was loaded.

Last write wins has the same effect with two genuine opinions. The winner is whoever was slower, which is no business rule.

## Decide who owns it

List each writing path with the field, the reason and what it knows. Then look for the pattern:

| What the list shows | Resolution |
| --- | --- |
| Writers touch different fields of one record | Split ownership by field, or split the record |
| All mean the same thing, one holds the rules | Others send that owner a request it can refuse |
| Each means something different by the field | It is two facts. Name both: `counted_stock` and `reserved_stock` |
| Responsibility passes over at a known point | Ownership by phase, with the handover as an operation |
| Many only add entries, such as audit or usage | An append-only record with one owner of its format |
| One is a person correcting an automated value | Keep both and state which one counts |

The last row deserves care. Support fixes an address and the next sync puts the old one back. Store the synced value and the override separately, with the reason and an end condition for the override. Otherwise the correction disappears or blocks good updates forever.

Ownership by phase is legitimate: sales owns the delivery address until dispatch and the warehouse owns it after. The rule is one owner at a time and a defined moment of transfer. After it, sales asks for a change and may be told no.

## Sending requests, not writes

Give the owner operations in business terms. "Set stock to 7" carries the caller's stale view, while "two sold" or "counted 7 at 14:00" says what happened and lets the owner combine it with what else it knows. A count that arrives late has to be reconciled with sales since 14:00. That is impossible if the count was simply written over the field.

An owner that accepts any value for any field is only a table with an extra hop. The rules are still in the callers.

## Copies for reporting

A warehouse or dashboard that reshapes another team's tables becomes a second place that decides what the fields mean, and it breaks when they change. Prefer that the owning team publishes the data it is willing to support, with its meaning and freshness stated, and that reporting reads that. Feed it after the fact, never as part of the business transaction, so a slow report cannot fail a sale. Nothing that must be exact at commit should be decided from such a copy.

## Moving to one owner

Give the owner the operation first, then move writers one at a time and record which path made each write. Remove write access when the log has shown the old paths idle for at least one full cycle of the rarest known job, in a way that can be restored quickly. Announcing the new rule while leaving access open moves nobody. If a writer cannot move, such as a vendor tool, enforce at the store or treat its writes as incoming claims to check.

If two parties need the field changed atomically in most of their work, the split is in the wrong place. Merge them.

## Verify

Search the code, jobs, scripts and stored procedures for writes to the field, and compare with what store permissions or audit logs show actually writing. In a test environment, run the import and a sale so that they overlap, and confirm both effects survive.
