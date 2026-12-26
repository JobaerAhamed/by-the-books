---
name: react-engineering
description: Use this skill before adding or changing any React page, component, hook or data fetch, even a small one, and when reviewing or untangling React code. It decides where a file belongs, what may import what, and where state and server data live, and covers effects, keys, re-renders, refs, error boundaries, and server and client components. Not for visual design, or for repositories without React.
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# React engineering

React does not say where anything goes, so a codebase without rules becomes as many designs as it has teams. Decide the structure, let a machine hold it, and most of the hook trouble never starts. Look first at the React version, whether its compiler is on, whether server components are in use, and how the nearest feature is laid out. Each arrow leads to the steps, code and exceptions its line leaves out. Before you answer or write code, open the one or two that match; skip them only for a quick question with little at stake.

**New project or new feature:** follow the defaults here. **Existing code:** keep its conventions unless they cause the problem, add no new violation, and offer the gradual way when asked.

## Rules that settle most arguments

1. **Features do not import each other.** The route or nearest common parent combines them. Sibling imports are how one team's change becomes everyone's.
2. **One module per backend record** owns its fetch, parsing, cache key, writes and refresh, below the features. When a second place needs a record that a feature fetches privately, move that fetch down and point the first reader at it in the same change. Two copies of "the order" always end up disagreeing. Leave it alone in an unrelated fix; bring the copies together when you add a reader or when they caused the fault.
3. **Shared UI and platform code has no business words, apart from page names in the path functions, and everything shared has an owner.** Shared records and rules belong to a named team. Two callers prove repetition, not a common purpose.
4. **State lives at its closest common reader.** Keep server data in the cache and the view in the URL, and store computed values nowhere.
5. **Effects connect to things outside React.** What a user did belongs in the handler, and what follows from props belongs in render.
6. **A rule no machine checks is gone by the third team.** Pair each one with a lint rule, a type or a CI check.

## Structure

- **Where a file goes, or a new project:** `app` combines `features`, which use `resources` (backend records), `ui` (no business words) and `platform`; imports point down only. No top-level `hooks`, `utils` or `common`. A small app needs only the first two and `ui`. → [project layout](references/project-layout.md)
- **One feature needs another:** read the shared record, take a slot or callback the route fills, or have the owner publish it. Publish a few named files, never an index that re-exports the folder. → [feature boundaries](references/feature-boundaries.md)
- **"Can we make this shared?":** design primitives and must-match rules at once; look-alikes wait for a third caller with the same reason to change. Fixes reach every caller; changed behaviour is opt-in with a removal date. → [shared code](references/shared-code.md)
- **A tangled codebase, several teams:** record today's bad imports one by one so new ones fail, then move the feature that crosses teams most, in small releases. No restructuring branch. → [untangling](references/untangling.md)

## Data and state

- **Two screens disagree, or fetching is scattered:** only the transport calls `fetch`, and only record modules call the transport or the cache hook; a write names every key it makes stale. → [data access](references/data-access.md)
- **Context, store or URL:** context hands down dependencies and is not a store; keep a provider near its readers and a store slice private to its feature. → [context and stores](references/context-and-stores.md)
- **Old values in a callback, a debounce that fires each time, a looping effect:** remove the reason for the dependency, never silence the lint. → [effects](references/effects.md)
- **Focus lost, or state on the wrong record:** a component defined inside another, or an unstable or index key. Key a form by record id, but protect unsaved text first. → [identity](references/identity.md)

## Rendering

- **Server components:** client marker on the smallest interactive leaf, since it takes all its imports along. Pass picked fields, because every prop is readable in the response. → [server components](references/server-components.md)
- **A server function:** it is a public endpoint. Identify the caller, parse the arguments and check access to this record inside it, whatever the page checked. → [server components](references/server-components.md)
- **Browser-only app:** the route starts the data beside its lazy chunk; a route guard is a convenience and the server still checks. → [browser-only apps](references/browser-only-apps.md)
- **Slow typing or clicking:** profile, then move state down or pass heavy parts as `children`. Memoize by hand last, and rarely with the compiler on. → [re-renders](references/rerenders.md)
- **One failure blanks the page, or a skeleton flashes:** a boundary per region that is useful alone; it misses handlers and timers, and needs a reset when the record changes. → [error and loading boundaries](references/error-boundaries.md)

## Components and tests

- **Props, refs, generics or wrappers:** compose before adding a boolean, use a union for props that depend on each other, a ref only for commands such as focus. → [component API](references/component-api.md)
- **What to test:** the feature through its screen with HTTP faked, rules as plain functions. Do not stub your own hooks: that skips the parts that break. → [tests](references/tests.md)

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

- Keep what the user typed through refetch, failed save, record switch and reload.
- Clear cache, stores and requests in flight on sign-out and account switch. On a server, create them per request: a module-level one is shared by every visitor.
- Nothing in the browser bundle is secret, and hiding a button is not access control.
- A write that timed out may have happened. Payments and orders need the server to recognize a repeat.

## Finish

Read what the task touches and the nearest example of the same thing. Put new code where the rules above place it, and say in one line where and why. For a review, report boundary breaks and data hazards before style. Name the check that would catch the mistake next time. Mention other problems without fixing them.
