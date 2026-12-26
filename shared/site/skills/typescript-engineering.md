## What it does

This skill helps your agent keep TypeScript types in line with the real data. Types are erased before the program runs, so most of the work is checking outside data where it enters, usually with one parser.

It gives advice and does not check code itself. In existing code the aim is to keep local conventions unless they cause the problem, add no new escape such as `any`, and tighten a little at a time.

## When to reach for it

Use it for TypeScript work, or when code compiled and still failed.

| What you have | Reach for |
| --- | --- |
| An API response that does not match its declared type | This skill |
| A cast or `any` added to silence an error | This skill |
| A JavaScript folder to convert | This skill |
| Unclear rules about what an order may do in each status | [Domain engineering](skill:domain-engineering) |
| No obvious folder for a new React component | [React engineering](skill:react-engineering) |

Domain engineering settles a rule, and this skill expresses it in types.

## How it works

1. Your agent is asked to check the compiler version, and the effective settings with `tsc --showConfig`.
2. Next it finds the check that blocks a merge, since bundlers and test runners often strip types without reading them.
3. It opens the matching reference before writing, for example [boundary parsing](ref:boundary-parsing).
4. It finishes by running the type check the merge depends on, and says so.

A reference is loaded only for the problem in hand ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Drop unknown fields from data you read** - reject them where a misspelled field would be silently ignored, such as configuration. See [boundary parsing](ref:boundary-parsing).
- **Give each state its own shape with a shared tag** - if the type's errors become unreadable, use a simpler type and a run-time check. See [state models](ref:state-models).
- **Do not reach for unchecked `as` or `!`** - where an assertion is truly needed, keep it on the smallest expression with a reason. See [escapes](ref:escapes).
- **Annotate exported functions and infer the rest** - a house style in the repository wins over this. See [annotations](ref:annotations).

## Get the most from it

Include the bad value or error, where the data came from, your compiler settings and who depends on the type.

```text
The build passed but production got a user with no email. Why?
Model these three payment states so a refund cannot happen before capture.
Move this folder from JavaScript without changing behaviour.
```

To raise the chance that it is opened, use [the suggested project instruction](doc:install#tell-your-agent-to-use-them).

## Common questions

**Does React code belong here or in React engineering?**

Types are covered here, in React or anywhere else. Where a component goes, its state and rendering are React engineering, which also covers how props, refs and generic components are designed.

**Do types replace validation or access control?**

No. A caller can send any value, so checks at run time are still needed.

**Will it loosen settings to get a build passing?**

The skill tells your agent not to without the owner's word.

**What if my code already does it differently?**

Existing conventions stay unless they cause the problem.

## It's working if

- Incoming data passes through a parser instead of a cast.
- Outgoing objects are built field by field.
- Forbidden states fail to compile.
- The answer names the type check that was run.

## Where it fits

It comes after the rules are known and while the code is written.

```text
domain-engineering → api-engineering → typescript-engineering → quality-engineering
```

Domain work names the states and API work settles what callers receive. Quality work decides what still needs a run-time test.
