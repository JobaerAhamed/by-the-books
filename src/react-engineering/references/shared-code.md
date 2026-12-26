# Should this be shared, and how do shared parts change without breaking other teams?

Share what must change together. Two callers that look alike prove repetition, not a common purpose. Merge them anyway and each team adds a flag until, in a year, nobody can change the component. That costs more than the copy did.

## Whether to share

| It is | Then |
| --- | --- |
| A design primitive: button, dialog, field, table | Shared from the start, in `ui` |
| One rule that must be the same everywhere, such as a tax rounding or a permission check | Shared at once, as a plain function beside the record it is about, `resources/<record>/rules`. A copy would be a bug |
| Two similar screens or cards from different features | Leave both. Look again at the third, and ask whether all three change for the same reason |
| The same record shown twice | Share the resource, not the component |

**No business words in `ui`.** `ui/OrderCard` or a `variant="checkout"` means a feature has leaked into the primitives. The primitive is `Card`, and the feature composes it. A lint rule can forbid `ui` from importing features and resources; a reviewer watches the names.

**An owner, or it is not shared.** Every shared folder has a team in the ownership file. Without one it becomes the place where things are put to avoid a decision.

## When someone asks for one more flag

1. Can the caller compose around it, through `children` or a slot? Then no change is needed.
2. Is it a named difference that design recognises? Add a value to one variant prop. Not another boolean: four booleans are sixteen looks, and perhaps five were ever drawn.
3. Is it one caller's special case? That caller builds its own from the same primitives.

## Changing something many teams use

- **Fixes go to everyone.** A bug, security or accessibility fix and an approved design change reach all callers at once, with the visual comparison in the same change. A flag for each fix is how the pile starts.
- **Changed behaviour or API is opt-in.** What callers rely on stays until they ask for the new form, and the old path gets a removal date.
- Compile and test the consumers in the same change. Compare rendered output for the variants you touched.
- To remove an old path, count its callers in CI and let the count fall to zero. Then delete it.

## One way of doing each thing

With three form approaches in one codebase, no reviewer can judge a form, and every shared field needs three adapters. Keep one approved way each for server data, forms, styling and tests. A second is allowed only as the target of a dated migration, with new use of the old one blocked by a lint rule on its import.

Wrap a third-party component when it appears in many places and you add defaults, or when replacing it is plausible. Expose your own words, not every vendor prop. A library used once needs no wrapper.

## Dependencies

One version of each across the repository, above all of React itself: a component that resolves a different copy from its renderer fails with an "invalid hook call". Shared packages list React as a peer dependency. Check the lockfile and the final bundle for duplicates in CI. Give upgrades one owning team and a regular slot. An upgrade that is everyone's job waits until it is a rewrite.

**Verify.** Pick a shared component and list its props: each combination the types allow is one that design wants. Search `ui` for business words. Ask who approves a change to it, and get one name.
