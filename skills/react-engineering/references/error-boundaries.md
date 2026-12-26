# Error and loading boundaries in React: where, and what do they miss?

Place a boundary around each region a user can still use when its neighbours fail, one at each route and one at the root. Without any, one error while rendering unmounts the whole page and leaves it white.

**Fail together what misleads apart.** A checkout summary that lost its tax line must not offer the pay button. The boundary goes around the summary and the button.

## What an error boundary misses

It is a class component, or a small library that wraps one. There is no function form. It catches errors thrown while rendering, in lifecycle methods and in effects below it. It does not catch:

| Error in | Send it |
| --- | --- |
| An event handler | To the control that failed, keeping the input. If the region is unusable, store the error in state and throw it during render |
| A timer or a promise | The same. In React 19, an error or rejection inside a function given to the `startTransition` that `useTransition` returns does reach the boundary. In 18 it does not |
| Server rendering | To the framework's error page and the server log |
| The boundary's own fallback | To the next boundary up, so keep the fallback simple |

`try` around `<Panel />` catches nothing: the element is only a description, and React renders it later.

A failed refresh over good data is not a boundary's job. Keep the data and show a notice. The exception is a refusal: when access is denied or the session has ended, hide the protected data.

## Reset

A boundary shows its fallback until something resets it. Navigate to another record and the error is still there. Give it a `key` of the record id or the route, or the library's reset keys. Both the fallback and a new key discard the state inside, so keep a draft above any boundary that can replace its form. "Try again" has to change the cause as well: refetch or drop the bad cache entry, or the same render fails again.

## Loading boundaries

`Suspense` decides what appears together.

- One around each region that may arrive alone. One per component makes the page assemble itself in twenty steps.
- Reserve the size, so arrival moves nothing.
- On an update, wrap the change in a transition. React then keeps the current content on screen instead of falling back to the skeleton.
- A promise created during a client render is new each time and suspends for ever. Read one that a cache, a loader or a server component made.
- A lazy component keeps its failed import. Retry inside its loader function, or remounting repeats the failure.

Pair the two: an error boundary outside each `Suspense` that wraps a request or a lazy import. A rejection otherwise travels up to the route.

## Reporting

Report once, with route, feature and release, and leave out what the user typed. A boundary per feature lets the report name the owning team. From React 19 the root accepts separate handlers for caught, uncaught and recoverable errors, which is one place to do it.

**Verify.** In a production build, throw in render, in a click handler, in a timer and in the region's request. Each time the neighbours still work, the outcome is the one chosen and one report arrives. Go to another record and back: the region has recovered.
