# A rule holds over a set of records, and valid requests still break it

Such rules include at least one administrator per account, at most 20 places, no overlapping bookings and spending under a cap. Every request checks the rule, every check passes, and the rule still breaks.

## The interleaving

This is **write skew**: two writers read the same set, then each changes or adds a different row.

A workshop takes at most 20 people and 19 are booked. Two more book at once. Each request counts 19, passes its check and inserts its own booking, and 21 people now hold a place.

The requests write different rows, so there is no write conflict and no error. A version number on each booking does not help, and nor does a transaction whose isolation permits this pattern. Updates and removals do the same: each writer changes its own row after reading all of them.

## Choose one enforcement point

Choose by the shape of the rule.

| Shape of the rule | Usual point |
| --- | --- |
| Unique among, or no overlap | A storage constraint, if the store can express exactly this rule |
| At most N, or a total under a cap | One counter or balance changed by a single conditional write that refuses at the limit |
| At least one, or a rule reading several fields | One owning record for the set, whose version every member change must check and advance |
| Spread over several owners or stores | Allot a share to each beforehand, or let one owner grant reservations |

Serializable isolation also works where the store documents that it prevents this pattern, every writer of the set runs under it and aborted transactions are retried.

Three ways the owning record fails in practice:

- **A member changes without touching it.** Adding or removing a row and leaving the owner's version alone brings the race back. Route every member write through the owner, imports and admin tools included.
- **The set is read before the claim.** Taking a lock and then deciding from data read earlier protects nothing. Read after the claim, or make the save conditional on what was read. In some stores a transaction that waited for a lock still sees its older snapshot, so check that behaviour.
- **The boundary does not contain the rule.** Bookings grouped by desk and day miss an overlap that crosses midnight. Pick a boundary that no violation can straddle, or claim every part a request touches in a fixed order.

A counter is a stored copy of the set. It holds only while every change to the set moves it in the same commit, so name a check that recounts it.

When the rule relies on a constraint or an isolation level, write that beside the rule in the code: "no overlap is held by the booking exclusion constraint". Otherwise the next storage change removes the rule without anyone deciding to. The exact constraint, lock or level is a storage question; this decision is that the rule rests on it.

## When prevention is the wrong tool

If no law, contract, licence or consent forbids a violation, it can be undone, the rule meets all four conditions for detect and repair (accepted by its owner, bounded, detected within a stated time, repair funded) and one conditional write cannot hold it cheaply, let requests through, scan for violations and repair them. If contention on one owner is the obstacle, first try a smaller boundary that still contains the rule, such as one workshop's places instead of the whole programme's.

Share-out suits caps. A 10,000 budget split as 2,500 to each of four regions lets each region decide locally. The price is that one region can refuse while another has money left, so define how shares move.

## Verify

In a test environment, set up a state with room for only one of two requests, then make them overlap: if the code reads and then saves conditionally, hold both after the read and release them; if it locks first, hold the first after its claim, start the second, then release the first; if it is one conditional write, fire many at once repeatedly. Only as many requests as there is room for should succeed, and the rule should hold. Repeat with a create, a removal and an edit, because each may take a different path. Sequential tests pass with or without the fix.
