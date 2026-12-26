# Several services need the same code, types or rule

Decide from what the code knows, what happens when two callers run different versions, and how often it changes. "We should not repeat ourselves" does not settle it: across services, sharing exchanges repeated edits for coordinated releases.

| Situation | Choice |
| --- | --- |
| Domain types, such as Customer or Order | Each service keeps its own and translates at the contract |
| A few lines, or similar text with different reasons to change | Copy it |
| Stable, well-defined logic with one correct answer, one platform | A small versioned library |
| Callers may not lag behind a change, or the rule needs data that one owner holds | One service owns the decision and others ask it |
| Data, not logic: tax rates, country lists | A versioned dataset, or a feed from its owner |
| Logging, tracing, connection security | What the platform offers, else a thin library with no domain types |

## Why a shared domain model hurts

Services rarely need the same customer. Billing needs a tax identity, delivery needs an address, and support needs contact history. A shared class collects the union. Adding a required field for billing then breaks delivery, or each field becomes optional and nobody knows which are guaranteed. Because the type is also the wire format, both sides have to upgrade together.

Generating client types from a published contract is different. The consumer depends on the contract, not on the provider's internals, and can upgrade when it wants.

## When a copy is the wrong answer

Copying is a default for small or diverging code, not for a rule that must agree. If eight services each calculate a check digit, interest or rounding for invoices, a divergence is a defect that reaches customers. The rule is stable and has one correct answer, so a library with a shared set of test examples is better. If it changes by decision and all callers have to switch at the same moment, put it in one service, or distribute it ahead of an effective date. A library or dataset does this without a runtime dependency only if every caller has the new version before that date, or refuses the work, and chooses the rule by a date recorded on the transaction.

Frequent change alone does not select an answer:

- It changes often **and callers may lag**: copies, or a library upgraded at leisure.
- It changes often **and callers may not lag**: one service, or data with an effective date.
- It changes often **because each caller wants something different**: it is not one thing. Separate it.

## Library or service

A library is adopted by one consumer at a time and adds no network call. An incompatible signature usually shows at build or test time, but a change in behavior can pass the build, so test the upgrade. Several versions will be in production, so an urgent security fix takes as long as the slowest consumer. A service changes for all callers without any of them upgrading, which is the reason to choose it and also its danger: a bad release breaks all callers, and each call adds latency and an outage to share. It also serves several languages.

For a library: keep it to one purpose, so a change retests only its true users. Use semantic versions and pin them, since following the latest version releases everyone by accident. State how long old versions are supported. Avoid dragging in frameworks that force the consumer's own upgrades.

A client library supplied by a service owner should handle transport, not business decisions. Logic in the client is logic at whatever version each caller happens to have.

## Deliberate exceptions

- A visual design system, where consistency is the purpose.
- A small set of shared concepts between two teams that release together and agree each change.
- One team, one repository and one release: shared code there is ordinary code. Do not duplicate within a deployable for the sake of a future split.

Verify from history: how many releases of the shared part in the last six months forced consumers to act, and how long the slowest took to upgrade. For copied rules, run the same examples against each copy. If an answer differs, find out whether that was intended.
