# A structural rule keeps being broken

Structure held only by review erodes, since each exception looks reasonable alone. Turn the few rules that matter into checks that run in the build, called **fitness functions** when they guard an architectural quality. The same technique serves modules in one deployable and services in one repository.

A rule can be enforced once it can be answered yes or no, or compared with a limit:

| Vague | Checkable |
| --- | --- |
| "Billing should be decoupled" | No code outside `billing/api` is imported by other modules |
| "Respect the layers" | `domain` imports nothing from `web` or `storage` |
| "No spaghetti" | The module graph has no cycles |
| "Services own their data" | Only the `orders` role can write tables in schema `orders` |
| "Keep services small" | Probably not a useful rule. Ask what harm it prevents |

## Choose where to enforce it

1. **Make it impossible,** with visibility rules of the language or build tool, separate packages, or database permissions. This is best, because nothing has to be remembered.
2. **Check statically** with the dependency tool the repository already has, or a short test that parses imports. Do not add a framework for one rule.
3. **Check at run time** what cannot be seen in imports: tables reached through SQL text, a queue named in configuration, a service call built from a string, reflection. Use the resource's own access control, or compare observed calls with an approved list.
4. **Schedule a human review** for judgment, such as whether a boundary still matches the business.

An import check gives false confidence when modules meet through a shared database. A test of table access or separate credentials covers that route.

## Introducing a check to code that already breaks it

Failing the build on 400 existing violations gets the check removed. Record the present violations as a baseline, fail only on new ones, and reduce the baseline as code is touched. For a numeric limit, set it at the current value and tighten it. Check that the baseline can only shrink, or people will add to it, and that it covers only the rule being introduced.

Structure, data, security and operations change in different ways, so give each that matters its own check; passing import rules says nothing about who can read a table.

Order by value. Start with cycles between modules and with access to another module's internals or tables. They are cheap to check, and they are what makes later separation impossible. Copy no list of metrics. Complexity and coupling scores are useful for finding places to look, but poor as targets on their own.

A cycle often means that a responsibility sits on the wrong side or that two modules are really one. Move it, merge them or invert one dependency: the module that makes the call declares the interface it needs, and the other implements it. Re-exporting through a public interface keeps the cycle, and so does an interface that still leaves each module importing the other. Inversion removes the build cycle only: calls can still go round at run time. Keep the domain core free of dependencies on delivery and storage code, with few layers between.

## Keep it honest

The checks are there to help authors, not to score them.

- The failure message names the rule, the reason and the acceptable alternative: "orders may not import billing internals; call `billing.api`, because billing is released separately."
- Point to the recorded decision, so removing the check is recognized as reversing the decision.
- An exception is listed in the code with a reason, and an expiry if possible.
- When a check blocks good changes repeatedly, revisit the rule. A boundary with a growing exception list may be in the wrong place.
- Keep the set small and fast. A check that takes twenty minutes or fails at random will be bypassed.

Run some checks on each build and others in production. Check qualities together when one can break another, such as a saved response and the rule on who may see it. Some qualities need a different trigger: load limits on a schedule or before release, recovery by a planned drill or fault injection, licenses when dependencies change. A legal or manual review can be one of the checks. Compatibility of a published interface needs a comparison of contracts, which is an interface question and not a dependency rule.

After data has been divided between services, constraints the database used to guarantee may need a scheduled comparison, for example orders that refer to customers who no longer exist. That detects damage; it does not prevent it.

If the project has no build pipeline, a test in the existing suite or a pre-merge script is a workable start.

Verify by adding a deliberate violation on a branch, including one that avoids the obvious route, such as raw SQL. Confirm that the build fails with a message a newcomer could act on, then remove it.
