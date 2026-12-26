# A component looks right in one place and wrong in another

**Default split.** The parent owns placement: position, the width given, the column count and the gaps between children. The component owns what is inside its edge: padding, colour, type and internal arrangement. It carries no outer margin and does not ask where it is.

Mechanism: give a button a 16 px top margin because the first form needed it. In a toolbar it now sits low. The toolbar adds a rule to cancel it, a card adds another with higher specificity, and later nobody can remove the original margin because it is unclear which screens lean on it. The same button in a parent that sets a gap needs none of this.

## Diagnose

1. In the element inspector, find which rule sets the wrong property and who wrote it.
2. Outer space or position: move it to the parent, normally as a gap on the container.
3. An inner property changed by an ancestor selector (`.card .btn`): make it a named variant in the component's own source and have the caller ask for it.
4. The component is squeezed by its container: let it respond to the container's size, not the viewport's.
5. Nothing set it. It is inherited: colour, font or direction from the surroundings. Set it on the component only if the component must be immune.

## A single place needs different spacing

Change the gap in that place. If the container's gap is shared, wrap the two items that belong closer together in their own group with a smaller gap. Do not add an escape hatch to the component for it, and do not reach into it from outside. If several places want the tighter form, it is a variant or a spacing token.

If the project bans style overrides, a layout element around the component still lets the parent place it. Check whether the component carries a margin that should not be there: pulling something closer with a negative margin usually cancels one.

## Where the default reverses

- **Flowing prose.** Headings, paragraphs and lists from a content system have no layout parent for each pair. A prose container that styles its descendants by element is the right tool, and it should stop at embedded components. In templates you own, put classes on the elements, since positional selectors end in specificity fights.
- **Intrinsic size.** An icon, avatar or minimum target size is the component's business. Width in general is not.
- **Third-party markup** you cannot edit may need location-based selectors. Keep them in one file beside the integration, with the version they were written for.
- **A truly one-off page** can use local styles. Do not build a variant nobody will reuse.
- **An established system with its own rule**, such as components with bottom margins throughout. Follow it. A mix of both is worse than either.

## Container queries

They let a card adapt to the slot it gets. The queried element is an ancestor, not the element being styled, and turning on size containment means its content no longer sets its size on that axis. An element that shrinks to fit its text can collapse. Put the container on a wrapper that already gets its width from the layout.

## Naming method

Pick one way of organizing styles (BEM naming, utility classes, scoped modules, a layered base, layout and component split) by fit with the team and the stack, not popularity. Combining two is fine when each has a stated job. Several unstated ones are how specificity fights start.

## Variants

Declare every variation in one place, with an explicit name for what it is ("quiet", "danger"), not where it goes ("sidebar"). Then all of them can be rendered on one page and compared. A theme context that switches tokens for everything within a dark section is fine: the component opts in by using the tokens.

## Removing or overriding old styles

Raising specificity or adding an importance flag wins today and raises the price of the next change. Lower the original rule, use the project's cascade ordering, or scope it. Before deleting a rule, search for class names built from strings and for markup that lives in a content system or email, since usage tools see only the pages they visited. Overlays rendered elsewhere in the document lose inherited styles, so an unstyled menu may be a placement effect and not a missing rule.

**Verify.** Render the component in a row, a column, a grid and a narrow container with no extra styles: edges align and nothing cancels anything. Search for selectors that name this component under another block and expect none. Compare the screens that used the old rule before and after.
