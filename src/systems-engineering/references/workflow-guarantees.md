# One business action changes data in several services

A chain of local transactions with a compensating action for each step that can be undone is a **saga**. Write beside the workflow whether all-or-nothing is required, who drives the steps and whether the user waits. Settle the three together. Queuing the steps for speed while still promising that all succeed or none do is usually the worst mix.

For a flow whose steps must all complete, the usual default is a coordinator with eventual consistency, calling synchronously or by message. Events without a coordinator suit simple, high-volume flows.

## Is all-or-nothing really required?

Ask what happens if one part completes five minutes after another. Ask the person who owns the rule, in terms of its consequence: "May points appear a minute after the order?"

| Answer | Design |
| --- | --- |
| Fine, if it completes in the end | Commit the main fact, then finish the rest in the background with recorded state |
| Fine, if the user sees that it is pending | The same, with an honest intermediate status |
| Someone could exploit or be harmed by the gap | Reserve first, then confirm |
| No intermediate state may exist, even briefly | One transaction covering every participant, or a changed boundary. Otherwise report the requirement as unmet |

Do not infer tolerance from the fact that a refund is technically possible. Some rules forbid the act itself, such as charging without authorization.

## When the last answer is real

Look for the simple case first. If the data already lives in one database, use one local transaction, even if two modules are involved. A distributed process there adds failure states for nothing. The same holds for a distributed database that supports transactions across its partitions: use them where the documented guarantee fits and the latency is acceptable.

If the data is in separate services, treat the need as evidence for one boundary and propose moving the state together. A commit protocol across different systems, such as two-phase commit, holds locks while it waits, and can block if the coordinator is lost at the wrong moment. Each participant that must agree is one more bottleneck and one more way to fail. Consider it only where every participant supports it with the atomicity and visibility the rule needs, someone already operates its recovery, and the time spent holding locks is short.

## Reserve, then confirm

Also called try, confirm, cancel.

Use this when a gap is tolerable only if nobody can exploit it, or when merging is impossible because the other side is an outside provider, another team or a mandated service. It does not meet a requirement that no intermediate state may exist. Propose it for such a case only after the owner accepts visible holds, expiry and the recovery outcomes, which changes the requirement.

1. Reserve in each place: hold the seat, the points or the card authorization. Each hold expires.
2. When all holds exist and have time left, commit the decision in your own store.
3. Confirm each hold. Retry under the original identity, which the holder deduplicates, while the hold and the retry policy permit it. A confirmation with no reply stays unknown until the holder shows a final state. On expiry or definitive refusal, enter the agreed recovery or manual-resolution state and do not report completion.
4. If a hold is refused before step 2, release the others or let them lapse. A hold request with no reply is unknown, not refused: repeat it under the same identity, or leave it pending until the holder gives a definitive answer.

Details that decide whether it works:

- The hold has to last longer than the confirmation retries can take. A hold that lapses after step 2 leaves a sale without its seat. Have the holder refuse a late confirmation clearly, and define what happens then. Other holds may already be confirmed, so that recovery has to cover them.
- Capacity on hold is unavailable to others. Long holds on scarce stock lose sales.
- Reserving and confirming need stable identities so that repeats are harmless.
- An outside provider may offer no hold. Then put that step at the point where failure is cheapest, and define its reversal with the business.

This is not a transaction. Others can see held and confirmed states at different times.

## Protecting data while steps are in flight

- Mark the record as pending, and let other operations refuse, wait or queue behind it.
- Prefer operations that can be applied in either order. "Add 5" survives interleaving and "set to 15" does not, provided each addition is applied once.
- What the decision depends on, such as a price or limit, may have changed since the first step. Make the decisive step conditional on it, or on its version, at the owner. Reading it again beforehand only narrows the gap.
- Do not show a pending result as final.

Verify in a test environment by interrupting the action between each pair of steps and reading the state as a different user would. Each state should be one the business has accepted. Then let a hold expire just before its confirmation and check that the result is defined.
