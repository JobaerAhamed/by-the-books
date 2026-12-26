# Asked to make something secure with no named threat

The usual failure is effort spent on visible hardening while the real hole stays open. The expensive holes are mostly design decisions, so look before the code exists: fixing them one bug at a time never ends. Work from what an attacker wants, not from a list of controls.

1. **Draw the flows of this change only.** Mark each point where data or control passes between parties of different trust: user to server, service to service, your system to a vendor, stored content back to a later reader, a queued job acting after the user has left. Every added layer, such as a cache, a vendor or a queue, adds crossings.
2. **At each crossing ask what is gained** by impersonating, altering, denying an action afterwards, reading, exhausting or escalating (STRIDE: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege). Then assume one part is already compromised and ask what it can reach next.
3. **Attack the product's own rules.** Scanners cannot see these. In a test environment, or from the code, try each rule out of order, twice, at the same moment, with a negative or huge quantity, from two accounts owned by one person, and after cancellation. Typical finds: refund after the reward was spent, stacked discounts, a trial restarted through a new address, a referral to oneself, a race that redeems one code twice.
4. **Note what already mitigates it, and check that it is wired to this path.** A control that exists elsewhere is a gap here.
5. **Rank by damage and ease,** using a scale the team already has, or the signals below. Fix the top item, or only report it when the task is a review. Hand over the rest ranked, each proposed as fix or accept. Accepting a risk is the owner's decision.

| Signal | Raises the rank |
| --- | --- |
| Reach | works against every tenant, not one account |
| Cost to attack | needs only a free login, or none |
| Repeatability | works each time and can be scripted |
| Reversibility | money leaves, data is disclosed, history is destroyed |
| Visibility | nothing recorded would show it happened |
| Findability | visible from outside or in public code |

**Design-time warning signs,** cheaper to raise before code exists: the client decides a price, role or identity; one credential or role serves every component; a feature fetches, executes or renders what a user provides; data of many tenants is separated only by each query remembering to filter; an irreversible action has no record or confirmation; a new store of personal data has no owner or end date. Raise these while the design is being discussed, with the people writing it, instead of as findings after release.

**When the existing analysis still holds.** Compare refused requests before and after. If those are unchanged and nothing new is reachable, one line saying so is enough. "No new endpoint" does not show it, since a refactor can move a check.

**When to go smaller or larger.** If the user named the flaw, fix that and skip the exercise. If the ranking shows the design itself is wrong, such as a client that computes the price, say so before patching around it. Controls cost latency and user effort, so state that cost beside the risk removed.

Rate a control only after seeing it refuse something in a test, or mark it unconfirmed: a misconfigured one stops people looking.

**Before a prototype meets real users or data,** turn off debug modes and sample accounts, replace shared keys, put access checks on every route and add limits. A throwaway with fake data needs none of this. The dangerous moment is when someone imports the real customer list for a demo.

**Verify** in a test environment by sending the request the attacker would send for the top item, before and after the fix. It should succeed before and be refused after. For a business rule, assert the final balance or count under two simultaneous attempts, not only the response code.
