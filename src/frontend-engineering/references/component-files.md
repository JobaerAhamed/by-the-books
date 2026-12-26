# How components and their files should be laid out and named

Follow what the repository already does. Where it has no rule, pick one and apply it everywhere: how components are exported, where helpers live, how files and props are named. No style clearly wins, so the value is that a reader stops having to guess. Do not restyle code outside the task.

## Cutting a component

Split a large component where a part has its own name in the product and could change alone: a post becomes header, content and footer, composed by a parent. Judge the size by four things together: reuse, readability, testability and rendering cost. A split that needs ten props threaded through, or that readers must open three files to follow, has gone too far.

## Inside a file

- Name every component. Anonymous default exports show as unnamed entries in stack traces and developer tools.
- Put helpers that need nothing from the component's scope above it, taking inputs as arguments. They can be tested directly and are not recreated per render.
- Where markup repeats with different data, such as navigation entries or filters, map over a configuration array, so a new entry is one line. Stop when entries need their own conditions and the configuration turns into a small programming language.
- Give a long rendered list its own component. The parent reads as layout, and the list is the natural place for keys and empty states.
- Where the framework offers two component styles, such as classes and functions, write new ones in the style the project uses.

## Folders and imports

A folder per component, holding its styles and tests, lets it move or be deleted as one unit. Path aliases (`@/features/cart`) avoid long relative chains that break on every move. Confirm the alias resolves in the bundler, type checker and test runner, since each may need its own setting. An index file per folder shortens imports, but files that re-export large trees can pull unused code into a bundle and slow tooling.

## Markup hygiene

Delete inline styles that duplicate the stylesheet, commented-out blocks (version control keeps them) and wrapper elements that exist for no layout or meaning. Use the element that means the thing: a button, a list, a heading, a nav. Name classes by purpose (`login`, `sidebar`), not by look or position (`blue`, `right`), since looks change and the name then lies. Before removing a wrapper, check for selectors, tests and scripts that target it.

**Verify.** A newcomer can find the component for a piece of the screen from its name. Rendered output and tests are unchanged by a pure reorganisation, and the bundle report shows no growth from new index files.
