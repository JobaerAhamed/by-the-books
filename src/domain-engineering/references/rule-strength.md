# Must this rule be blocked, or can it be repaired afterwards?

"Must never" in a requirement can mean three things: a violation is forbidden, a violation is embarrassing but routinely fixed, or this is how we work this year. Each needs a different design. Until evidence shows otherwise, treat it as forbidden and block it.

Before designing a repair, make sure there is something to repair. A dashboard total that trails the orders by a minute needs a stated age limit and an alert on its feed. For a record that is actually wrong, name the check that will find it and who will put it right.

## Ask for behaviour, not importance

"Is this important?" nearly always gets a yes. Ask instead:

1. When did this last happen, and what did staff do about it?
2. Who was harmed or exposed between the violation and the repair?
3. Does a law, contract, licence or the customer's consent forbid it, whatever happens afterwards?
4. How many could happen before anyone noticed, and what would each cost?

| Evidence | Treatment |
| --- | --- |
| It cannot be undone: goods or cash handed over, a legal notice served, data disclosed, someone unsafe | Block at commit |
| It is forbidden even though it can be reversed | Block at commit |
| Others rely on it immediately, such as a unique handle used for sign-in | Block at commit |
| Staff already repair it and the owner accepts that | Detect and repair is available |
| It is a preference or this year's threshold | Dated policy, still enforced as the policy says |
| Nobody can say | Block, and put the question to the rule's owner |

## Conditions for detect and repair

The violation must be one that can be undone, no law, contract or consent may forbid the act, and all four must hold:

- **Accepted.** The person who answers for the rule has said that temporary violations are tolerable. A developer noticing that a refund endpoint exists is not acceptance.
- **Bounded.** There is a ceiling on how many or how much. Overselling by 3 of 400 seats is a policy. Overselling without limit because a feed stalled is an incident.
- **Detected.** A named check finds violations within a stated time, and someone hears about it when that check itself stops.
- **Funded.** The repair has an owner, a budget and a recorded state, because a repair can fail too.

Consider charging a card without an active authorisation. The refund exists and works. The charge still breaks the agreement with the customer, may overdraw their account overnight and counts against the merchant. So this is a rule to block, even though the charge can be refunded.

Even for a tolerated rule, block when it is cheap. If one conditional write in one store holds the rule, prevention costs less than a detection job. Repair afterwards earns its place when prevention needs several owners to agree at once, or must work while one of them is unreachable.

A middle course often fits: block at a boundary the business is confident about and allow a named exception inside it. A supplier lets an account run to 105 percent of its credit limit, blocks at 106, and records who authorised anything beyond.

## Introducing a rule to existing data

Count the records that already break it. For each group decide whether to repair, exempt with a recorded reason, or block at the next change. Enforcing without counting makes old records impossible to edit, and the error surfaces on an unrelated field weeks later.

## Verify

For a blocked rule, in a test environment, run two actions concurrently that are each valid alone and invalid together. Expect exactly one refusal. For a repaired rule, create a violation in a test environment, confirm that detection reports it within the stated time, then make the repair fail and confirm that the failure is visible to someone.
