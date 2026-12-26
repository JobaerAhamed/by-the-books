---
name: typescript-engineering
description: "Use this skill for any TypeScript work: before writing, changing or reviewing types or code, even a small function, and for any question about types, casts, unknown data, strictness, tsconfig, modules, declaration files, published types or slow checks. It covers modelling data, parsing at the edge, narrowing, generics and moving JavaScript over. Not for JavaScript without types."
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# TypeScript engineering

A type is a claim, and it is erased before the program runs. Make the claims true at the edges and the compiler does the rest. Look first at the compiler version and the effective settings (`tsc --showConfig`), then at the check that blocks a merge, because bundlers and test runners often strip types without reading them. Each arrow leads to the code, versions and exceptions its line leaves out. Before you answer or write code, open the one or two that match; skip them only for a quick question with little at stake.

**New code:** follow the defaults here. **Existing code:** keep its conventions unless they cause the problem, add no new escape, and tighten one setting or folder at a time.

## Rules that settle most arguments

1. **Outside data is `unknown` until one parser has read it.** Take the static type from the parser, so the two cannot drift.
2. **One shape per state.** A tagged union beats optional fields and flags, and an exhaustive check makes a new state fail the build.
3. **No unchecked `as`, `!` or `any`.** An error is usually right. Restructure or fix the model first.
4. **A narrower type removes nothing.** Build what you send or store field by field.
5. **Annotate the edges, infer the inside.** Exported functions say what they return.
6. **A simple type that is true beats a clever one** nobody can change.

## Everyday code

- **The type says one thing, the data another:** a cast on a response, a row or an environment variable promised it. Parse there and decide what a bad or unknown value does. → [boundary parsing](references/boundary-parsing.md)
- **A secret or an extra field got out:** spreads and variables carry extra properties past the checker. Name each outgoing field. → [boundary parsing](references/boundary-parsing.md)
- **Impossible combinations, or a case someone forgot:** union with a shared tag, `never` in the default branch, and operations that accept only the state they need. Stored state still needs a condition on the write. → [state models](references/state-models.md)
- **A type error is in the way:** construct the value it worries about, narrow, then fix the model. If you must assert, do it on the smallest expression with a reason. → [escapes](references/escapes.md)
- **Where to annotate, `interface` or `type`, building an object:** write parameter types and the return types of exported functions, and let the rest be inferred. → [annotations](references/annotations.md)
- **A generic, overloads or a conditional type:** a type parameter must relate two things. Stop when the error of a wrong call no longer says what to change. → [generics](references/generics.md)

## Project

- **Compiler settings:** `strict`, then `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`, and no `enum` or namespace where types are stripped. In old code turn on one flag per change, by package. → [compiler options](references/compiler-options.md)
- **A library or shared package:** named entry points, explicit export types, and types tested from the packed build, including that `any` fails the test. → [public types](references/public-types.md)
- **Slow check, build or editor:** find which one is slow. Version 7 is a native compiler, so an upgrade may beat tuning once your tools support it. → [check speed](references/check-speed.md)
- **Converting a JavaScript codebase:** dependencies first, shippable after each batch, no refactoring on the way, remaining files and escapes listed by name. → [migration](references/migration.md)

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

- Types are not access control or validation. A field typed as absent can still be sent, and a caller can send any value.
- Copy only permitted fields from a request into a write. Spreading the body lets the caller set `role`.
- Do not switch off a check, loosen a setting or drop the type check from CI to make a build pass without the owner's word.
- Leave rejected values out of parser errors when they may hold secrets.

## Finish

Run the type check that the merge depends on, not only the bundler, and say so. In a review, report unparsed input, escapes and states that cannot exist before style. For a type others rely on, add one correct call and one `// @ts-expect-error` misuse. Mention other problems without fixing them.
