# Two parts are coupled: what kind, how costly, and what would weaken it?

Two parts are coupled if changing one can force a change in the other. Parts that share nothing cannot work together, so the aim is to keep the coupling that buys something and make the rest cheaper. "Tightly coupled" does not say what to change. Name the thing both sides must agree on (their **connascence**), then ask how late a mistake would show, how far apart the two sides are and how many places take part.

## How late would a one-sided change be noticed?

Imagine changing one side only, and find the first thing that would tell you. The later the warning, the more the agreement costs.

| First warning | What the sides share, for example | Make it cheaper by |
| --- | --- | --- |
| The build or a schema check | An operation or field name, or an identifier that is an integer on both sides | Declaring the type or schema. A shared name needs nothing: two parts cannot share less |
| A person who knows the convention | Status `3` means cancelled, or position 4 of a row is the currency | Named values published by the owner, and named fields instead of positions |
| Results that do not match | The same signature, checksum or rounding computed on both sides | One owner of the calculation, or one versioned library |
| A failure that depends on when things ran | A record must exist before it can be tagged, or a job assumes an import finished by 02:00 | One operation that does both, a receiver that accepts either order, or an explicit completion signal |
| Data that contradicts itself later | A total and the lines it sums are held in two places, or both sides must mean the very same record or instance | One owner and one transaction for values that change together, and one owner that hands out the identifier |

The last two rows cost most. Reading one side does not reveal them, and the tests of each side pass alone.

## Between services

A call to another service because that service does the job is the coupling you cannot avoid. Keep it, and ask for no more than the job needs. The others can be reduced:

- **One service edits another's tables or private state** (content coupling). Remove this first, because the owner can no longer trust its own data.
- **Several services read and write the same stored data** (common coupling). Name one owner and send changes through it.
- **A request carries fields the receiver only forwards.** Deliver them straight to whoever uses them, or make the receiver their owner.

Keep two lists for each service: what it needs in order to start, such as its database, broker and libraries (static coupling), and whom it must reach while serving (dynamic coupling). A synchronous call ties the two sides' speed and availability together for its duration. A queue loosens that and adds delay. Plan change around what can ship alone with everything on its first list.

## Choosing what to do

There are three ways to reduce the cost.

1. **Make the agreement easier to see,** which moves it up the table.
2. **Bring the two sides closer.** An agreement from the lower rows is ordinary inside one function or module, and breaks in production when it crosses repositories or teams. The later the warning comes, the closer the sides should be. Moving a boundary does this. Splitting a module into two services does the opposite and makes no agreement cheaper, so remove the costly ones before a split.
3. **Reduce the number of places.** Two places that share a meaning are a nuisance. Forty are a migration.

Look in the history before spending on any of them. An agreement that has not changed in years can stay as it is.

Verify by changing the agreed thing on one side only, on a branch. A good result is a failure at build or contract-test time, in a place that names the other side. If nothing fails, the coupling is still hidden.
