# The first render flickers or the framework reports a mismatch

The server sent markup, the browser rendered its own first version, and they differ. The framework then keeps text that is wrong, discards the server's work and renders again, or attaches behaviour to the wrong elements. Find the value that differs. Hiding the warning leaves all of that in place.

## Which value

| Source | Sign |
| --- | --- |
| Browser-only facts: stored values, viewport width, media queries, touch support | Differs for some users always |
| Time: "now", greetings, relative dates | Differs near a boundary, or with a cached page always |
| Locale and time zone formatting | Fine for the developer, wrong for users elsewhere. The server uses its own zone |
| Random or counter ids | Differs on every load |
| Data fetched again and changed since the server read it | Intermittent, on busy records |
| Invalid nesting, such as a block inside a paragraph or a link inside a link | The browser repairs the markup before the framework sees it |
| Something edited the page first: an extension, a translation tool, a script in the head | Only on some machines. Reproduce in a clean profile before changing code |

To locate it, save the server's HTML and compare it with the document right after take-over. Read the message for the element, then ask which input differs. A check such as "am I in a browser" during render is the most common culprit, because it is written to avoid an error and creates the difference.

## Which fix

1. **The value can be the same on both sides: make it so.** Pass the server's timestamp and data to the first browser render. Fix the locale and zone explicitly. Use the framework's id helper. Correct the nesting.
2. **CSS can decide:** let media queries arrange one set of markup, instead of reading the width in script.
3. **Only the browser knows, and a short placeholder is acceptable:** render the same neutral placeholder on both sides, with reserved size, and fill it after take-over. Use this for a cart count or a greeting on a shared page. Keep the region small. Rendering the whole page only in the browser to silence one value throws away the reason for server rendering.
4. **Only the browser knows, and a flash is unacceptable:** let the server know. A cookie reaches it on the next request, though not on a first visit. The page now varies per user, so a shared cache must not store it as one copy.
5. **It affects only an attribute on the root, such as a theme:** a tiny inline script before the first paint sets it, and the framework is told to leave that attribute alone. A strict content policy needs a nonce or hash for it.

**Suppressing is right** for a single text or attribute where either value is acceptable, like a timestamp, or for the root attribute above. It usually covers one element and not its children. Check whether the installed version then keeps the server's text on screen, because an incorrect greeting would stay incorrect.

## Flicker without a warning

The markup matches and still changes after load: the effect runs, state updates, the layout moves. Reserve the size, or move the decision earlier by fix 2, 4 or 5. A signed-in user seeing the signed-out header for a second is this case. A neutral "checking" state is better than the wrong answer, especially if the wrong answer has a button.

Content that needs measuring has the same shape, since nothing can be measured on the server.

**Verify.** Load with script delayed by several seconds: what you see is acceptable and does not move when script arrives. Repeat with the machine in another time zone and language, with stored values present and absent, on narrow and wide viewports, and with a page served from the shared cache an hour after it was made. If a cookie now shapes the page, check that its response is not reused for someone else.
