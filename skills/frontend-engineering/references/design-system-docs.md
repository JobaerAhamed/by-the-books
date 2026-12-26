# Component documentation and examples drift from what ships

Write documentation while the component is built. Added at the end, it is skipped, and the next person rebuilds what already exists.

A design system in code is small reusable pieces with rules for combining them, not finished pages: style rules, tokens, components with accessibility built in, and their documentation. Add layers as repetition appears, tokens usually first.

## One source for every example

Copying markup into a documentation page makes the two drift. Have examples import and render the real component, so a changed template changes the page. The same applies to copied style values and hand-typed property tables: generate them from source. Mark deprecated patterns where people find them, with the replacement, or they keep being copied.

## Keep the words next to the code

Comment blocks or colocated files that a generator turns into pages with rendered examples make missing documentation visible and put the text in the same diff as the change. Confirm that the production build strips these comments, and keep anything confidential out of them. A generator that understands the styling or component language can also list variables, mixins or props, separate public from private (anything private can be reworked more freely, after a search for callers that reach inside) and show what depends on what. Use the tool the project has.

The same site can hold onboarding and process pages, which keeps them in front of the people who use it.

For each component record what it is for, when not to use it, its states and variants, content limits, and accessibility behaviour. A rendered example of the awkward cases (long text, no data, many items) says more than prose.

## Library and documentation site

Treat the documentation site as a consumer of the component library, on equal terms with the product. Anything built there then works in the product unchanged, and needing a documentation-only override is a sign the library is missing something.

Splitting library and site into separate repositories or packages stops a wording fix from triggering a library release. It costs a version step between them, so keep them together while one team changes both and releases are cheap.

A single team with a handful of components needs no site. Typed props and a few rendered stories or examples are enough.

**Verify.** Change a component's markup on a branch: the documented example changes with no other edit. Add a public prop without describing it and see whether the gap is visible. Have someone use a component from its page alone.
