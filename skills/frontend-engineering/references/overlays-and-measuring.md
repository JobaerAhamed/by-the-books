# A menu is clipped or hidden behind something, or a tooltip jumps into place

## Clipped or behind

A larger `z-index` does not lift an element out of its stacking context. Find out which of three mechanisms applies.

| What you see | Cause |
| --- | --- |
| Cut off at a container's edge | An ancestor clips or scrolls its overflow |
| Whole, but under another section whatever the number | An ancestor formed a stacking context that sits lower than the neighbour |
| A "fixed" element moves with its container | An ancestor has a transform, filter or similar property and has become its reference box |

Walk up the ancestors in the inspector. Positioned elements with a z-index, transforms, opacity below 1, filters, isolation and some containment settings create a context. An entry animation that leaves a transform behind is a common surprise: the menu works before the animation and not after.

Then choose the smallest fix.

1. Remove the accidental property, or give the lower section the right order in its shared parent.
2. **Use the browser's top layer** through the native modal dialog or popover, where the supported browsers have it. It escapes clipping and stacking without moving the element in the document, and gives some dismissal behaviour. Position it yourself or with anchor positioning if supported.
3. **Render it elsewhere in the document**, a portal or teleport, when the top layer is not available or the library already does so.

Keep one small set of named layers. Numbers like 99999 mean nobody knows the order.

## What moving the node changes

- Inherited styles and container-relative rules come from the new place. Theme tokens set on a section are lost unless reapplied.
- Component-level events may still bubble through the component tree. In React, for example, a click in a portalled menu reaches the parent row's `onClick`, although the DOM ancestors differ. Native listeners follow the DOM. So "click outside" checks using DOM containment treat the menu as outside.
- Form controls are no longer inside the form element. Associate them by id or submit through code.
- Focus order follows the DOM. Focus has to be moved in and returned on close, using the project's existing dialog or menu primitive when there is one.
- Clicks inside an embedded frame do not reach the page's listeners at all.

Position must be recomputed on scroll, resize and content change, or the menu drifts from its button. An overlay outside the scrolling area does not move with it.

## Flicker from measuring

A tooltip placed after the browser has painted appears in the wrong spot for a frame. The order is: render, paint at 0,0, measure, move, paint again.

- Avoid measuring if CSS can do it: wrapping, container queries, anchor positioning, line clamping. It costs no script and works before script loads.
- Otherwise measure and correct in the hook that runs after the DOM update and before paint (such as `useLayoutEffect` in React). It blocks painting, so keep it to the one measurement. Used for general work it makes every update slower.
- It does not run on the server. Server markup shows the uncorrected layout until script arrives. Render a version that is acceptable unmeasured, such as all navigation items in a wrapping row, or reserve space for a placeholder. Do not guess the width on the server.
- Watch size with a resize observer when content or container can change later. An observer that changes the size it observes loops. Fonts change widths when they arrive, so measure again after they load.

**Verify.** Open the overlay inside a scrolling panel, inside a transformed card, near each viewport edge and from within a dialog. Scroll and resize while it is open. Close it by keyboard and check focus returns. For flicker, record with CPU slowdown and step through frames: no frame shows it out of place. Load the page with script blocked and look at the unmeasured version.
