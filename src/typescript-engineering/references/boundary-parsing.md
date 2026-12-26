# The types say one thing and the data says another: how should outside data come in and go out?

Treat everything from outside as `unknown`, pass it through one parser where it enters, and take the static type from that parser. Types are erased, so an annotation or a cast on a response, a stored row, a queue message, an environment variable or a form is a promise that nothing keeps.

`JSON.parse` returns `any`, and so does `response.json()` under the DOM declarations. Both satisfy any annotation silently. Assign them to `unknown` at once.

## Take the type from one parser

Use the schema parser the project has, or propose one. Declare the shape once and infer the type from the declaration. A hand-written type beside a hand-written validator drifts the first time a field is added to only one. Without a library, the function itself is the source:

```ts
export function parseUser(input: unknown) {
  if (typeof input !== "object" || input === null) throw new Error("user: not an object");
  const { id, email } = input as Record<string, unknown>;
  if (typeof id !== "string") throw new Error("user.id: not a string");
  if (typeof email !== "string") throw new Error("user.email: not a string");
  return { id, email };
}
export type User = ReturnType<typeof parseUser>;
```

Where an API description or a database schema already exists, generate the types from it. Generated types still describe only what should arrive, so parse responses from systems that deploy separately from you.

## Decisions the parser makes

- **Unknown fields.** Drop them for data you read. Reject them where a misspelled field would be silently ignored, such as configuration.
- **Unknown variants.** A newer server will send a status you do not list. Return a failure for that item with its identifier, or map it to an explicit `unknown` variant. Failing a whole list over one row is usually worse.
- **Shape.** Return what the program wants: dates as dates, defaults filled, one naming convention. Callers then need no second round of checks. Accept loose input and return one complete shape.
- **Failure.** Say which field failed, without logging the rejected value when it may hold secrets.

Parse once. Inside the boundary, pass the parsed type and do not check again.

## Going out: build the object field by field

A narrower type removes nothing. This compiles and sends the password hash:

```ts
type PublicUser = { id: string; name: string };
declare const row: { id: string; name: string; passwordHash: string };

const body: PublicUser = row;               // accepted, hash still there
const copy: PublicUser = { ...row };        // also accepted
const safe: PublicUser = { id: row.id, name: row.name };
```

Extra properties are reported only for keys written in an object literal against the type. Variables and spreads pass. For anything sent, stored or logged, name each field, or run it through an output parser that drops unknown keys. Omitting with `...rest` leaks every column added later.

The same applies to input used as a write: `update({ ...body })` lets the caller set `role`. Copy the permitted fields.

## A type guard is also an unchecked assertion

The compiler believes the body of `(x): x is User` without checking it. A guard that tests one field and vouches for five is a cast. Derive guards from the parser, or test them with a case that lacks each field.

## In existing code

Where casts are everywhere, start with the boundary that has caused a failure or carries money, identity or permissions. Add the parser there and let its inferred type replace the hand-written one. A new parser on live data rejects things that used to pass, so first run it in report-only mode: log the failures, keep the old behaviour, then enforce once the log is quiet.

**Verify.** Feed the parser a missing field, a wrong type, an extra field and an unknown variant, and assert each result. Serialize an outgoing object built from a row with an added secret column and confirm the column is absent. Search for `as ` next to `json(`, `JSON.parse` and `process.env`.
