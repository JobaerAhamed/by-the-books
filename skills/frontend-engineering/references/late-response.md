# The view shows the result for an earlier query, id or tab

Responses are not ordered. Typing "sho" sends a request that takes 900 ms. Typing "shoes" sends one that takes 150 ms. The view renders the right list at 150 ms, then the old one arrives and replaces it. On a fast local network the gap is too small to see, so "cannot reproduce" is expected.

## Find the unguarded path

1. Name the input that selects the data: query, selected id, route parameter, tab, page, locale.
2. Find where a result is written to state, and ask what proves it still belongs to the current input.
3. Follow the same question through every callback after a wait: the success handler, the failure handler, the "finished" handler and anything chained behind a second request.

A cache that stores each response under its own input and renders only the entry for the current input does not show one input's result for another. Look elsewhere: a key that omits one of the inputs, a callback that copies the result into separate state, or previous data deliberately kept on screen without a label.

## Guard it

| Situation | Guard |
| --- | --- |
| One owner fetches for one input | Cancel the superseded request when the input changes, and ignore its result |
| Transport cannot cancel, or work follows the response | Take a token per request (a counter or the input itself) and compare it with the current one just before applying |
| Many views read many inputs | Store results by key and select by current key |
| Appending pages | Tag the page with the filter that asked for it. A page for the old filter appended to a new list is a mixed list, not a stale one |
| A subscription or stream | Close the old channel, and still check the id on each message, because buffered ones can arrive after the close |

Use a counter, not the input value, when an answer to an older request for the same input would be wrong. Going A, B, A leaves two requests for A outstanding and comparing ids accepts either. That is harmless for a stable record and wrong for one just edited.

Cancellation saves work and connections. It is not the correctness guarantee on its own: the response may already be queued for handling, and the server may have run the request anyway. Do not use it to undo a write.

A cancelled read is not a failure. Swallow that specific signal and nothing wider, and do not let the old request's cleanup clear the loading flag of the new one.

## Things that look like fixes

- **Debounce** sends fewer requests. Two that do go out can still cross. Keep it for load and add the guard.
- **Awaiting in order** changes nothing, since each handler run waits independently.
- **Remounting the view for each input** works only if the old instance's result is dropped on unmount. It also discards scroll, focus and any cached content.
- **Queueing reads** gives the right final answer but makes the user wait for answers nobody wants. Reserve strict ordering for writes.

## Unfamiliar stack

Look for the primitive that ties async work to its input: a resource with a source signal, a stream operator that switches to the latest, a scoped task that is cancelled with its scope. Confirm in the installed version that it discards the late result, not only that it restarts the work. If there is none, a counter captured before the wait and compared after it works in any language.

**Verify.** Delay the first response by 2 seconds and leave the second fast. Change the input twice and wait past the delay. The view, the loading indicator and any error all describe the second input. Repeat with the first request failing late, which is the case most guards miss.
