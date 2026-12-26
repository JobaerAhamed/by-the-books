# Why do stored values come back changed, missing or NULL, and why does the pool stall?

Scan into types that can hold what the column can, keep a sample of what each release wrote, and give every query a context and a bounded pool.

## database/sql

- A NULL column fails to scan into a plain `string` or `int`. Use `sql.Null[T]` (Go 1.22), a `sql.NullString` and friends, or a pointer. If NULL means nothing to the domain, forbid it in the schema.
- `sql.Open` may not connect. Call `PingContext` at startup.
- After a row loop, check `rows.Err()`, or a broken connection looks like the end of the results. Close rows, or the connection stays taken.
- Use the `Context` forms. A server request context has no deadline by default, so add one, or waiting for a connection is unbounded.
- A transaction from `BeginTx` is rolled back when its context is cancelled, and `Commit` then fails. `defer tx.Rollback()` covers early returns. Inside the transaction, query through `tx`: a call on `db` takes a second connection and can deadlock a full pool.

## Pool settings

Open connections are unlimited by default. Take the store's limit, subtract other clients and operator headroom, divide by the most instances that can run at once, rollouts included, and round down. A limit of 200, with 40 held back and 8 instances at peak, leaves 20 each. If less than one is left, reduce instances or add capacity, because `SetMaxOpenConns(0)` removes the cap. That result is a ceiling; load test whether fewer serves as well.

Idle connections default to 2, so set `SetMaxIdleConns` near what is reused. Set `SetConnMaxLifetime` in minutes, so connections follow failovers. Watch `db.Stats().WaitCount` and `WaitDuration`.

## JSON kept and read back

Check whether the code imports `encoding/json` or `encoding/json/v2` (standard from Go 1.27); defaults differ. With `encoding/json`:

- A nil slice or map is written as `null`, an empty one as `[]` or `{}`. A byte slice is base64 text, `""` when empty but non-nil.
- `omitempty` drops false, 0, "", nil and empty slices and maps, so it erases a meaningful 0, and a reader with a non-zero default changes the value. It never drops a struct, so a zero `time.Time` is written as year 1; `omitzero` (Go 1.24) drops it. A pointer separates absent from zero.
- A number decoded into `any` becomes `float64`, exact only up to 2^53. Use typed fields or `Decoder.UseNumber`.
- Unknown fields are ignored, so an old instance that loads, edits and saves erases a newer field. Keep the raw members, update only your own keys, or hold new fields until old code is gone.
- Map keys are written sorted, and field names match case-insensitively on decode.
- Unexported fields are skipped silently, and an embedded type with `MarshalJSON` takes over the whole struct.
- Decoding into a used value keeps fields absent from the input, so a variable reused in a loop carries one record into the next.

Version 2 writes nil slices and maps as empty, matches names case-sensitively, rejects duplicate names, redefines `omitempty` around empty JSON values and does not promise map key order. Moving stored data to it needs old rows to load and any hash or byte comparison rechecked. Compatibility options restore v1 behavior.

## Time and enums

`==` on `time.Time` also compares location and the monotonic reading, so use `Equal`. A store may keep less than nanosecond precision, and some round where others truncate, so use test values it holds exactly. Write stored enum numbers explicitly, not with `iota`.

In existing data, changing `null` to `[]` or a field's type changes what readers receive. Make readers accept both first.

**Verify.** Decode sample documents from each released version in a test. Round-trip a nil slice, a zero time, an integer above 2^53 and an unknown field, and compare bytes and values. Scan a row with NULLs.
