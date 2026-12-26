## What it does

This skill helps your agent with browser bugs: old data on screen, inputs losing focus, slow pages. The usual causes are a second copy of a value, a late answer or an untried slow device.

It is not a component library.

## When to reach for it

Use it for trouble with state, rendering or speed in the browser.

| What you have | Reach for |
| --- | --- |
| A search box showing results for an earlier query | This skill |
| A field that loses focus as you type | This skill |
| Filters that reset when the user presses back | This skill |
| Typing that lags on a mid-range phone | This skill |
| People abandoning a confusing form | [UX engineering](skill:ux-engineering) |
| Which folder a new React hook belongs in | [React engineering](skill:react-engineering) |

UX engineering decides what a screen should do. In React, lost focus is in two skills; open both.

## How it works

1. It asks your agent to look first at the code path or trace behind the symptom.
2. The agent keeps your framework, data layer and conventions unless they cause the defect.
3. It opens the reference for your case: data and state, failure, speed, components or codebase.
4. It gives the cause and its evidence, the smallest fix and its cost. An unobserved cause is labelled a hypothesis.

Only what the question or diff touches gets read ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Put shareable filters, sort and page in the URL** - a filter set that is long or private can be saved on the server under an id instead. See [state owner](ref:state-owner).
- **Guard late results, because cancelling alone is not enough** - a cache that stores and shows each response under its own input already does this. See [late response](ref:late-response).
- **Keep one write in flight per resource, with the latest value waiting** - actions that each count are all queued, and competing tabs or devices need a server version check. See [save order](ref:save-order).
- **Keep showing data when a refresh fails** - remove it if access is revoked or the record is gone. See [view states](ref:view-states).
- **Keep the client in one codebase** - a split is justified when teams block each other's releases and one codebase cannot fix that, or when old and new must run side by side. See [client split](ref:client-split).

## Get the most from it

Say what you see and how to reproduce it, on which device and network, with the component and its data fetching.

```text
Switching tabs quickly sometimes shows the previous customer's orders. Here is the component.
This form loses what I typed when the list behind it refreshes. Why?
Our product page takes six seconds on a phone. Where should I look first?
```

Project instructions can [ask for installed skills to be opened](doc:install#tell-your-agent-to-use-them).

## Common questions

**How is it different from React engineering?**

This one is about browser behaviour on any framework; that one about how a React codebase is laid out.

**Does it cover accessibility?**

No, nor visual or API design. What a component's names, keyboard behaviour and focus must achieve is in [UX engineering](skill:ux-engineering).

**What if I cannot reproduce the bug?**

On a fast local network, answers often arrive too close together to show it. The skill's check delays the first response on purpose and watches the screen.

**What if my framework does it another way?**

Keep it, unless it causes the defect.

## It's working if

- Two copies that disagree are fixed by removing one, not adding a sync.
- Typed input survives the proposed fix.
- A speed claim states the conditions and the number of runs.
- Guessed causes are called hypotheses.

## Where it fits

It builds what the screen design asks for.

```text
ux-engineering → frontend-engineering → quality-engineering → production-engineering
```

[UX engineering](skill:ux-engineering) comes first and settles the flow. After the build, [quality engineering](skill:quality-engineering) decides what to test and [production engineering](skill:production-engineering) covers the release.
