# Where does this file go, and how should a new React codebase be laid out?

Lay code out by feature, in layers that import in one direction. A top level of `components/`, `hooks/` and `utils/` sorts by kind, so every change touches every folder and no team owns any of them.

```text
src/
  app/          routes, providers, page shell. The only layer that combines features
  features/
    checkout/
      CheckoutPanel.tsx   published
      contract.ts         published: the types and callbacks the route wires up
      internal/           everything else, private to the feature
  resources/    one folder per backend record: orders, customers, stock
  ui/           design primitives: Button, Dialog, Table. No business words
  platform/     transport, session, telemetry, formatting, path functions
```

| Layer | May import |
| --- | --- |
| `app` | everything below |
| `features` | `resources`, `ui`, `platform`. Never another feature |
| `resources` | `platform`, the key files of other resources, and another resource's parser and types in one direction: an order that embeds a customer uses the customer parser |
| `ui` | the pure parts of `platform`, such as formatting and generic hooks. Never session, transport or telemetry |
| `platform` | nothing above it |

The names matter less than the direction. Keep the names a repository already has if they map to these layers.

## Placing one file

Take the first line that fits.

1. It registers a route, reads route parameters or puts two features on one page: `app`. A backend address belongs to its resource, and the functions that build page paths sit in `platform/routes`, so that features can link without importing `app`.
2. It fetches, parses, caches or changes a backend record: `resources/<record>`.
3. It mentions a business word and one feature uses it: that feature's `internal/`.
4. It mentions a business word and several features use it: first ask whether it is really a record (2) or a page combining features (1). If neither, it is a rule: a plain function in `resources/<record>/rules`, owned by that record's team. Only a rule that needs a feature's own state stays in the feature and is passed in by `app`.
5. It has no business words and draws something: `ui`.
6. It has no business words and draws nothing: `platform`.

A hook follows the same test. `useOrder` is a resource, `useCheckoutSteps` is a feature, `useMediaQuery` is platform. There is no `hooks/` folder at the top, and no `utils` or `common`, because a name that excludes nothing collects everything.

## Who owns `app`

Every need that crosses features ends in `app`, so without owners it becomes a queue or a dump. Each route folder belongs to the team whose feature it mainly shows. The shell, the root providers and the route table have one owning team. Route files only wire: they read parameters, start data and fill slots. A business rule found there moves into a feature.

## How much of this to use

- **One team, a handful of screens:** `app`, `features` and `ui`. Add `resources` when a second feature reads the same record.
- **Several teams:** all layers, the import check and an owner for each folder, from the first week. Adding the check to 40 clean files takes an hour. Adding it to 4,000 tangled ones is a project.
- **Workspace packages:** worth it when a second application needs the code, or when builds and tests must skip what did not change. The package's `exports` map then enforces what is public. A package per component multiplies configuration and buys nothing.
- **A framework that owns the routes folder:** its files stay a few lines long. They read parameters, start data and render a feature.

## Settle once, in writing

A short decision record, before the second team arrives, naming one way each to: load server data, build forms, style, test, name files and export components. No choice clearly wins on naming and exports. The value is that a reader stops guessing and a reviewer can point at a line. Write down the exceptions you accept and who may add one.

Whatever the styling choice, a feature's styles reach only its own markup. Resets and design tokens are global and have one owner. A selector that reaches into another feature's markup is an import the check cannot see.

## In an existing repository

Follow its layout for a small change. Use these layers for a new feature if they can stand beside the old structure, and say that you did. Do not move files nobody asked you to move.

**Verify.** Take three recent pull requests from different teams. Each should have touched one feature folder, plus `resources` at most. Ask someone new where a named piece of a screen lives: they find it from the folder names.
