## What it does

When something breaks, get users working before finding out why.

The skill points your agent first at what people cannot do, what changed last and whether that change can be undone. It also covers releases, jobs and alerts, and looks for a safe way to try out a failure before it happens.

## When to reach for it

Use it for what is about to go live, or failing there.

| What you have | Reach for |
| --- | --- |
| Errors that began just after a release | This skill |
| A queue that keeps growing | This skill |
| A nightly job that deletes files in bulk | This skill |
| On-call paged for things nobody acts on | This skill |
| One slow PostgreSQL or MySQL query | [SQL engineering](skill:sql-engineering) |
| Deciding what a caller sees on a timeout or repeat | [API engineering](skill:api-engineering) |

You do not need proof of the cause before you undo a change that is safe to undo.

## How it works

The skill sets out this order.

1. Find what users cannot do, what changed last and whether it can be reversed.
2. Open the one or two references that fit, whether something is failing, about to change or under review.
3. Before a command that changes production, state its effect, reach and undo, and get a yes unless you already granted it.
4. Name the failure scenario, the smallest change that prevents it and a safe way to make the failure happen.

A narrow question needs one reference, a release a few ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Undo the change that lines up with the start** - do not go back if the old version cannot run on current data and settings, would repeat work already done or reopens a security hole. See [rollback safety](ref:rollback-safety).
- **Retry repeat-safe work in one layer only** - two layers can be justified for different faults, such as a quick connection retry inside and slow redelivery outside, if the worst-case total is bounded and stated. See [retries](ref:retries).
- **A filling disk or expiring certificate gets a ticket** - it becomes a page when the time left is shorter than the time to fix. See [alert routing](ref:alert-routing).
- **Halt a bulk job when a lookup fails or the target set looks wrong** - only throwaway files in the job's own temporary folder can rely on a path check. See [destructive jobs](ref:destructive-jobs).

## Get the most from it

Give the symptom, when it started, what changed then, and logs without secrets or personal data. Say who can approve changes.

```text
Checkout errors jumped ten minutes after the last deploy. What first?
Review this cleanup job before we schedule it.
We want to turn this flag on for everyone on Friday. Plan the rollout.
```

To make opening it more likely, add [the line from the install page](doc:install#tell-your-agent-to-use-them) to your project instructions.

## Common questions

**How does it differ from systems engineering?**

[Systems engineering](skill:systems-engineering) shapes the parts. This skill releases, watches and recovers them.

**Does asking about an outage let it change things?**

No. The skill tells your agent that a plea to fix an outage, or a request for review, is not permission to change production.

**What if I cannot roll back?**

It looks for the narrowest tested way to contain harm, such as switching a feature off, and names the signal that should move.

## It's working if

- Your agent checks what changed before theorising about causes.
- A proposed command arrives with its effect and its undo.
- Release plans state when to halt before they start.
- It says when a failure check was not run.

## Where it fits

Use it at the end of a change, and first of all in an outage.

```text
systems-engineering → software-engineering → quality-engineering → security-engineering → production-engineering
```

[Quality engineering](skill:quality-engineering) and [security engineering](skill:security-engineering) check what is about to ship.
