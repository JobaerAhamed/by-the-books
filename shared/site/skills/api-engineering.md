## What it does

Other people's code depends on what your API actually does, including things you never promised.

This skill helps your agent design and change endpoints and events with those callers in mind, such as the client that submits twice or the sync that reads only the first page.

## When to reach for it

Use it when another program depends on what you send, or will.

| What you have | Reach for |
| --- | --- |
| Duplicate orders after clients retried a timeout | This skill |
| An old version you want to switch off | This skill |
| Webhooks arriving twice or out of order | This skill |
| A slow access path behind an unchanged contract | [Data engineering](skill:data-engineering) |
| A slow PostgreSQL or MySQL statement behind that contract | [SQL engineering](skill:sql-engineering) |
| A rule about when an order may be cancelled | [Domain engineering](skill:domain-engineering) |

A slow query whose contract does not change is storage work.

## How it works

1. The skill has your agent look at the calling side first: client code, contract tests, published docs and permitted usage logs.
2. It keeps your protocol, error and list forms and version scheme unless they cause the defect.
3. Enforcing a limit, switching off or deleting anything live and contacting callers need the service owner's authorisation; without it, the agent prepares the change and escalates.
4. A review leads with the failing caller sequence, then the smallest safe fix and a test a caller could observe.

References are opened only as they match ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Claim a request key, committed with the effect, before advising a retry** - if something already makes the write repeat-safe, such as a request ID that passes every check, add nothing. See [lost reply](ref:lost-reply).
- **A new page limit, default sort or enum value can be a break** - an enum documented as open from the start may grow, and checking less is fine if you can read every caller's code. See [changed response](ref:changed-response).
- **Page a new list from the start** - a set with a small, documented, hard maximum may be returned whole, and an existing list convention is followed. See [lists](ref:lists).
- **Measure use per caller before setting a removal date** - a security or legal emergency can justify stopping the harm now, with the owner's authorisation. See [retirement](ref:retirement).

## Get the most from it

Show the handler and the calling client. Say who controls caller upgrades.

```text
Our mobile app sometimes creates two payments on a bad connection. Here are the client and handler.
We want to cap GET /shipments at 100 results. Will this break anyone?
Design the webhook we send when an invoice is paid, including failed delivery.
```

[The instruction line](doc:install#tell-your-agent-to-use-them) in your project instructions asks your agent to open the skill that fits.

## Common questions

**How is it different from domain engineering?**

Domain engineering decides which state changes are legal. This skill decides how those changes and refusals appear to a caller.

**What is left to others?**

It does not tune a query or deployment behind an unchanged contract. Tables, access and business rules stay with their owners.

**What if my API already does things differently?**

The agent follows yours, as above, and may say what that form gives up. Changing it is separate work.

## It's working if

- A retry suggestion comes with the mechanism that makes it safe.
- A review names the caller, the request, and the old and new result.
- A removal plan lists who still calls the old form.
- Unknowns about callers are said plainly.

## Where it fits

It covers promises between programs.

```text
domain-engineering → systems-engineering → api-engineering → software-engineering → quality-engineering
```

[Domain](skill:domain-engineering) and [systems engineering](skill:systems-engineering) come first. Building and testing follow.
