# Two or more structures must be compared, or a design record reviewed

Turn each vague quality word into the few properties it implies, give each a threshold and a way to measure it, and rank them. Keep the list short and name the qualities you are deliberately not optimizing, because an unranked list cannot settle a trade-off. An exploratory prototype built only to learn can skip targets if that is stated.

Attach each quality to the part that needs it. A checkout that must survive a node loss puts no such demand on the monthly report, and a target applied to the whole system forces the costliest structure everywhere. When the qualities do not differ between parts, that itself argues for fewer deployables. Let the top two or three decide. Check the rest for a breach, without optimizing for them.

Business phrases usually hide several qualities. "Faster time to market" depends on how quickly a change can be made, tested and released, so buying only faster deployment may change nothing.

## Set up a fair comparison

1. **State the options at the same level.** A structure is compared with a structure and a broker with a broker. "Event streaming product versus monolith" compares neither, because a monolith can use the product.
2. **Include the present design with its cheapest repair.** It is the option most often missing.
3. **Find what is tied together.** For each option list which parts must be up together, change together or agree on data.
4. **Run scenarios from this domain,** at least two of them failures:
   - a dependency is down in the middle of a request
   - one step commits and the next fails
   - a message arrives twice, late or after its successor
   - one part takes ten times its usual load
   - two teams change the same concept in the same week
   - a release must be withdrawn after it has written data
5. **Write the consequence, not a score:** who waits, who sees partial state, who must deploy together, who repairs it.

## A worked comparison

An order needs stock and a courier. Option A calls both during checkout. Option B records the order as pending and lets both react.

| Scenario | A: call during checkout | B: record, then react |
| --- | --- | --- |
| Courier service down for 20 minutes | Checkout fails for 20 minutes | Orders queue and couriers are assigned late |
| Last item sold twice | The second buyer is refused at once, if the stock call checks and reserves in one step | The second buyer is told minutes later and refunded |
| Traffic at ten times normal | Both dependencies must scale with checkout | The queue absorbs it and delay grows |
| Support asks where an order is | Usually it succeeded or was refused, but a timeout or crash between the calls can leave stock held or a courier booked without an order, so attempts must be recorded too | Someone needs a recorded state to look at |

The table does not choose. It produces the question: "May an order show as pending for a few minutes, with an occasional apology and refund, so that checkout survives a courier outage?" That is one the business can answer. Put it that way, with your recommendation, instead of handing over the table.

## Arguing the case

Put the operating consequences in money or time. With assumed figures: a returns desk re-keys 40 refunds a week that never reach accounting, at 15 minutes each. That is 10 hours a week, 480 a year over 48 working weeks and 1,440 over three years, or 64,800 at 45 an hour. A 20,000 repair of the hand-off pays for itself within a year.

Present what your preferred option costs with the same effort as what it gives.

## How much analysis

A choice that can be undone in a day needs one line of reasoning. A choice that fixes where data lives, what outside callers depend on or how teams are divided deserves scenarios. Where opinions differ on a measurable point, such as change frequency, throughput or added latency, look in the history or run a small trial before debating further. Decide while the information still helps: waiting has a cost once other work is built on a guess. A good-enough choice is sound when the record says what limit will outgrow it and what would replace it.

Record a decision that is costly to reverse as an architecture decision record (ADR): status, context, decision and consequences, the rejected options included. Do not rewrite an accepted one; add a new one that supersedes it. A diagram of the system and its neighbors belongs beside it.

If a record lists only benefits, find what the choice costs.

Verify that each option went through the same scenarios, that you can name the scenario in which the rejected option loses, and that changing the order of the top two qualities would, or knowingly would not, change the answer.
