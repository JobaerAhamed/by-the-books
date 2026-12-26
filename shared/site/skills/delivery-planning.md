## What it does

This skill helps your agent order work so that bad news arrives while it is cheap. It runs no workflow and holds no project state. A one-caller change with a quick check gets a sentence, not a plan, unless reverting the code would not undo it.

## When to reach for it

Use it when the work is chosen but its order or size is not.

| What you have | Reach for |
| --- | --- |
| A large change and no obvious first step | This skill |
| A date the work will not fit | This skill |
| A migration stalled halfway | This skill |
| Doubt about whether to build an idea | [Product engineering](skill:product-engineering) |
| A finished build to roll out safely | [Production engineering](skill:production-engineering) |

Helping the people who do the tasks belongs to [engineering leadership](skill:engineering-leadership).

## How it works

1. The skill asks your agent to follow each edit to callers, stored data, jobs and outside readers ([change reach](ref:change-reach)).
2. It puts first the unknown that could overturn the plan, unless a cheaper test could end it sooner.
3. It cuts steps that leave the system working, each with a check that would fail if the step were not done.
4. It details only what has its inputs; later steps get an outcome and a checkpoint.
5. It ends with the assumptions that would reorder the steps and what was not inspected.

You pay for the entry and the references a plan touches ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Test the riskiest assumption first** - when every step is routine, plain dependency order is enough. See [first step](ref:first-step).
- **Put irreversible steps behind every check that could cancel them** - an exposed credential, where waiting does more harm, is contained at once. See [irreversible steps](ref:irreversible-steps).
- **When the date is fixed, keep the estimate and offer scope cuts that spare safety, security, legal and data protections** - the number changes only when new evidence shows it was wrong. See [work that will not fit](ref:wont-fit).
- **Run old and new side by side while users move** - if everything using the old form sits in one build, with nothing stored, queued or still running, make one edit. See [staged migration](ref:staged-migration).

## Get the most from it

Give your agent the date and what happens if it slips, who reads what you are changing, what has been tried and how long similar work took.

```text
We need to move billing to the new database. What order should we do it in?
This has to ship in four weeks and looks like seven. What can we cut?
Review this migration plan before we start.
```

To get skills opened more reliably, use [the instruction line](doc:install#tell-your-agent-to-use-them).

## Common questions

**How is it different from product engineering?**

Product engineering decides what is worth building. This skill orders and sizes work already chosen.

**Will it start the work for me?**

Not unless you ask. Changing live data, spending or contacting people needs a clear yes from someone who may give it.

**What if a default does not fit?**

Say what makes your case different. Your project's plan format, checks and fixed dates are kept.

## It's working if

- Each step says how you will know it is done.
- Estimates rest on past work or come as ranges.
- Irreversible steps name an approval and, where possible, a tried recovery.
- A small change gets a short answer.

## Where it fits

It sits between deciding and building.

```text
product-engineering → systems-engineering → delivery-planning → software-engineering → quality-engineering
```

Product and systems work come first; software and quality work build and prove each step.
