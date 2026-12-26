## What it does

This skill is about business rules: what must never happen and who owns each fact.

It helps your agent give each rule one home that no write can get around. A field with no rule stays a plain field.

## When to reach for it

Use it when a rule, state or word is unclear or keeps breaking.

| What you have | Reach for |
| --- | --- |
| A seat sold twice: may that ever happen, and who decides? | This skill |
| Last year's invoices changed after a price update | This skill |
| "Account" means two things to two teams | This skill |
| A settled rule the store must hold under concurrent writes | [Data engineering](skill:data-engineering) |
| A caller gets duplicate charges after retrying | [API engineering](skill:api-engineering) |

How the data is stored is a question for data engineering.

## How it works

1. The skill has your agent find the rule in the business's words, every path that writes the protected state and the records already breaking it.
2. It opens the matching references, keeping your project's layering and naming.
3. It leads with a scenario that breaks the current design, then the rule, its owner, where it is enforced and what would change the advice.

Quick, low-stakes questions can skip the references ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Block a "must never" rule** - detect and repair later only if the act can be undone, no law, contract or consent forbids it, and the violations are accepted, bounded, detected and paid for. See [rule strength](ref:rule-strength).
- **Do not trust a transaction at common isolation levels to hold a rule across rows** - serializable isolation can, where the store documents that it prevents this race, every writer runs under it and aborted transactions are retried. See [set rules](ref:set-rule).
- **Copy what was agreed, such as the price on an order** - values meant to follow the present, such as a contact email, stay as references. See [frozen values](ref:frozen-values).
- **Correct history with a linked new entry** - edit in place if nobody has seen or acted on it, it is not posted and no record-keeping duty covers it, and follow a legal duty to erase where one applies. See [undo and correction](ref:undo-and-correction).

## Get the most from it

Bring a failing case, every place that writes the data and who can settle open points.

```text
Two bookings overlap even though we check availability first. Where should the rule live?
Orders can be both cancelled and shipped. How should we model the states?
We want to merge the two Customer classes. Should we?
```

Add [the line that asks your agent to open skills](doc:install#tell-your-agent-to-use-them) to your project instructions.

## Common questions

**How does it differ from data engineering?**

This one says which rule must never break and who owns it; data engineering says how the store enforces it under concurrent writes.

**Will it change production data to fix bad rows?**

Your agent needs a clear yes from someone who may give it. Rows already breaking a rule are counted, and history is not invented to make them fit.

**What if a screen is only create, edit and list?**

If any edit is also legal at any time, plain record editing with validation is a sound choice ([model depth](ref:model-depth)).

## It's working if

- The answer states the rule in one sentence and names where it is enforced.
- Imports, jobs and admin tools are checked, not only the main screen.
- Existing violations are counted before a new rule is switched on.
- Tests start two conflicting actions from the same state.

## Where it fits

Settle the business rules before you decide the shape of the system.

```text
product-engineering → domain-engineering → systems-engineering → data-engineering
```

[Product engineering](skill:product-engineering) comes first. These rules tell [systems engineering](skill:systems-engineering) which state must change together.
