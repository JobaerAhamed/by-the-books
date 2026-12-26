# A keystroke or click re-renders too much

Check whether React Compiler is enabled before anything else. It is stable, works from React 17 up, and memoizes components and values automatically, so adding `memo` by hand is mostly redundant there. Leave existing manual memoization alone unless you test its removal. Moving state still helps with or without it.

Profile a production-like build. Find the commit for the interaction, the slowest components in it and why each rendered. A re-render that costs 1 ms is not a problem, and removing it changes nothing a user can feel.

## Why things render

Three things make a component render: a change to state it owns or a store it subscribes to, a render of its parent, and a change to a context it reads. A hook's state belongs to the component calling the hook, even if the hook does not return that state. So a `useWindowWidth` inside a page renders the page on each resize. Props changing is not a separate trigger. It only decides whether a memoized component may skip.

## Fix by structure first

1. **Move state down.** A search field's draft held in the page renders the 600-row table per keystroke. Put the draft and its field in one small component and report only the applied value. Do the same with a hook that updates often.
2. **Pass heavy content through.** An element such as `<Chart />` is only an object describing what to render, and React skips it when it receives the same object again. If the state must wrap the heavy part, such as a scroll or drag container, accept that part as `children`. The element was created by a parent that did not render, so React sees the same object and skips it.
3. **Narrow context.** Every reader renders when the provider value changes identity, whichever field it uses, and `memo` on the reader does not stop that. Keep the value stable, separate values from actions (a reducer's `dispatch` is stable), and split unrelated slices. For a value that changes many times a second and is read widely, use a store with selectors if the project has one. A selector that builds a new object each time defeats itself.
   Without a selector store, a wrapper can stand in for one: it reads the context, picks out the few fields required and hands them to a memoized child, which then skips unrelated changes. A hook cannot do this, because the component that calls it renders on any context change. The wrapper itself still renders, so keep it trivial and create it once.
4. **Render fewer rows** when the commit is large because the list is.
5. **Memoize last.**

## Making memoization hold

`memo` skips only if every prop is identical to last time. Where a re-render has been measured as a problem, move constant arrays and objects outside the component so their identity never changes. Things that quietly break it: an inline arrow or object, `children` written as JSX, and `rows.filter(...)` passed directly.

`useCallback` and `useMemo` on props do not stop an unmemoized child from rendering, though `useMemo` still saves recomputing an expensive value. Stable values also matter when another hook lists them in its dependencies. Memoizing cheap work costs reading time and gains nothing.

For lists, a stable key prevents remounting. It does not prevent rendering. Memoize the row and give it primitive props plus one stable handler that takes the id.

A custom comparison function is a last resort. Ignoring a callback prop in it freezes an old closure inside the row.

## When the work really is needed

Typing changes the filter and the list must update. Keep the field urgent and let the list lag with `useDeferredValue` or a transition. Two conditions apply. The list component must skip when its deferred input has not changed, through `memo` or the compiler, or the urgent render pays for it as well. And React can only pause between components, so one component with a 200 ms loop still blocks. Show that the list is catching up. This changes priority and sends no fewer network requests.

Do not put the value of a text field itself in a transition.

## Costly lookalikes

- An unconditional state update during render loops. An effect that sets new state right after render adds another render and commit. Compute the value during render.
- Development mode with strict checks runs components twice. That is not in production.
- If commits are short and frames are still late, the cost is layout, paint or other script.

**Verify.** Record the same interaction before and after. The components that commit should be the ones showing a changed value, and the commit time should fall on the slow device profile. If you added `memo`, confirm the profiler shows the component skipped. If it does not, find the unstable prop or remove the wrapper.
