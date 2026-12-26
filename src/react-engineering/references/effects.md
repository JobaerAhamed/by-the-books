# A callback sees old values, a debounce fires every time, or an effect loops

Every function in a component sees the props and state of the render that created it. Keep a function longer than that render and it keeps the old values.

## Old values

A handler created once with an empty dependency list, a subscription set up on mount, a timer, or a function stored in a ref all hold their first render. Clicking "save" sends the initial empty form.

Pick by what the code needs:

- **Only the previous state:** use the updater form, `setCount(c => c + 1)`. The effect then does not depend on the value.
- **A new value should restart the work**, such as a newly chosen refresh interval for a timer: list it as a dependency and clean up the old work.
- **The latest value without restarting**, such as the filters now on screen, needed when a keyboard shortcut exports the list: read it through `useEffectEvent` (React 19.2 and later), called only from effects in the same component and never passed on. In older versions keep the latest callback in a ref updated after render, and call through a stable wrapper. Do not read or write refs during render.
- **A value at a moment in time**, such as the text when the user pressed send: the captured one is right. Reading the latest would send something else.

Do not silence the dependency lint. Its warning names the stale value. Removing the reason for the dependency works, but hiding it does not.

## Debounce and throttle

`debounce(fn)` called in the component body makes a new timer each render. Each keystroke renders, so each gets its own timer and all of them fire, only later. The same happens when a memoized debounce lists the text as a dependency.

For a search box, delay the value and not the request, then give the delayed value to the project's data hook, which already ignores late results:

```jsx
const [settled, setSettled] = useState(query);
useEffect(() => {
  const id = setTimeout(() => setSettled(query), 300);
  return () => clearTimeout(id);
}, [query]);
const results = useOrderSearch(settled);
```

For work that is not a read, such as an autosave, call the function in the timer instead. If it comes from props or the component it must be stable and listed. Both versions cancel on unmount. When leaving should save and not drop, flush in the exit path explicitly. Debouncing does not order responses, so a direct call still needs a guard against late ones. A reusable hook keeps the latest callback in a ref, builds the debounced wrapper once and returns it from a hook such as `useDebounce`, so typing never recreates the timer. Give the hook its own cleanup that cancels the timer.

## Is an effect needed

| Purpose | Put it |
| --- | --- |
| Value computed from props or state | In render |
| Reaction to a user action: submit, notify, navigate | In the event handler, where you know what happened |
| Reset state when an id changes | A key on the component |
| Keep something outside React in step: a connection, a map widget, a listener, the document title | An effect with cleanup |
| Fetch for what is shown | The project's data layer or route loader. In an effect only with cleanup that ignores late results |

An effect that posts "order placed" because `submitted` became true also posts it after a remount or when the state is restored. Chains of effects that set state for each other render several times and pass through states nobody designed. Compute the final state in the one handler that started it.

## Loops and repeated runs

An effect loops when it sets state and the render that follows changes one of its dependencies again. An object or function created during render is new each time, so an effect depending on it runs after every render. Depend on the primitive fields, build the object inside the effect, or move it out of the component.

Under Strict Mode, running twice on mount in development is a deliberate check that cleanup works. A guard ref that blocks the second run hides the missing cleanup and breaks when the component is shown again. If running twice does harm, such as a purchase, the action does not belong in an effect.

Cleanup mirrors setup: same listener reference, same options, same target. A cleanup that removes a newly created arrow function removes nothing.

## Measuring before paint

An effect runs after the browser may have painted, so a tooltip moved by one is seen in the wrong place for a frame. `useLayoutEffect` runs before paint. Keep it to the measurement, because it blocks painting, and try CSS first. It does not run on the server, so render something acceptable unmeasured.

A portal moves the DOM node and not the place in the component tree. Context still arrives, and a click inside bubbles to the React parent's `onClick`, while a native "click outside" listener sees the menu as outside.

**Verify.** After the initial load has settled, type ten characters quickly and count calls: one, with the final text. Change the relevant value after mount and trigger the long-lived callback: it uses the value you intended. Mount and unmount the screen ten times and check that active connections, timers and listeners return to where they began.
