# A React app that runs only in the browser: how should it load, route and guard?

The route is the unit. It starts the data, owns the lazy chunk and draws the error and loading states. Components that fetch when they mount create a chain: code, then parent data, then child data.

## Loading

- **Start data in the route loader,** or on the navigation event, through the resource module. Component code and data then load side by side. A `useOrder` in the component reads what the route already started.
- **One lazy chunk per route,** plus heavy features behind an action, such as an editor or a chart. Prefetch on hover or focus. Do not split what every visit needs right after the first paint. `React.lazy` expects a default export and keeps a failed import, so retry inside its loader function.
- **A size budget per route in CI,** with the owner's name in the failure. Without it a shared chunk grows a little with every team and nobody is responsible.
- Keep old chunks served for as long as tabs stay open, or a deploy breaks the next click in an open session. Offer a reload when one is missing, protect typed text first and never loop.
- Keep the previous screen during a navigation (a transition), with a pending sign, instead of replacing the page with a spinner.

## State

The query cache is the only home for server data. The URL holds the view. A small store holds what truly crosses routes. If a value is in two of these, delete one.

Clear the cache, the stores and requests in flight on sign-out and on account switch. The page does not reload in between, so nothing clears itself.

## What the browser cannot do

- **A route guard is for convenience.** It spares the user a page full of errors. The server checks every request, because anyone can call it without your app.
- **Nothing in the bundle is secret,** including build-time environment variables. A key that must stay private lives behind an endpoint of yours.
- A token readable by script is readable by any injected script. Prefer a session cookie that script cannot read, with protection against cross-site requests, when the backend allows it.
- An expired session is one shared event. Refresh once for all waiting requests, and keep the user's draft if they have to sign in again.

## When to leave this shape

Public pages where search or a first visit on a slow phone matters: render those routes on a server or at build time and keep the rest. Weigh the second runtime, the deployment and the hydration cost against a measured problem.

**Verify.** Load a deep link with an empty cache on a throttled profile. The request list shows the route's data starting beside its code, not after it. Block a chunk and see an offer to reload, with typed text kept. Call the API without the app as a user with no access: it refuses.
