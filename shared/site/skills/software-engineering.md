## What it does

Code costs what the next person must understand to change it safely. This skill covers everyday work: changing unfamiliar code, finding why a bug happens and deciding how something should fail.

It favours the smallest change that is clear and covered by a check.

## When to reach for it

Reach for it when code has to change.

| What you have | Reach for |
| --- | --- |
| A feature that needs edits in five places | This skill |
| A long untested function you must change | This skill |
| A bug that appears only some of the time | This skill |
| Two services that keep shipping together | [Systems engineering](skill:systems-engineering) |
| A passing suite while bugs still ship | [Quality engineering](skill:quality-engineering) |

This skill covers how one module is built. Systems engineering covers the shape between parts.

## How it works

The skill asks your agent to do this.

1. Read the lines to change, their callers and checks, and any uncommitted edits.
2. Put written or enforced project rules above the skill's advice.
3. Open the one or two references that match: changing code, shaping it, finding a fault, or surviving failure and load.
4. Report the choice, the evidence and what would reverse it, what ran and what did not, then stop.

The entry comes first, then only what the change touches ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Reshape first when a feature does not fit** - bolt it on for a live failure, disposable code or an owner who wants the smallest diff, and say what was put off. See [misfit change](ref:misfit-change).
- **Record what untested code does today, bugs included, before changing it** - an existing check that shows the effect is enough. See [pinning behaviour](ref:pin-behavior).
- **Code that only looks alike stays apart** - copies that one decision would change together are merged. See [duplicate code](ref:duplicate-code).
- **Odd code with no known reason is kept** - once its reason is found and has gone, such as a retired client, it is removed as a separate step. See [odd code](ref:odd-code).
- **Reproduce a bug before editing the suspect** - skip this when the trace already shows why, and in a live failure restore service first. See [reproduce bug](ref:reproduce-bug).

## Get the most from it

Say what change is coming, not only that the code is messy. For a bug, paste the error and trace.

```text
Adding a fourth pricing tier means five edits in this function. Help me do it safely.
This import fails about one run in twenty. Find out why before changing anything.
A reviewer says these two exporters should be merged. Should they?
```

To make your agent more likely to open the skill, put [the instruction line](doc:install#tell-your-agent-to-use-them) in your project instructions.

## Common questions

**How is it different from systems engineering?**

This skill works inside a module. [Systems engineering](skill:systems-engineering) decides how parts are split and how they talk.

**What is outside it?**

It does not decide service splits or public API contracts, and it is not for running a live incident.

**And if a default is wrong for this code?**

Say why. Written or enforced project rules win over its advice.

## It's working if

- Callers and existing checks are read before an edit is proposed.
- Structure changes and behaviour changes arrive as separate steps.
- A bug fix explains why it failed and why it no longer does.
- The report says what was not run.

## Where it fits

Use it to write the code once the shape is chosen.

```text
systems-engineering → software-engineering → quality-engineering → production-engineering
```

[Systems engineering](skill:systems-engineering) sets the boundaries the code respects. Afterwards [quality engineering](skill:quality-engineering) judges whether the proof is enough and [production engineering](skill:production-engineering) covers release.
