# The compiler accepted a bad value, or an escape hatch looks like the only way out

Do not use unchecked `as` or `!`. Narrow, parse or fix the model, and where an assertion is truly needed put it on the smallest expression inside a function whose signature is true, with a comment saying what guarantees it.

## When the checker rejects code you believe

1. Assume it found something. Construct the value it worries about.
2. Restructure so it can follow: hold a repeated lookup in a `const`, return early, narrow on a tag. Narrowing is lost inside a callback for a `let` that is reassigned, and for a mutable property.
3. Fix the model. Two optional fields that are really two states need a union.
4. Use `satisfies` to check a value without widening its inferred type.
5. Only then assert.

`for (const k in obj)` and `Object.keys` give `string` because an object may hold keys its type does not list. Use `Object.entries`, a `Map` or a declared list of keys.

## What each hatch costs

| Form | Effect |
| --- | --- |
| `x as T` | Skips the check for any plausible conversion. `{} as User` compiles with every field missing |
| `x as unknown as T` | Skips even plausibility |
| `x!` | Claims non-null and does nothing at run time |
| `any` | Spreads to everything read from it, so callers lose checking without seeing why |
| `(x): x is T` | The body is trusted, not checked |
| `load<T>(): T` | A cast the caller writes without knowing |
| `// @ts-ignore` | Hides any error on the line, forever |
| `// @ts-expect-error` | Same, but reports itself once the error is gone |

Allowed: `as const`, which only narrows, and `// @ts-expect-error` with a reason. For a value of unknown shape say `unknown`. Where `any` is unavoidable in a constraint, keep it narrow (`(...args: any[]) => any`) and do not return it.

## How a bad value got past

Look for the hole before adding types.

- **Settings.** Null checks or implicit-`any` checks off in the configuration that builds, or unchecked index access.
- **`any` from outside.** `JSON.parse`, a response body, an untyped package, `Record<string, any>`. `Array.isArray` on an `unknown` also yields `any[]`.
- **Wider object.** Extra properties are reported only in a literal written directly against the type. A variable or a spread carries them through.
- **Mutation.** A narrowed property stays narrowed after a call that deletes it. Copy it into a `const` first. `readonly` is shallow, and a readonly object is assignable to a mutable type.
- **Method parameters** are checked loosely even under `strict`: an override that accepts less than its parent compiles. Declare a callback as a property, `handle: (e: Event) => void`, to have it checked.
- **Numeric enums** accept any `number` variable.
- **Wrong declarations.** A `.d.ts` that misdescribes a library is believed. A loose honest type does less harm than a precise false one.
- **Code that never ran the checker.** Bundlers and test runners often strip types without reading them.

`catch` gives `unknown` under `strict`. Narrow before reading `.message`. An `async` callback passed to `forEach` is not awaited and its rejection goes unhandled, which the types accept. Use a loop or `Promise.all`.

## Enforce this with lint rules

Turn on lint rules, with type information, that reject explicit `any`, unsafe use of an `any` value, non-null assertions, unchecked assertions, unhandled promises and suppression comments without a reason. Review alone does not hold this.

In existing code, record each current violation by file and rule in a baseline that may only shrink. New files get the full rules. A plain count lets one removal pay for a new hole. Remove escapes first from code that handles identity, money and outside input.

**Verify.** Add an `any`, a `!` and an `as User` to a scratch change and confirm the merge check fails on each. Run the type check with the command the merge depends on, not the bundler's.
