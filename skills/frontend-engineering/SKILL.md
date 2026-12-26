---
name: frontend-engineering
description: Use this skill when a browser app shows stale or wrong data, lags while typing, loses input, focus or filters, goes blank after one failure, spins forever, loads slowly, flickers or reports hydration mismatches. Use it to decide where client state lives, how components vary, what to lazy-load, where to render, or whether to adopt micro-frontends. Not for visual design, accessibility or API design.
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# Frontend engineering

Most frontend bugs come from a second copy of the data, an answer that arrives late or a slow machine you never tried. Look first at the code path or trace behind the symptom. Keep the project's framework, data layer and conventions unless they cause the defect, and answer at the size of the request. Each arrow leads to the steps, limits and exceptions its line leaves out. Before you answer, open the one or two that match the case; skip them only for a quick question with little at stake.

## Rules that settle most arguments

1. **Give each value one owner.** Server data lives in its cache, shareable view state (nothing personal or secret) in the URL, derived values nowhere. Remove a copy instead of syncing it.
2. **Every answer can arrive late,** and ignoring a late write's response does not undo the write.
3. **Keep what the user typed.** No refetch, failed save, remount or reload may erase it. Tie a stored draft to its user, clear it on sign-out, and never store passwords, card data or codes in it.
4. **Contain a failure where the rest stays true.** A missing widget is fine; a checkout total missing a tax line is not.
5. **Measure before optimizing,** on a throttled mid-range device. Field data says whether it matters; a trace says why.

## Data and state

- **Results belong to an earlier input** (a race): guard success, failure and cleanup with the current input and request generation; cancelling or debouncing alone is not enough. → [late response](references/late-response.md)
- **Saves overlap, submit runs twice, or optimistic edits roll back wrongly:** one write in flight per resource; a waiting change replaces an older one only where it covers it, and actions that each count are all queued, plus a server version check where tabs, devices or timeouts compete. → [save order](references/save-order.md)
- **Filters reset on back, two copies disagree, or a value needs a home:** shareable filters go in the URL; anything else widens only as far as its readers. → [state owner](references/state-owner.md)
- **Old data after an edit:** cancel in-flight reads and invalidate every entry the write affects, unless reads lag behind writes: then show the full record the write returned and hold the refetch. → [server cache](references/server-cache.md)
- **Requests run in sequence** (a waterfall): start independent ones together from the route, but keep a token refresh (one, shared) or an access check ahead of the calls that rely on it. → [request timeline](references/request-timeline.md)

## Failure

- **Endless spinner, or a refresh wipes content:** check for data before loading, give every wait an exit, and keep data on a failed refresh. Remove it and its cached copy if access is revoked or the record is gone; an expired session only hides it and keeps that user's draft. → [view states](references/view-states.md)
- **Acting on shown data:** a price or balance needs a fresh read first, and rows kept from an earlier filter are labelled with actions off. → [view states](references/view-states.md)
- **One failure blanks the page:** contain errors per useful region with the framework's error boundary or handler; most miss event handlers and async errors. → [failure containment](references/failure-containment.md)
- **A payload, stored value or link breaks the client:** parse it where it enters and ignore unknown fields, show an unknown value or missing amount as unknown with risky actions off (never zero or "active", never saved back), and check message origins and URL schemes. → [incoming data](references/incoming-data.md)

## Speed

- **Input is slow or ignored** (INP): first check the handler ran at all, then profile. → [interaction lag](references/interaction-lag.md)
- **The first view is slow** (LCP): split it into first byte, discovery, download and render delay, and fix the largest. → [first load](references/first-load.md), [first-view resources](references/first-view-resources.md)
- **Large bundle:** confirm your own script is the cost, remove waste, then split by route. → [code splitting](references/code-splitting.md)
- **A chunk fails after a deploy:** keep old files served, except one withdrawn for security, and before any reload protect unsaved work and never loop. → [code splitting](references/code-splitting.md)
- **"It is faster," or a budget:** repeated runs, equal conditions, a named percentile. → [performance proof](references/performance-proof.md)

## Components and rendering

- **An input loses focus, or typed text sticks to the wrong record:** the framework rebuilt or reused the element. Identify rows and forms by record id, never by position or by what is being typed, and protect unsaved text on a switch. → [element identity](references/element-identity.md)
- **One more flag on a shared component:** compose in the one caller that needs it; keep other callers' output unchanged. → [component API](references/component-api.md)
- **Right in one place, wrong in another:** the parent owns gaps and placement, the component its inside. → [layout ownership](references/layout-ownership.md)
- **Fetching, rules and markup mixed:** extract the rule first. → [logic separation](references/logic-separation.md)
- **A menu clipped or buried, or a tooltip that jumps:** find the clipping or stacking ancestor before raising a number; measure before paint only if CSS cannot place it. → [overlays](references/overlays-and-measuring.md)
- **Server, build time or browser:** per route. Server rendering shows content sooner, not scripted controls usable sooner. → [rendering mode](references/rendering-mode.md)
- **Hydration mismatch or first-paint flicker:** make both sides render the same first value; suppress the warning only where either value is acceptable. → [hydration mismatch](references/hydration-mismatch.md)
- **Micro-frontends:** only when teams block each other's releases or old and new must run side by side, never for bundle size. → [client split](references/client-split.md)

## Codebase

- **Components hard to follow, or standards drifting:** keep the repository's style; let a machine check what it can. → [component files](references/component-files.md), [enforced standards](references/enforced-standards.md)
- **Docs differ from the product, or editor data assembles pages:** render the real component; treat that data as untrusted. → [design system docs](references/design-system-docs.md), [data-driven templates](references/data-driven-templates.md)

If a skill for this repository's language, framework, database or platform is installed, open it as well: it holds the version limits and the code this one leaves out.

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

- The break-it checks in the references need permission too.
- Create per-user server state per request: a module-level store is shared by everyone, and a cookie-shaped page must not be cached as one copy.
- Clear cached data and in-flight requests on sign-out, account switch and role change.
- A timed-out write has an unknown outcome; payments and orders need server-side deduplication.
- Reproduce on a local or test setup with payments and messages stubbed.

## Finish

Read only what the question or diff touches. Answer with the cause and its evidence, the smallest fix and its cost; label an unobserved cause a hypothesis and name the check. Stop when the symptom no longer reproduces under the delay or failure that produced it, and mention other problems without fixing them.
