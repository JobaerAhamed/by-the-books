# How should a React component take its props, its ref, and behaviour from outside?

Use props for what should be true, callbacks for what happened, a ref for a one-off command, and a wrapper only for behaviour that must go around something you will not change.

## Props

Write functions and hooks. The one class left is an error boundary.

- **Finished UI in a fixed place:** `children` or a named slot. If the caller's UI needs a value the component holds, such as the row or the open state, take a render callback.
- **Parts whose order and presence vary**, such as a menu or tabs: sub-components that share state through context. Worth it for primitives, ceremony for a one-off.
- **Props that depend on each other:** a tagged union, `{ mode: 'single'; value: T } | { mode: 'multi'; value: T[] }`. Wrong combinations then fail the type check.
- **Controlled or not:** `value` with `onChange`, or `defaultValue`. A prop called `value` that is read once is a bug. Do not switch between the two during the component's life.
- Hoist constant arrays and objects to module scope, and name the component so that traces and tools can show it.

## Generic components

A type parameter is worth it when it ties two props together:

```tsx
type ListProps<T> = {
  items: T[];
  getKey: (item: T) => string;
  renderRow: (item: T) => React.ReactNode;
  onSelect?: (item: T) => void;
};
function List<T>(props: ListProps<T>) { /* ... */ }
```

The caller's rows stay typed in every callback without a cast. A parameter used in one place only constrains nothing: drop it or use `unknown`. Wrappers such as `memo` and some ref-forwarding forms can turn the component into one fixed at `unknown`. Check the installed versions, and keep any cast in one place beside the component.

## Refs: asking a child to do something

A ref is a mutable box. Changing it renders nothing, so it cannot replace state. Use it to focus, scroll, select text, play or pause. A dialog that should be open is `open={true}` and not `ref.current.show()`, since a value survives re-renders and others can read it.

| React | How a function component receives a ref |
| --- | --- |
| 19 and later | As an ordinary `ref` prop. A ref callback may return a cleanup function |
| Earlier | Through `forwardRef`, or under another prop name such as `inputRef` |

Before 19 a `ref` written on a function component never arrives in its props, so the parent's ref stays empty. A library that supports both keeps `forwardRef` until it drops the old versions.

Handing over the DOM node lets the parent depend on your markup. Publish a small object instead:

```js
useImperativeHandle(ref, () => ({
  focus: () => inputRef.current?.focus(),
  selectAll: () => inputRef.current?.select(),
}), []);
```

Pass the node itself when the component is a thin wrapper over one element and callers need it, as with an input used by a form or positioning library.

- Do not read a ref during render: it is empty on mount and may hold the previous node on update.
- List what a method closes over, or it acts on old values.
- A child that is conditional or lazy can be missing when the command arrives. Decide what happens then, such as a pending request that the child handles on mount.
- Move focus only for something the user did.

## Behaviour around a component

Shared logic belongs in a hook, which shows at the call site where each value comes from. A wrapper still fits three needs: to keep an event inside a region, such as Escape in a menu that would also close the dialog around it; to add the same logging to a callback on many components, calling the original; or to hand a memoized child only the context fields it needs.

A plain component taking `children` is enough unless the wrapper must change the wrapped component's props. Only then use a higher-order component, and:

- create it once at module scope. Calling the factory during render makes a new type each time and remounts the subtree
- pass through every prop it does not use, with original arguments, and forward the ref
- set a display name that includes the inner one
- do not stack three. Nobody can tell which layer supplied a prop

Class components in older code may need a thin wrapper to receive hook values. Replace working wrappers when you are changing them anyway, not in a sweep.

**Verify.** Write the typical call without annotations and hover the callback arguments: they carry the row type. Add `// @ts-expect-error` for the likeliest misuse. Type in a wrapped input while the parent renders: focus stays. Trigger a ref command right after the child first appears and after it was hidden and shown.
