# Does this state belong in context, a store, the URL or the component?

Start at the reader and widen only as far as the readers go. A global store is where state goes when nobody asked who reads it, and it becomes the one file every team edits.

| State | Home |
| --- | --- |
| Records from the server | The query cache or route loader, never copied into a store |
| Filters, tab, page, selected id: anything worth a link or a back button | The URL. Nothing personal or secret |
| Text being typed | The form, or a draft kept by record id |
| Open, hovered, expanded | The component |
| Computed from any of these | Nowhere. Compute it in render |
| Shared by one feature's screens | State in the feature's top component, or a small store private to the feature |
| Session, locale, theme | Context at the root |

The route owns the names in the query string. Features on one page get distinct parameters, leave the others in place when they write, and reset the page number together with the filter it depends on.

What is left for a global store is usually little: a player that survives navigation, an upload queue, a multi-step draft across routes.

## Context hands things down

Context answers "which one applies here": the theme, the current user, the form this field belongs to. It is not a store. Every reader renders when the value changes identity, whichever field it uses.

- **Try composition first.** Passing a finished `<Avatar user={user} />` down as `children` removes most prop chains without any context.
- **Put the provider at the closest parent of its readers.** A provider at the root because one screen needed it makes that screen's state everyone's, and it outlives the screen. Restrict who may add a root provider.
- **Split what changes from what does not.** State in one context, actions in another.
- **Throw when the provider is missing.** A default value hides the mistake until the data is wrong.
- A value that changes many times a second belongs in a store with selectors, not in context.

## If the project has a store

- **A slice is private to its feature.** Reading another feature's slice is an import across the boundary, even if the lint does not see it. When another feature needs a value, the route reads it through a selector in the owner's published file and passes it down. A sibling never imports it.
- **Select the smallest value.** A selector that builds a new object on each call renders on every change.
- **Record events, not setters:** `orderPlaced`, not `setStep(3)`. Several places in the feature can then respond without the sender knowing. Across features, the route passes a callback.
- **Clear it on sign-out and account switch,** with everything else that belongs to a user.
- **On a server, create it per request.** A module-level store there is shared by every visitor.
- Reading a source outside React, such as a browser API or an editor model, goes through `useSyncExternalStore`. Its snapshot function returns the same object until the data changes, or rendering loops, and it needs a server snapshot where pages render on a server. A hand-written effect and `useState` can show two versions in one paint.

## Moving out of a store that holds everything

Sort its fields by the table. Server records go first: they are usually most of it, and moving them deletes the loading flags, the error flags and the refresh effects. Then the URL. What remains is often small enough to split by feature. Move one field at a time, with the old path deleted in the same change.

**Verify.** For each field in a store or root context, name two distant readers. A field with one reader moves to it. Copy the URL into a new window: the same view appears. Sign in as a second user and find nothing of the first.
