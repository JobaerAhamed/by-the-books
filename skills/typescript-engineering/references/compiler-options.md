# Which compiler settings should be on, and why did the same code check differently somewhere else?

Start with `strict`, add `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`, and keep them in the configuration file that builds, editors and CI all read. Write `strict` out even where it is the default: it defaults to on from TypeScript 6.0 and off before, so a missing key means two different things.

```jsonc
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "verbatimModuleSyntax": true,
    "erasableSyntaxOnly": true,   // 5.8 or later
    "types": []                   // list the global packages you use
  }
}
```

Read the effective settings with `tsc --showConfig`, and check which configuration each command loads. A repository often has one for the app, one for tests and one the bundler reads.

## What the two extra checks catch

Neither is part of `strict`.

- **Indexed access.** `items[5]` and `byName["x"]` become `T | undefined`. A `Record` with a closed set of keys is unaffected. Handle the miss where it happens. A `!` on each new error throws the check away.
- **Exact optional.** `note?: string` then means absent or a string, and `{ note: undefined }` is rejected. That difference matters when code tests `"note" in patch` or spreads a patch over stored data. Where explicit `undefined` is a real input, write `note?: string | undefined`.

## Module settings follow who loads the output

| The code is | `module` | What it means |
| --- | --- | --- |
| Run directly by a server runtime, or published for one | `nodenext` | Resolution matches the runtime, so ESM relative imports need extensions |
| Always passed through a bundler | `preserve` or `esnext`, with `moduleResolution: "bundler"` | Extensionless imports are allowed, and the output may not run unbundled |

`verbatimModuleSyntax` keeps imports and exports as written, so a type must be imported with `import type`. Without it the compiler drops imports that are only used as types, along with any side effect the module had.

From 6.0, `types` defaults to `[]`, so "cannot find name" for a runtime global after an upgrade means the package needs listing. Older versions load every global declaration package they can find.

## Only syntax that can be deleted

`erasableSyntaxOnly` rejects `enum`, `const enum`, namespaces holding values and constructor parameter properties. These emit code, and tools that only strip types fail on them. Node runs `.ts` files that way by default from 22.18 and 23.6, ignores this configuration file and does no type checking. Use a union of string literals, an ES module and a declared field.

In a codebase full of enums, leave the option off unless something needs to strip types. The conversion is a behaviour change wherever numeric values are stored or sent.

## Turning a flag on in old code

New packages get the full set on day one. In existing code, do not flip a flag and silence the result with casts.

1. Run the check once with the flag to count errors per folder: `tsc --noEmit --noUncheckedIndexedAccess`.
2. Fix and switch on package by package. Inside one program a flag applies to every file it reaches, so a stricter folder needs its own project or a recorded list of failures that may only shrink.
3. Turn on one flag per change. Start with null checks, then implicit `any`, then the rest.

If the errors cannot be paid down now, say which checks are off and what the types therefore do not promise.

**Verify.** Add `const x: string = [""][1];` to each package: the official check command, the one that blocks a merge, fails. `tsc --showConfig` shows the three checks on for every configuration that compiles shipped code.
