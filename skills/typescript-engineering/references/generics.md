# Does this need a type parameter, and why does inference give the wrong type?

A type parameter earns its place only when it relates two things: two arguments, an argument and the return, or a field and a method. One that appears once can be replaced by its constraint or `unknown`. Application code needs little of this; reach for it when callers gain inference or lose casts.

```ts
function get<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }   // earns it
function log<T extends Error>(e: T): void {}      // write (e: Error)
declare function load<T>(url: string): T;         // a cast the caller writes
```

For `load`, return `unknown`, or take a parser and infer from it: `load<T>(url: string, parse: (x: unknown) => T): Promise<T>`.

## Where inference comes from

The compiler infers from the arguments that mention the parameter. When it picks the wrong one, control the site instead of asking callers to write type arguments.

- **One argument should lead.** Wrap the others in `NoInfer<T>` (5.4):

```ts
declare function machine<S extends string>(c: { states: S[]; initial: NoInfer<S> }): void;
machine({ states: ["idle", "busy"], initial: "idel" });   // error, not a new state
```

- **Literals are widening.** A `const T` parameter (5.0) keeps them without `as const` at each call. It applies to values written in the call, not to a variable declared earlier.
- **Callback parameters come out `unknown`.** The producer of the type must be readable before the consumer. Put it first, or annotate the producer's return.
- **Type arguments are all or nothing.** Passing one explicitly means the others are not inferred: they take their defaults, or the call fails. Where a caller must name one type and infer the rest, split into two calls, `route<User>()("/users/:id", handler)`, or pass a value that carries the type.

## Overloads or a conditional type

Separate overloads do not accept a union: `string | number` matches neither a `string` nor a `number` signature. Order matters, and the error reports the last one. A union parameter is better when the return type does not change. When it does, a conditional return handles the union in one declaration, but the body often cannot be checked against it and needs a cast. Keep overloads for a few unrelated shapes that each deserve documentation.

A conditional type over a bare parameter is applied to each union member, and `never` in gives `never` out. Wrap both sides, `[T] extends [U]`, to judge the union as one.

## When to stop

Stop when any of these is true:

- The error a wrong call produces does not say what to change.
- Hovering the result shows an unreadable tower of helper types.
- Recursion or a product of template literal unions makes the editor stall.
- Only one call site exists.

Then write two plain functions, or a simpler type with one documented assertion inside. An imprecise type that is true beats a clever one that is wrong in a corner, because callers believe it.

## In existing code

Changing a published generic breaks callers, including those who passed type arguments explicitly, since adding or reordering parameters shifts them. Add new parameters last, with a default.

**Verify.** Write the ordinary call without any annotation and read the inferred result. Write the likeliest mistake under `// @ts-expect-error`. Then call with a union, `never` and `any`, and confirm none produces a surprise you would not accept.
