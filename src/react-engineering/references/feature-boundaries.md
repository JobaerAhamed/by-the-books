# One feature needs something from another, or features import each other's insides

Sibling features do not import each other. The layer above, the route or the nearest common parent, puts them together. Once checkout imports inventory and inventory imports pricing, no team can change its own folder without asking, and every test run includes everything.

## What to do when checkout needs stock

Take the first that works.

| What is needed | Do this |
| --- | --- |
| The same backend record | Both read it from the shared resource module. This is the usual case, and there was never a dependency between the features |
| The other feature's UI inside mine | Take it as a prop or `children`. The route fills the slot |
| To tell the other feature something happened | Report it with a callback such as `onOrderPlaced(id)`. The route decides what follows |
| A rule the other team owns, such as "may this ship today" | A plain function beside the record it is about, in `resources`. If it needs the other feature's state, that feature publishes it and the route passes the result in. If it guards money or access, the server decides |
| A link to the other feature's page | Build it with a shared path function, `paths.order(id)`, never a string. Path functions sit in `platform/routes`, import nothing and change together with the route table |
| Most of the other feature | The line is in the wrong place. Merge them, or nest one inside the other |

```tsx
// app/checkout/CheckoutScreen.tsx: the only file that knows both features
<CheckoutPanel
  orderId={id}
  renderStock={(sku) => <StockBadge sku={sku} />}
  onPlaced={(id) => navigate(paths.order(id))}
/>
```

Callbacks need a client component as the parent. Where the route is a server component, put this wiring in a small client component beside it, and let the route pass plain values or already rendered slots.

An event bus between features is a hidden import. Nobody can find who listens, and the type checker cannot help. Keep it for separately deployed parts.

**When a direct dependency is right:** one side is stable, the direction never reverses and the owner agrees to support it. Record that one edge as an allowed exception with the owner's name, and import only the published file.

## What a feature publishes

A few files named for what they hold: the panel, a contract with types and callbacks, and a server file where the application has server components. Do not publish an `index` that re-exports the folder. Such a file:

- loads the whole feature when a caller wants one type, in tests and often in the bundle
- creates import cycles as soon as a file inside imports from it
- in server component applications, puts client and server modules behind one import, so one drags in the other

A small feature with a single component may simply publish that file.

A type is a dependency too. It costs nothing at run time, but a shared internal type still means two teams change it together. A type two features need lives with what it describes: a record's type in `resources`, a primitive's props in `ui`. A contract is imported by the feature itself and by `app`, not by a sibling.

## Make a machine hold the line

Write the rule as a check in the first week: a lint rule for restricted import zones, or a dependency graph check in CI. It must:

- resolve path aliases, or `@/features/x/internal` walks straight past it
- follow re-exports, dynamic imports and type-only imports
- reject cycles
- cover test files, which are where deep imports start
- name the right place in its message, because an error that only says "restricted" gets disabled

Pair it with an owner for each feature folder and each contract file in the repository's ownership file, so a change to a public surface asks the right team.

Size a feature by what one team can own from the route to the data access, and by what changes together. Folders that always change in the same pull request are one feature.

**Verify.** On a branch, add a deep import by alias, one through a re-export, a type-only one and a cycle. Each fails with a message that says where the code belongs. Delete one feature folder: only `app` stops compiling.
