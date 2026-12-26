# Injection: user input shapes a query, command, template or expression

Ask what will interpret the text and with whose authority. Input read back from your own database is still user input if a user wrote it.

**Queries.** Bind values. Binding does not cover identifiers, direction, operators or grammar.

- Translate a sort column, direction, table or operator through a fixed lookup from allowed names to fragments your code owns, with a default. A pattern check on the name still permits columns you did not mean to expose, and sorting by a hidden column reveals its order.
- Bind each element of a list, or bind an array. An empty list needs its own branch.
- Escape wildcard characters if `%` typed by a user must be literal. Bound the page size.
- "The query builder handles it" fails at raw fragments, order clauses and identifier arguments. Search for those.
- Where filters may be objects, require scalars or translate a small declared operator set.

**User-composed filters.** Parse to a tree, permit listed fields, operators and depth, and generate the query from the tree. Add the tenant condition outside the user's part, in parentheses. `tenant = 1 AND a OR b` leaks every tenant.

**When arbitrary queries are the product.** An analyst console or an export tool exists to run the user's SQL. Lookups and parsers cannot make that safe, and rejecting keywords is easily bypassed. Move the boundary: a separate account limited to approved views, counting rights it inherits from roles and from grants to everyone, a replica, time and row limits enforced outside the session, since user SQL can often change session settings, no functions that reach files or the network or run with their owner's higher rights, and a record of who ran what. A read-only transaction alone still reads everything the account can.

**Commands.** Prefer a library call. Otherwise:

1. Pass an argument array and skip the shell. Quoting for a shell is fragile and differs by platform. Some systems route batch files through a shell anyway.
2. Fix the program's path in code.
3. Put the end-of-options marker before user values where the program honors it. Without it a file named `--output=/etc/x` is an option. Otherwise refuse a leading dash or prefix `./`.
4. Check values the program interprets itself. Remote addresses, format strings and filter expressions can run commands with no shell involved.
5. Set a timeout, output limit and minimal environment.

If a pipeline is unavoidable, keep the script constant and pass user values as positional arguments.

**Templates and expressions.** User text goes in as data for a fixed template. Compiling a template that contains user text lets it call whatever the engine exposes. For customer-authored templates use a language with no code execution and only listed variables. For formulas use a small evaluator with step limits, not the host language's evaluator. A user-supplied regular expression can take exponential time, so use a linear-time engine or a time limit.

**Quieter interpreters.** Line breaks in response headers, mail headers and log lines create new entries, so reject or encode them. Spreadsheet programs may treat a cell starting with `=`, `+`, `-`, `@` (full-width forms too), a tab, a carriage return or a line feed as a formula. Neutralize for human spreadsheet use and leave machine exports unaltered, since the prefix corrupts data.

**Least authority limits the miss.** The serving account should not own the schema or read unrelated tables.

**Verify** with an unlisted sort name (default or rejection), a value containing a quote (stored literally), a filter with an unbalanced `OR` (still one tenant) and a filename beginning with a dash. Then search the change for each remaining place a statement is assembled from strings.
