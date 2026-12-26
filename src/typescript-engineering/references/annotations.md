# Where should a type be written, and where should the compiler infer it?

Annotate what crosses a boundary and let the rest be inferred. Write parameter types and the return types of exported functions. Leave locals, destructured values and callback parameters whose type the call already supplies. A house style in the repository wins over all of this.

## Why the edges

An inferred export publishes whatever the body happens to return. Add an internal field to the object and every importer now sees it, can depend on it, and breaks when it goes. A declared return type also moves an error to the function that is wrong instead of a distant caller, and saves the compiler from working the type out again for each declaration that uses it.

```ts
export function loadSettings(raw: unknown): Settings {
  const parsed = parseSettings(raw);
  const retries = parsed.retries ?? 3;      // inferred is fine
  return { ...parsed, retries };
}
```

The annotation checks the value. It does not strip extra properties, so build outgoing objects from named fields.

Inference is better where the type is derived on purpose, such as a schema declaration, a builder or a component map. Annotating those throws away the precision. Use `satisfies` to check them:

```ts
const limits = {
  upload: 25,
  export: "unlimited",
} satisfies Record<string, number | "unlimited">;

limits.upload.toFixed(0);   // still a number
```

## Everyday declarations

- **One literal per object.** `const q = {}; q.page = 1` does not type-check, and `{} as Query` hides whatever is still missing. Write all properties at once and add optional ones by spread:
  `const q = { page, ...(term !== undefined && { term }) };`
  A truthiness test would also drop `0` and `""`.
- **One type per variable.** A name that holds an id and later the record confuses readers and widens the type. Declare a second `const`.
- **`??`, not `||`,** for defaults: `||` replaces `0`, `false` and `""`.
- **`readonly` on arrays and objects you do not change.** The checker rejects writes through it, one level deep.
- **Accept loose, return exact.** A parameter may be `Iterable<string>` if you only iterate. A return should be one complete shape with no needless optional fields.
- **Let types flow.** `map`, `filter` and `reduce` carry element types. A loop that fills `{}` usually needs annotations; keep the loop for `await` or early exit, and type the accumulator. From 5.5, `filter(x => x !== null)` drops `null` from the type; `filter(Boolean)` does not.

## `interface` or `type`

Follow the repository. With no convention, use `interface` for object shapes: extending one is cheap for the compiler and its name shows in errors. Unions, tuples and mapped types need `type`. Two interfaces with one name merge silently, which is a feature for augmenting a library and a hazard anywhere else.

## Derive related types

Use `typeof`, `keyof`, indexed access, `Pick` and `Omit` so that one change reaches every dependent shape. Keep two declarations when the shapes only match today, such as a create request and a stored record. Deriving those couples the public contract to the table, and a new column can appear in the API.

## Comments and names

Do not restate a type in a comment; it drifts. Say what the type cannot: intent, units (`timeoutMs`, `priceMinorUnits`), and why an unusual choice was made.

## In existing code

Do not add annotations across a codebase for consistency. Add them where an exported type is leaking internals, where errors surface far from their cause, or where the check is slow on a specific function.

**Verify.** Add a temporary internal field to the value behind an exported function: importers cannot see it on the declared return type. Hover the exported values and confirm each type is one you would have written.
