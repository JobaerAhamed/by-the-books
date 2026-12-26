# A component mixes fetching, business rules and markup

Separate what changes for different reasons, and stop when each reason has one home. Layers added for symmetry cost a jump per change and buy nothing.

## Decide whether to split

Split when at least one is true:

- The same rule appears in a second screen, or is about to.
- The rule has cases worth testing (tiers, dates, rounding, permissions) and testing it now means mounting UI and faking the network.
- A change to the API shape touches many components.
- Different people change the rule and the markup and collide.

Leave it in one file when it is a small leaf widget, a prototype, or a component whose "logic" is formatting and one request. Length alone is not a reason. Neither is a convention that each component needs a container twin.

## The pieces

| Piece | Knows | Must not know |
| --- | --- | --- |
| Transport | URLs, headers, wire shapes, parsing | Screens |
| Rules | The domain, as plain functions over plain values | UI framework, network, current time read implicitly |
| Adapter (hook, composable, store action, controller) | How to call the two above and expose status | Markup |
| View | Values to draw, intents to emit | Where values came from |

As a worked cut, take a cart component that fetches items, applies "10% off over 100, not on gift cards", and draws a total. The rule becomes `discount(items, today)`. Passing the date in makes the expiry case testable. The adapter loads items, calls it and exposes `total` and `applyCode`. The view draws them. The transport already exists in most projects, so do not create a second one.

Extract the rule first. It is the most valuable and least risky step, and often enough.

## Rules on both sides

A rule in the browser exists for fast feedback. The server must decide anything that matters, because the client can be old, altered or bypassed. When both sides implement a price or eligibility rule they drift. Prefer to ask the server for the result and show it, or generate both from one definition. If you do duplicate it, say which wins and show the server's answer when they differ.

## Edges of the app

Route files, pages and framework entry points hold wiring: read parameters, start data, choose the view. Rules placed there are hard to reuse from another route and get touched whenever the framework changes.

Keep what changes together in one place, and export only what other code needs so the rest stays free to change. Group by feature, not by kind, once there are more than a few features. A folder holding a feature's view, adapter, rules and tests can be read and deleted as a unit. Let other features import only its public entry, and enforce that with the project's import rules where they exist. Index files that re-export everything are convenient but can pull a whole feature, side effects included, into the first bundle and slow the tools. Check the build output before adding them broadly.

Shared code earns its place by being used for the same reason in several features. Waiting for a third use is a fair rule of thumb. Moving something to `shared` for its second use often joins two things that later need to differ.

## Heavy interactive state

For an editor, canvas or planner, the model may be a graph with its own operations. Keep it as an object outside the UI runtime, have it notify on completed changes, and let views subscribe to the slice they draw. Copying the whole model into UI state on each operation is slow and invites partial updates. Use the framework's supported way to subscribe to outside sources, or views may show two versions in one paint.

## Doing it in existing code

Pin current behaviour with a test at the component's public surface: what is shown, and what is sent. Move the rule unchanged, including its oddities, and report those separately. Then move calls behind the adapter. Keep each step releasable on its own. Avoid restructuring neighbouring components that nobody asked about.

**Verify.** The rule's test imports neither the UI framework nor an HTTP client, and runs without a fake clock because time is an argument. Change one field name in the API response: only transport changes. Search for the rule's constants and find one definition on the client.
