# One broken widget takes down the page, or fails without a trace

Decide how far each failure may spread, then check that the mechanism sees that kind of failure.

## Where to draw the line

Put a boundary around each region a user could still use if its neighbours were gone: a dashboard panel, a comment thread, a recommendation strip. Add one at the route, so navigation survives, and one at the root whose fallback depends on almost nothing, since theme, translation or session code may be what broke.

Do not put one around every component. Dozens of tiny fallbacks hide that the page as a whole is broken.

**Fail together when the parts only make sense together.** If the tax line of a checkout fails and the rest keeps working, the user can pay a total that is wrong. The unit there is the whole summary including the pay button. The same goes for a medical chart missing its allergies panel or a permission editor missing half the rules. Ask whether someone could make a worse decision from the partial screen. If so, widen the boundary or block the action and say what is missing.

A missing session or missing route data fails the page, without discarding an unsaved draft.

## What the boundary cannot see

Framework boundaries usually catch errors thrown while producing the view. They commonly miss event handlers, timers, promise rejections, errors in the fallback itself, and errors during server rendering. Read the documentation for the installed version. Then sort what it misses by what the user loses:

| Failure | Where it goes |
| --- | --- |
| Loading the region's data failed and there is nothing to show | The region's failed state, same look as the boundary fallback |
| A refresh failed over good data | Keep the data, show a notice |
| A save or other action failed | Beside the control, keeping the input. Never replace the form with a fallback |
| The handler left the region's state unusable | The boundary, by the framework's way of raising it during render |
| Nobody caught it | A global handler that reports it. It cannot repair the view |

An error caught and only logged is how a panel freezes on old numbers. Have each catch show something or rethrow, unless the user loses nothing, as with a cancelled read or a failed telemetry call.

## Know what your framework does

Look up four things for the installed version: what an uncaught render error does with no boundary (some frameworks remove the whole page), which errors the boundary misses, how to hand it one it missed, and what resets it. A boundary that keeps its fallback until it is reset still shows the error after the user has moved to another record, so tie the reset to the route or the record id.

## Recovery

Retry must change the cause: refetch, drop the bad cache entry, or remount. Rendering the same null again fails again. If the bad value is in browser storage, every reload repeats the crash, so the fallback needs a way past it. Reset a preference. Set unsaved work aside and offer it back, and do not delete it unasked. Limit automatic retries, or a crash becomes a loop of requests.

A guard on the one null you saw is still worth adding where null is legitimate. It does not replace the boundary, because the next panel will fail on something else.

## Reporting

Report from the boundary and the global handler through the project's existing channel, with release, route and region. Leave out form contents, tokens and full payloads. A contained failure is quiet by design, so without a report nobody learns that a panel has been broken for a month. Upload source maps privately if stacks are unreadable.

**Verify.** In a production build, throw during render in one region, reject a promise in a click handler, fail its fetch, and throw inside a timer. Each one leaves the neighbours usable, shows the outcome chosen above and appears in the error report. Navigate away and back: the region has recovered. Fail a save with text typed and confirm the text remains.
