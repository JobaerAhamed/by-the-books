## What it does

This skill has your agent weigh whether something is worth building before helping to build it. A release does not show that anyone behaves differently. The agent looks for who owns the outcome and what they decided, then sizes its answer to the request.

It does not order tasks already agreed.

## When to reach for it

Use it for what to build, what to leave out, or whether something worked.

| What you have | Reach for |
| --- | --- |
| "We need an export button", with no problem stated | This skill |
| A first release with far too much in it | This skill |
| A feature shipped last month and nobody uses it | This skill |
| An agreed feature whose screen confuses people | [UX engineering](skill:ux-engineering) |
| Agreed tasks that need an order and an estimate | [Delivery planning](skill:delivery-planning) |

Delivery planning orders work that has already been chosen.

## How it works

1. The skill asks your agent to read the request, any brief and the data it may see, pulling no personal records from live systems.
2. The agent finds the owner. If their request is cheap to build, keep and undo, it builds it and notes the inferred problem in one line, unless they asked only for an opinion.
3. Otherwise it opens the matching reference and labels claims observed, stated or assumed.
4. It recommends first, then states the problem, success signal and what is left out.

Reference files stay unread until the case calls for one ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Recover the problem behind a costly request** - if the owner has already weighed it and gives the reasons, take the decision as made. See [a request that names a solution](ref:request-names-a-solution).
- **Keep one path, end to end, for one group** - one path is not enough when people will judge the release as a replacement for a complete tool. See [first release](ref:first-release).
- **A rival's feature is a clue, not a requirement** - if buyers cannot choose you without it, build the plainest version that passes. See [today's alternative](ref:todays-alternative).
- **Do not use revenue or retention as the success signal** - they are the right signal when the change acts directly on payment, or when a comparison group isolates its effect. See [success signal](ref:success-signal).

## Get the most from it

Say who asked, who decides, when the problem last happened, what people do today and which numbers are guesses.

```text
Sales wants a PDF export. Is it worth building, and what would be smaller?
Cut this first release brief down to something we can ship in a month.
We shipped saved searches six weeks ago. Did it work?
```

An installed skill may stay closed; [the instruction line](doc:install#tell-your-agent-to-use-them) makes opening likelier.

## Common questions

**How is it different from UX engineering?**

This skill weighs whether there is something to build and for whom. UX engineering takes over when the question is what a screen should show and how a person gets through it.

**Can it say no to a feature?**

It can advise against one; the owner decides. Layout and architecture are left to other skills.

**What if a law or contract requires the work?**

It drops the demand test. The job becomes finding the actual clause and meeting it.

## It's working if

- The answer names who should do what differently, not only what will ship.
- Claims are marked as observed, stated or assumed.
- A smaller fix and doing nothing are compared with a costly request.
- Cuts say who will notice and what they will do instead.

## Where it fits

It usually comes early.

```text
product-engineering → domain-engineering → systems-engineering → delivery-planning
```

Once the outcome and first slice are settled, [domain engineering](skill:domain-engineering) works out the business rules, [systems engineering](skill:systems-engineering) decides the shape, and delivery planning puts the work in order.
