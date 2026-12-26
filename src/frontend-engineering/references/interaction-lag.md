# A tap, keystroke or scroll is slow, or is ignored

First separate "nothing ran" from "it ran late". They look the same to a user and have different fixes.

## Ignored input

A page that looks ready and does not respond has several candidate causes. Check in this order, since the early checks take seconds.

1. **Something is on top.** Ask the browser which element is at the tapped point. An invisible overlay, an unclosed dialog backdrop, an expanded label or a transparent loading layer receives the tap.
2. **It is disabled on purpose**: a disabled attribute, an inert ancestor, a style that turns off pointer events, or a form waiting for a check that never finished.
3. **No handler is attached.** An error earlier in start-up stopped the script, a chunk failed to load, or server-rendered markup has not been taken over yet. Look at the console, the network list and the listeners on the element.
4. **The handler ran and gave up**: a guard returned early, or a rejected promise was swallowed.
5. **The main thread was busy.** The tap is processed seconds later. A trace shows a long task covering it.

Only cause 5, and part of 3, is about too much start-up script. There, ship and take over less. More server rendering makes the page look ready sooner and leaves the gap longer.

## Late response

Record the interaction in a production build on a mid-range device profile. Time splits into three parts.

| Part | Typical cause | Direction |
| --- | --- | --- |
| Before the handler starts | Another task holds the thread: start-up, third-party script, a timer, a previous keystroke | Shorten or move that task. The handler is innocent |
| In the handler and framework update | Large computation, wide re-render | Do less, narrow what updates, or move work off the path |
| After script, before pixels | Layout of a huge tree, repeated layout, heavy paint | Fewer nodes, isolate, cheaper properties |

Aim to show some response within about 100 to 200 ms. Tasks over 50 ms are worth breaking up.

- **Acknowledge first, then work.** Update the control at once and do the expensive part after the browser has painted. Merely scheduling a microtask does not let it paint. An animation-frame callback does not either, because it runs before that frame paints. Start the expensive work in a new task, scheduled from inside a frame callback when the paint must come first.
- **Split long work** into chunks that yield, and drop it when newer input makes it obsolete.
- **Use a worker** for pure computation over tens of milliseconds. Copying the data to it costs time on both ends, so it does not help when the transfer is as large as the work. It cannot touch the page.
- **Debounce the expensive result, not the text field.** Delaying the field's own update makes typing feel worse.
- **Avoid forced layout loops.** Reading a size after a style change that affects layout makes the browser lay out immediately. Alternating the two over 500 rows repeats that cost. Read everything, then write.
- **Animate transform and opacity** when frames drop. Animating width, top or a large shadow repeats layout or paint on each frame. Promoting everything to its own layer uses memory and can be slower.
- **Scroll and pointer-move handlers** run many times a second. Do at most one update per frame, and mark wheel and touch listeners passive when they never call `preventDefault`.

## Long lists

Thousands of rows cost in creation, layout and memory. Page or filter on the server when nobody reads them all. Otherwise render only visible rows. That breaks find-in-page, select-all copy, printing, anchor links, scroll restoration and some assistive reading, and variable heights cause jumps. For hundreds of light rows, first try letting CSS skip off-screen rendering with a reserved size, which keeps the content in the document.

## It gets slower over time

If a reload fixes it, look for growth: listeners and timers added on every visit to a screen, subscriptions never closed, detached elements held by a cache, an append-only log. Compare heap snapshots after repeating open and close ten times. Counts that grow by ten point to the owner.

**Verify.** Repeat the same recording on the same device profile and compare the part you targeted, then check that another part did not grow. Test with a production build, since development builds do extra work. For ignored input, tap immediately after content appears and again ten seconds later.
