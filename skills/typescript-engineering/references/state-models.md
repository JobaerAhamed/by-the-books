# How do the types stop a state that should not be possible?

Make each state its own object shape with a shared tag, so that a forbidden combination has no type. Optional fields and boolean flags describe far more states than the program has.

`{ loading: boolean; error?: Error; data?: Order }` admits loading with an error, and neither data nor error after loading. Each reader then guesses.

```ts
type Order =
  | { status: "draft"; lines: Line[] }
  | { status: "paid"; lines: Line[]; payment: Payment }
  | { status: "shipped"; lines: Line[]; payment: Payment; tracking: string }
  | { status: "cancelled"; lines: Line[]; payment: Payment | null };
```

`payment: Payment | null` on the cancelled shape makes each constructor answer the question. `payment?: Payment` lets one forget it. Keep `| null` where the value is used, not inside the `Payment` alias.

## Make a new state break the build

```ts
function assertNever(value: never): never {
  throw new Error(`unhandled: ${JSON.stringify(value)}`);
}
```

Call it in the `default` of each deciding `switch`. A missing case fails to compile, and the throw covers a value that arrived from outside. A `default` that returns something reasonable defeats both. Where the value may hold private data, put only the tag in the message. For lookups, `Record<Order["status"], Label>` demands an entry per state.

## Transitions take the state they need

```ts
type Paid = Extract<Order, { status: "paid" }>;
type Shipped = Extract<Order, { status: "shipped" }>;

function ship(order: Paid, tracking: string): Shipped {
  return { status: "shipped", lines: order.lines, payment: order.payment, tracking };
}
```

`Partial<Order>` as an update argument allows `{ status: "shipped" }` alone. Give each operation its own argument type. Build the result from named fields, since `{ ...order, status }` carries leftovers at run time.

The signature proves what this code was handed, not that the stored row is still paid. The write still needs a condition on the current status or version.

## Smaller shapes of the same problem

- **One of two fields.** `A | B` is inclusive: an object with both can be accepted. A tag narrows, but a value held in a variable may still carry the other side. Mark the other side's fields `?: never`.
- **Fields present together.** Put them in one object that is wholly there or `null`.
- **Same primitive, different meaning.** Where a mix-up costs something, brand it and create it in one checking function:

```ts
type Cents = number & { readonly __brand: "Cents" };
function cents(n: number): Cents {
  if (!Number.isSafeInteger(n)) throw new RangeError("not whole cents");
  return n as Cents;
}
```

The brand exists only at compile time, so outside data still passes through the function. Arithmetic returns a plain `number`. Where nothing can be confused, a good parameter name is enough.

- **Several parameters of one type.** `resize(800, 600)` compiles swapped. Take an object.
- **Open strings.** A finite set is a union of literals. A string index signature accepts a misspelled state as a new entry.

## Where types stop

Types cannot say that lines sum to the total or that an end follows a start. Check such rules in the one function that creates the value, and test them at run time. When a type needs so much machinery that its errors cannot be read, use a simpler one and a run-time check.

## In existing code

Model new features this way. In old code, do not rewrite a widely read record at once. Add the union beside it, convert at one boundary and move readers over, starting with the code that already has `if` chains over the flags. Count the stored rows that match no variant before you rely on the model.

**Verify.** For each forbidden combination write an assignment under `// @ts-expect-error` in a type-checked file, one illegal thing per line. Add a temporary state and compile: every deciding branch fails.
