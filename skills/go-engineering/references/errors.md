# Should this error be wrapped, logged, matched or turned into a panic?

Return it to the caller with the context the caller lacks, and expose the cause only if callers are meant to depend on it. `%w` is an interface decision: once a caller matches the inner error with `errors.Is` or `errors.As`, you cannot swap the library underneath without breaking them.

```go
var ErrNotFound = errors.New("order not found")

func (s *Store) Order(ctx context.Context, id string) (Order, error) {
	var o Order
	err := s.db.QueryRowContext(ctx, `SELECT id FROM orders WHERE id = $1`, id).Scan(&o.ID)
	switch {
	case errors.Is(err, sql.ErrNoRows):
		return Order{}, ErrNotFound // ours to promise
	case err != nil && ctx.Err() != nil:
		return Order{}, fmt.Errorf("read order %s: %w", id, ctx.Err())
	case err != nil:
		return Order{}, fmt.Errorf("read order %s: %v", id, err) // driver stays private
	}
	return o, nil
}
```

Use `%w` when the cause is part of the contract: your own sentinels and types, `context.Canceled` and `context.DeadlineExceeded` (callers need them to tell cancellation from failure), or an error from a reader the caller handed you.

## Sentinel or type

- A **sentinel** (`var ErrNotFound`) when the caller only needs to know which case it is.
- A **type** when the caller needs data, such as the offending field or a retry delay. Match it with `errors.As`, or from Go 1.26 `errors.AsType`.
- Neither when no caller will branch. Text is enough.

Once errors may be wrapped, `err == ErrX` and `err.(*MyErr)` miss. `errors.Join`, or several `%w` in one call (Go 1.20), keeps more than one cause.

In existing code, changing `%w` to `%v` breaks callers silently, because it still compiles. Search for `errors.Is`, `errors.As` and `==` on that cause first.

## Handle once

Either log the error or return it. Doing both gives one failure several log lines at different depths. Log where the request or job ends, where there is most context. When ignoring an error is deliberate, write `_ =` so a reader sees the choice.

Error strings start in lower case and have no final punctuation, because callers embed them. When the error is non-nil, treat other results as unusable unless documented otherwise, as `Read` is.

At the edge of a service, map known errors to a status and message. Log anything else in full and return a generic 500. After `http.Error`, `return`, or the handler carries on.

## Ways an error gets lost

- **Typed nil.** A function returning `error` that returns a nil `*MyErr` makes the success path look like a failure, because the interface holding that pointer is not nil. Declare the variable as `error` and return a literal `nil`.
- **Shadowing.** `x, err := f()` in an inner block makes a new `err`, and the outer one stays nil. Look here first when an error vanishes.
- **Close on write.** For a file you wrote, `Close` may be the first report of a failed write, and `defer f.Close()` discards it. Check it before declaring success. Data that must survive a crash also needs a checked `Sync`. For a file you only read, ignoring it is usually fine.

## Panics

Reserve them for broken invariants and failed startup. The standard HTTP server recovers a panic in the handler's own goroutine and closes the connection. A panic in a goroutine you started is not covered and ends the process. Where one job must not take down the rest, recover at the top of that goroutine, turn the panic into an error with its stack, and report it. Some failures, such as concurrent map writes, cannot be recovered.

**Verify.** A test asserts `err == nil` on the success path, matches each promised error with `errors.Is` or `errors.As` through one layer of wrapping, and one failing request produces one log entry.
