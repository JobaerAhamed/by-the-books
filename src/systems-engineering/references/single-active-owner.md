# A job or component must have exactly one active instance

Start with what goes wrong if two run, and what goes wrong if none does. During a network fault you can usually protect against only one of these fully.

| If two run at once | If none runs for a few minutes | Choose |
| --- | --- | --- |
| Harmless or slightly wasteful | Anything | Let several run. Add no lock |
| Harmful | Acceptable | One supervised instance, with effects still protected |
| Harmful | Not acceptable | Elected owner on a proven coordination service, plus rejection of stale owners |

**First try to remove the need.** If items can be claimed one at a time from a table or queue, with the effect itself made conditional, not only the claim, since a claim that expires can be taken while its first holder still runs, any number of workers can run. A unique key on `(invoice, period)` stops a second run of a billing job from creating a second charge record. It does not by itself stop a second outside charge or email. This is usually better than guaranteeing one runner, since even one runner may crash and start again half way.

**A single supervised instance** that restarts on failure is often sufficient. Estimate the gap from detecting a crash and from each release: two minutes of restart each day is about 99.86% availability. It is not strict exclusion. A supervisor that loses contact with a machine may start a replacement while the old one is still running, and a rolling release may overlap them on purpose.

## Why a lock with an expiry is not enough

A persistent lock record without expiry or owner-death detection can remain stuck after a crash. Session and transaction locks can be released by the system that grants them, although detection may take time. A record with an expiry frees itself, but it cannot stop a holder that has only stalled. Say a worker publishing a hotel's room rates holds a 15-second lease, and garbage collection, a suspended machine or slow storage freezes it for 25 seconds. The lease lapses, a second worker takes it and publishes new rates. The first then resumes, still believing it is the owner, and puts the old rates back.

Checking again just before writing narrows the gap but does not close it, because the pause can fall between the check and the write. Renewing in the background has the same weakness.

The protected resource has to refuse the old owner. Each grant carries a number that increases. The resource stores the highest seen and rejects a lower one, in the same atomic step as the write. This is **fencing**. Here the stalled worker holds grant 7 and its successor grant 8, so a store that has seen 8 refuses the write marked 7. The resource can refuse the old owner only after it has seen the newer number, so a new owner registers its number with the resource before reading the state it will act on. A random lock value identifies the owner for release, but does not say who is newer.

If the resource cannot check a number:

- When the lock and the data are in the same database, take a row lock or a transaction-scoped lock, then read the state and make the protected write in that same transaction, so no separate number is needed. Every writer must take the same lock. Make sure the read sees data committed before the lock was granted, since a snapshot taken earlier can be stale. The database releases such a lock when the transaction ends; a session-scoped lock lasts until it is released or the session ends. A disconnect before commit may leave the transaction active until it is detected, and a disconnect during commit leaves the outcome unknown. Look the operation up by its identity. Finding nothing may only mean that the first transaction is still open, so repeat under the same identity with a unique constraint on it.
- Use the resource's conditional write, with a condition that itself enforces the rule, such as a change from pending to paid. An unchanged data version does not prove current ownership.
- For an outside call such as a payout, record the intention first, conditionally so that only one worker can, and give each item a stable key the provider deduplicates on. If it offers none, or may no longer remember the key, establish the outcome or send the item to a person. Choose to stop instead of risking a duplicate.

## Electing an owner

A node cannot trust its own view, since one that feels healthy may already have been declared dead. Something else must decide: one authoritative store with a conditional write, or a majority (quorum) of replicas when that store must survive failure itself. Use a proven coordination service or the facility in the platform. Do not write a protocol, or infer death from a missed heartbeat alone. A lock kept in a store that can lose its latest writes when it fails over may be granted twice. That is tolerable for avoiding wasted work, but not for protecting money.

- Set the expiry from real pauses and renewals. Short values cause needless changes of owner, and long ones extend the outage.
- An overloaded owner can be declared dead, and moving its load then overloads the next. Where a wrong move is costly, have a person confirm it.
- When renewal fails, the owner stops work, ideally by ending the process.
- Divide the work into several independently owned partitions if one owner is a bottleneck. Each needs its own number.
- Use durations from a monotonic clock that also counts time spent suspended, such as `CLOCK_BOOTTIME` on Linux. The ordinary one can stop during suspension, so the owner believes its lease is still valid. Comparing wall clocks across machines is unsafe. A virtual machine paused by its host may not be counted by any guest clock. No clock replaces rejection by the resource.

Scheduled tasks inside an application run in each copy of it. Going from one instance to two is a common way to start sending two emails.

Verify in a test environment by suspending the owner beyond its lease, letting another take over and make progress, then resuming the first. Its next write should be refused. Killing the process does not test this, because a dead owner writes nothing.
