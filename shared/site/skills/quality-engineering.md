## What it does

A good test fails when the product is wrong and only then.

This skill asks your agent to choose what to test and to say plainly what a green run shows. It also asks to see a test fail before you rely on it.

## When to reach for it

Use it to decide what to prove, or whether your proof is enough.

| What you have | Reach for |
| --- | --- |
| A test that fails now and then | This skill |
| Tests that go red on every refactor | This skill |
| Bugs shipping while the suite is green | This skill |
| A bug whose cause nobody has found yet | [Software engineering](skill:software-engineering) |
| A release that needs a slice, a halt rule and a way back | [Production engineering](skill:production-engineering) |

Coverage alone does not prove that results were checked.

## How it works

The skill asks your agent to:

1. Read the change, its requirement and the nearest tests, keeping your test conventions unless they cause the problem.
2. Rank failures by likelihood and damage, then pick inputs and a level for each.
3. Before running anything that writes or sends, check what it would hit. If that may not be disposable, run only in-memory tests and say so.
4. Stop when each ranked risk has a check that can fail, and report what ran, what did not and what stays untested.

A narrow question takes one reference, and a larger job those for its riskiest behaviours ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Assert results before outgoing calls** - a scheduler or retry wrapper produces nothing but calls, so those are what to test. See [what to assert](ref:what-to-assert).
- **Keep most tests narrow and in memory** - code that mostly moves data between a store and a screen wants mostly integration tests (tests that run parts together). See [test level](ref:test-level).
- **Do not hide a flaky test behind a retry** - a bounded, reported retry is fine when the test exists to reach an outside system and that system is unavailable. See [flaky](ref:flaky).
- **Never take an expected value from the code's own output** - pinning untested old behaviour before a change records current output on purpose. See [expected values](ref:expected-values).

## Get the most from it

Say what the code should do, which databases and accounts are safe to use, and which failure matters most.

```text
This checkout test fails about once in twenty runs. Find out why.
What should we test in this refund change before it merges?
Our tests mock everything and still miss bugs. What would you change first?
```

An installed skill may never be opened, so put [the one-line instruction](doc:install#tell-your-agent-to-use-them) where your agent reads project rules.

## Common questions

**How does it differ from software engineering?**

[Software engineering](skill:software-engineering) finds why code misbehaves and how to change it. This skill is about the proof that goes with it.

**What does it leave out?**

It leaves out test runner and pipeline setup. It also leaves out finding an unknown cause, which comes before the fix.

**What if its default does not fit my project?**

A house style wins, such as one that mocks collaborators. The missing check then goes in a suite that permits it.

## It's working if

- Your agent states the risk each new test guards.
- Expected values trace back to a requirement, not to whatever the code returned.
- A flaky test gets an experiment before a fix.
- The closing report lists what was not run.

## Where it fits

Use it while the code is written and again before the release.

```text
domain-engineering → software-engineering → quality-engineering → security-engineering → production-engineering
```

[Domain engineering](skill:domain-engineering) states the business rules your expected values should trace to, and software engineering shapes the change. Security engineering checks misuse and production engineering releases it.
