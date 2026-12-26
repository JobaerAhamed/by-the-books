## What it does

This skill helps your agent decide how a system is divided: one deployable (something released on its own) or several, who owns which data and how the parts talk.

A new boundary lets a part change on its own, but it also adds ways to fail. The skill asks for evidence that each one is worth having.

## When to reach for it

Use it for choices between parts that are expensive to undo.

| What you have | Reach for |
| --- | --- |
| A proposal to split the monolith into services | This skill |
| Two services that always have to ship together | This skill |
| An order paid but never fulfilled across two services | This skill |
| A tangled module inside one service | [Software engineering](skill:software-engineering) |
| A response format that outside callers depend on | [API engineering](skill:api-engineering) |

Software engineering covers the inside of one module.

## How it works

1. The skill has your agent inspect deployable units, who writes each store, calls between units, incidents and joint releases.
2. Mandates and platform choices already made count as constraints.
3. It compares designs, the present one with its cheapest repair included.
4. It recommends one, with evidence, cost, what would reverse it and a check that could prove it wrong.

Your agent is asked to open only the one or two references that match ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Keep one deployable with modules the build enforces** - separate a part when evidence shows it needs its own load, failure isolation, release pace or access scope, or when a mandate, contract or existing platform fixes the shape. See [one or many](ref:one-or-many).
- **Change a contract in stages: accept both, move callers, drop the old** - when one team owns both sides, both deploy in minutes and a brief failure is tolerable, one coordinated change may be cheaper. See [releasing together](ref:release-together).
- **When every step of a cross-service action must complete, a coordinator drives it and the steps settle over time** - simple, high-volume flows can use events without one, and data in one database needs only a transaction. See [workflow guarantees](ref:workflow-guarantees).
- **Turn a structural rule that matters into a failing build check** - a judgement, such as whether a boundary still fits the business, gets a scheduled human review. See [boundary checks](ref:boundary-checks).

## Get the most from it

Say what you run, who writes each store and what releases together.

```text
Should billing become its own service? Here is how we deploy today.
Orders and inventory must always release together. Find out why.
Review this design record for moving to events between these three services.
```

Add [the instruction line from the install page](doc:install#tell-your-agent-to-use-them) to your project.

## Common questions

**Where does domain engineering stop and this start?**

[Domain engineering](skill:domain-engineering) covers what a business rule is and who owns it. This skill covers where the parts that hold those rules run and how they communicate.

**Will it argue for microservices?**

Only for a named need with evidence. A split you can show you need should not be argued away.

**What if our platform choice is already made?**

The agent is asked to design within it, and to say so if the choice looks harmful.

## It's working if

- Each proposed service comes with a need and a way to measure improvement.
- The current design appears among the options.
- At least one failure, such as a message arriving twice, is walked through.
- The answer ends on a trade-off the owner can accept or reject.

## Where it fits

It follows the business rules and comes before interface design.

```text
product-engineering → domain-engineering → systems-engineering → api-engineering → delivery-planning
```

[API engineering](skill:api-engineering) then shapes what crosses the boundaries, and [delivery planning](skill:delivery-planning) orders the work.
