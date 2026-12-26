## What it does

This skill settles where React code goes: which file, what may import what, and where state and server data live. It also covers effects, keys and rendering.

It asks your agent to look at your layout before writing and to say why new code goes where it does.

## When to reach for it

Reach for it before changing any React page, component, hook or data fetch.

| What you have | Reach for |
| --- | --- |
| A new screen and no obvious folder for it | This skill |
| Two features each fetching the same order | This skill |
| A React input that loses focus as you type | This skill |
| Late search results in an app without React | [Frontend engineering](skill:frontend-engineering) |
| A cast hiding a wrong API response | [TypeScript engineering](skill:typescript-engineering) |
| A form people abandon halfway | [UX engineering](skill:ux-engineering) |

Frontend engineering handles lost focus and old data on any framework too.

## How it works

1. It asks for the React version, whether the compiler (which caches renders for you) and server components are on, and how the nearest feature is laid out.
2. New work follows the defaults. Existing code keeps its conventions unless they cause the problem.
3. The agent opens one or two matching references, such as [effects](ref:effects).
4. It ends by saying where the code went and why. Reviews put boundary breaks and data hazards first.

The entry is read first, and a reference when the task needs one ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Features do not import each other** - a direct dependency is fine when one side is stable, the direction never reverses and its owner agrees. See [feature boundaries](ref:feature-boundaries).
- **One module per backend record owns fetching, parsing and cache keys** - in an app with one feature, a folder inside that feature will do. See [data access](ref:data-access).
- **Leave two look-alike components separate** - when a third appears, share them if all three change for the same reason. See [shared code](ref:shared-code).
- **Put `'use client'` on the smallest interactive part** - one wider client region is simpler when the whole region shares fast-changing state. See [server components](ref:server-components).
- **Key a form by record id so each record starts clean** - if people return to unfinished edits, keep the drafts outside the form. See [identity](ref:identity).

## Get the most from it

Give your React version and settings, team count and the closest existing example.

```text
Add a stock badge to the checkout panel; the inventory team owns stock.
This search box calls the API on every keystroke despite the debounce.
Review this pull request for boundary breaks and data hazards.
```

The line on [the install page](doc:install#tell-your-agent-to-use-them) makes it likelier that the skill gets opened.

## Common questions

**Where is the line with TypeScript engineering?**

Component props and refs are covered here, including when a union or a generic helps. Parsing, compiler settings and types in general belong there.

**Will it reorganise my codebase?**

It does so only if you ask. For a tangle it proposes [small releases](ref:untangling) instead of a restructuring branch.

**Is all of this needed in a small app?**

No. A small app needs only the `app`, `features` and `ui` layers.

## It's working if

- New files arrive with one line saying why they are there.
- Adding a second reader moves the fetch into a shared module.
- Effect fixes never silence the lint.
- Reviews lead with boundaries and data hazards, not formatting.

## Where it fits

This skill turns interface decisions into React code.

```text
ux-engineering → frontend-engineering → react-engineering → quality-engineering
```

[UX engineering](skill:ux-engineering) and [frontend engineering](skill:frontend-engineering) settle behaviour first. [Quality engineering](skill:quality-engineering) then judges the proof.
