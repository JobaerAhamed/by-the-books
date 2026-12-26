# How do I add an endpoint, a query or a background job?

Work from the inside out: the type and its rule, then the store method, then the handler, then the test through the handler. Copy the shape of the nearest existing feature, unless it has one of the faults in the last-look list.

## A read from the database

```go
rows, err := s.db.QueryContext(ctx,
	`SELECT id, note FROM orders WHERE customer_id = $1 ORDER BY id`, customer)
if err != nil {
	return nil, fmt.Errorf("orders of customer %d: %w", customer, err)
}
defer rows.Close()
orders := []Order{} // encodes as [], a nil slice would be null
for rows.Next() {
	var o Order
	var note sql.NullString // the column allows NULL
	if err := rows.Scan(&o.ID, &note); err != nil {
		return nil, fmt.Errorf("scan order: %w", err)
	}
	o.Note = note.String
	orders = append(orders, o)
}
if err := rows.Err(); err != nil { // the loop also ends on a lost connection
	return nil, fmt.Errorf("orders of customer %d: %w", customer, err)
}
return orders, nil
```

A single row that is missing becomes the domain's own `ErrNotFound`, so no caller matches `sql.ErrNoRows`. Read the schema for columns that allow NULL. List the columns, state an order, and give a list that can grow a limit.

## A write in several steps

```go
tx, err := s.db.BeginTx(ctx, nil)
if err != nil {
	return fmt.Errorf("ship order %d: %w", id, err)
}
defer tx.Rollback() // does nothing after Commit

var status string
err = tx.QueryRowContext(ctx, `SELECT status FROM orders WHERE id = $1 FOR UPDATE`, id).Scan(&status)
switch {
case errors.Is(err, sql.ErrNoRows):
	return ErrNotFound
case err != nil:
	return fmt.Errorf("ship order %d: %w", id, err)
case status == "shipped":
	return ErrShipped
}
// Every further statement goes through tx, never s.db. Then:
if err := tx.Commit(); err != nil {
	return fmt.Errorf("ship order %d: %w", id, err)
}
return nil
```

Decide what a second call and a missing row mean before writing the update. An `UPDATE` that matches nothing is not an error in Go, so lock and look first, or check `RowsAffected`.

## Many calls at once

```go
// Each calls do for every item, at most limit at a time. The first failure
// cancels the rest and is returned once all of them have stopped.
func Each[T any](ctx context.Context, limit int, items []T, do func(context.Context, int, T) error) error {
	ctx, cancel := context.WithCancelCause(ctx)
	defer cancel(nil)
	slots := make(chan struct{}, limit)
	var wg sync.WaitGroup
	for i, item := range items {
		select {
		case <-ctx.Done():
		case slots <- struct{}{}:
			wg.Go(func() { // go 1.25
				defer func() { <-slots }()
				if err := do(ctx, i, item); err != nil {
					cancel(err) // only the first cause is kept
				}
			})
			continue
		}
		break
	}
	wg.Wait()
	return context.Cause(ctx)
}
```

If the project already uses an error group with a limit, use that. Write results by index into a slice made beforehand, which needs no lock and keeps the order. Name the failing item in the error, and return the first real cause, not the "context canceled" of the others it stopped.

An outgoing call: build the request with the context, use the shared client, close the body, treat any unexpected status as an error, and read through `io.LimitReader`.

## A background job

Write a type that owns its goroutine: the constructor starts it, `Close` stops it, hands over what is still waiting, waits for it to end and returns the last error. Decide and document what a call after `Close` does (an error, never a panic or a hang), that `Close` may be called twice, and where a failure between two calls is reported. Do not keep writing into a slice after passing it on: start a new one.

## The test

Test through the published surface: the handler with a fake store, the store against a real database, the job with `testing/synctest` (go 1.25) in place of sleeping. Add the missing row, the second call, the failure in the middle and the cancelled context.

**Verify.** `go vet` and `go test -race` pass. Cancel the context midway: the call returns soon and no goroutine is left. The last-look list finds nothing.
