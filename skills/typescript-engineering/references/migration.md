# How should a JavaScript codebase move to TypeScript?

Convert the modules that import nothing else from the project first, then work up toward their importers, keeping it buildable and shippable after every batch.

1. **Make both languages build together.** Set `allowJs` and get the build, tests and editor working before renaming any file. `// @ts-check` checks chosen JavaScript files; `checkJs` checks them all. TypeScript 7 also reads fewer old JSDoc forms in JavaScript (`@enum`, closure-style function types), so expect errors there.
2. **Be strict in what you write.** `strict` applies to the whole program, and from 6.0 it is on by default. A project that cannot pass it yet has to say `"strict": false`, record that as debt and keep new files clean by review and lint.
3. **Type the edges you do not own.** Install declarations for third-party modules. Where none exist, declare the parts you use with real types. A bare `declare module "x";` only silences the error: everything imported through it is `any`.
4. **Convert your own modules, dependencies first.** Shared data shapes and utilities go early. A module converted before what it imports often needs its types redone. Take the order from the import graph and convert a cycle as one step. If a cycle is too large, break it in a separate change first, since moving imports can change initialization order.
5. **Do not refactor on the way.** A rename plus annotations should leave behaviour unchanged. That holds if the module format, class field behaviour and strict mode stay the same and no import is dropped. Sloppy-mode code can behave differently when compiled as strict, and an import used only for types is removed with its side effects unless the settings keep imports as written. Record the design problems the types reveal and fix them separately.
6. **Tighten, then finish.** While `noImplicitAny` is off, a converted file can pass with much of it unchecked, so the migration is not done until it is on. Plan `strictNullChecks` and the index-access checks as their own steps, because they surface many errors at once.

## A loose type is an acceptable stage and a cast is not

A rough type that admits `unknown` can be tightened later. A precise type that is wrong is worse, because readers and the compiler both trust it. Do not clear errors with `as`: an assertion left from a migration reads as a fact ever after. Where time runs out, `// @ts-expect-error` with a reason reports itself once the problem is fixed.

Parse data from outside as each boundary is converted. Annotating a response type adds no safety, and it hides that none exists.

## Keep the gain from leaking

Record the JavaScript files that remain and the explicit `any` and suppression comments, by file. Fail the merge check if a JavaScript file is added or a converted file gains one outside the list. A new conversion may record some, to be paid down before the work is called done.

## When to change the order

- A module about to change heavily is typed first, with temporary declarations for what it imports.
- A small project converts in one change.
- Code due for deletion stays JavaScript.
- A published library also checks its emitted declarations from a consumer project before release.

**Verify.** The build and tests pass after each batch, the count of JavaScript files only falls, converted files gain no unrecorded `any`, and a compile with `noImplicitAny` and `strictNullChecks` on reports no errors before the work is declared finished.
