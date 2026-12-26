# Should the client be split into separately deployed parts, and where

## Whether

The reason that justifies it is delivery: several teams waiting for each other's releases, and unable to fix that within one codebase. Look for evidence. How many teams commit here, how often is a finished change held by another team's failure or freeze, and how long is it held?

| Complaint | Try first |
| --- | --- |
| The bundle is too big | Bundle report and route splitting. Separate parts tend to add bytes through duplicated dependencies |
| Builds are slow | Caching, building only what changed, separate type checking |
| Code is tangled | Feature folders with enforced imports. Splitting tangled code puts a network between the tangles |
| Merges and releases collide | Smaller changes, flags, a release train, ownership rules. If it still blocks several teams, split |
| Two applications already exist, after an acquisition or a long rewrite | Split by route, even with few teams. It lets old and new run side by side |

One team, or a few that release together without pain, get most of the benefit from one codebase with enforced boundaries. The price of splitting is permanent: version coordination, a shell to own, cross-part testing, harder debugging, uneven experience. It can still be the right price. A new product whose design is not yet understood starts as one app.

If someone has mandated it, answer the goal behind the mandate and bring the measurement. State what would justify it and offer a first step that is useful either way.

## Where to cut

Get the cuts right before choosing tooling, because moving one later means moving code, state and team ownership together.

Cut along business areas that own whole views: search, booking, account. One part per route means one part at a time and ordinary development inside each. Several parts on one page need agreement on layout, loading, styles and versions, so do that only where the product requires it, such as a checkout widget on every page. Check real user paths. If people cross a line in every task, state and transitions will too.

Choose where the page is assembled (browser, server or edge) from rendering and caching needs first, because that decides who routes. One part per route pairs naturally with an application shell in the browser. Composed on a server or at the edge, routing goes by page URL, and several parts on one page can use any of the three. Server rendering across separately deployed parts is hard, and rendering at the edge gains little if the data sits in one region.

Start coarse. Splitting further later is easier than merging. A part the size of a button or a header is a component and belongs in the design system.

## Rules that keep parts independent

- **Spend the effort where it pays.** Split off first the areas that change often and have rules of their own, weigh the team's ability to run another pipeline, and record the decision and who owns the shared parts.
- **State stays inside.** Parts communicate through the URL, the server and a few named events with documented payloads. A shared store means every change to its shape is a joint release. Two parts passing data back and forth are one part.
- **The shell** does routing, session, page chrome and loading. If changing a feature requires changing the shell, domain knowledge has leaked into it. Give it an owner.
- **Share little.** The design system, and perhaps session and telemetry clients. A general utilities package makes everyone upgrade together, so a small copied helper is cheaper. Security-relevant code is the exception: share it, and make sure it can be updated quickly.
- **One framework runtime** when parts meet on a page, with an agreed version range. Allow a second framework for a migration, with an end date. Put legacy code behind an adapter layer (anti-corruption layer) instead of bending the new structure around it.
- **Styles, globals and storage keys** are namespaced per part. One part's reset or cleared storage breaks another.
- **Duplicate requests** from siblings on one page: let the container fetch once and pass it down, or merge the parts.
- **A part can fail to load.** The shell shows a fallback, times out and reports which part and version failed. A small manifest listing each part's address, version, fallback and integrity hash makes this and rollback plain, and lets two versions run at once for a gradual release.
- **Guardrails from the first part:** a size budget per part, a test that forbids imports across parts, and error and speed reporting tagged by part so that an owner can be found.
- **Frames isolate and cost.** An iframe contains a part only when it comes from another origin or is sandboxed without same-origin rights. It also loads slower, sizes awkwardly and is weak for search.

## Getting there

Move one route first, neither trivial nor central, one that can reach production in weeks. Release each part on its own, shifting traffic in steps with rollback by routing, and remove migration flags once it has settled. Decide at the routing layer whether old or new serves it, so rollback is a routing change and not a deploy. Keep the session valid on both sides. Build the shell, versioned loading and per-part error reporting with this first route, since adding them after five is harder. Keep versions of parts available so an open tab and a rollback both work. Then watch whether the held releases actually disappear before moving more.

Carry old and new only while moving. A half-moved client with no end date has the costs of both.

**Verify.** Outside production, or in a release you are authorized to make, deploy a part and roll it back without touching the shell or another part. Outside production, make one part unavailable and confirm the rest works. Compare total script on the common path with the figure before the split. Count changes in the last month that needed two parts released together. More than a rare one means the line is in the wrong place.
