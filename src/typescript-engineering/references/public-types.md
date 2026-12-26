# What should a library or shared package publish, and how are its types tested?

Publish a small set of named types through declared entry points, write the types of exports explicitly, and test them as a consumer sees them: from the built package, outside its source tree. Inside the repository, path aliases and shared settings hide mistakes.

## The surface

- **Explicit export types.** Inference writes internal classes and local shapes into the declaration files, and changing them becomes a breaking change.
- **Export every type a signature mentions,** so callers can name a parameter or a result.
- **List entry points** in the package's `exports`, and put the `types` condition first. Conditions match in order, so a declaration file lying beside an earlier match wins over the one you named.
- **Types your declarations import are runtime dependencies** for this purpose. A declaration package left in `devDependencies` compiles for you and fails for the consumer.
- **Classes with `private` or `#` fields are matched by identity.** Two installed copies of the package then give two incompatible types. Publish an interface where any conforming object should do.

`isolatedDeclarations` (5.5, with `declaration` or `composite`) rejects exports whose type cannot be read from the file alone. It asks for a written type wherever the expression does not show it, as with most function returns, while `export const limit = 10` still passes. Other tools can then emit declarations without a full type check. Turn it on for packages; applications rarely gain.

## Consumer fixture

Build, pack, and install the archive into a small project that has its own configuration: full `strict`, `skipLibCheck` off, and each module resolution you support (`nodenext` and `bundler` differ on extensions). Type-check ordinary usage there. Run it under the oldest and newest compiler you claim.

## Type tests

Needed for generic or computed types that callers depend on: typed clients, route or event maps. Plain data types that every use already checks need none.

Running tests may check nothing, because many runners strip types. Confirm that a compiler run with checking on includes the test files.

Use an established type assertion tool. Home-made equality helpers tend to accept `any` and miss optional or readonly differences. The least you need on a result that could degrade:

```ts
type IsAny<T> = 0 extends 1 & T ? true : false;
const notAny: IsAny<ReturnType<typeof client.getUser>> = false;
```

Assert exact equality for a type you publish, assignability when callers only pass the value on. An assignability check still passes once the type has collapsed to `any`.

Cover:

- a normal call without annotations, with the inferred result asserted
- the likeliest misuse, under `// @ts-expect-error`
- inferred callback parameters and `this`
- a union, `never`, an empty object and a readonly array into each generic

The marker accepts any error on the line, a typo included. Keep the line minimal and remove the marker once to read the message.

## What counts as breaking

A new required property in an input, a narrowed parameter, a widened return and a new member of an exported union (it breaks exhaustive switches) can all fail a consumer's build with no runtime change. State the versioning policy for types, and compare the emitted declarations of two releases when reviewing one.

## A package inside one repository

The same surface rules apply between teams: named entry points, no imports of internal paths, a lint rule that enforces it. Skip the version matrix. Keep one consumer type-check, which CI must run when the package changes.

**Verify.** Replace one exported return type with `any` and run the type tests: they fail. Install the packed archive in the fixture with `skipLibCheck` off: no errors, and an import of an unlisted internal path does not resolve.
