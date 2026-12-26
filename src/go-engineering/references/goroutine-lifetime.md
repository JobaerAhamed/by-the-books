# Who stops this goroutine, and how do you know it has stopped?

Every `go` statement needs three answers before it is written: who owns it, what bounds how many run, and who waits for it to finish. A goroutine cannot be killed from outside and a blocked one is not reclaimed in normal running, so a missing answer is a leak.

Keep exported functions synchronous and let the caller add concurrency. A function that starts work must also offer a way to stop it and wait for it.

```go
func fetchAll(ctx context.Context, ids []string) ([]Item, error) {
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()

	out := make([]Item, len(ids))
	sem := make(chan struct{}, 8) // bound
	var wg sync.WaitGroup
	var once sync.Once
	var firstErr error
launch:
	for i, id := range ids {
		select {
		case sem <- struct{}{}:
		case <-ctx.Done():
			break launch // start no more
		}
		wg.Go(func() { // Go 1.25
			defer func() { <-sem }()
			item, err := fetch(ctx, id)
			if err != nil {
				once.Do(func() { firstErr = err; cancel() })
				return
			}
			out[i] = item
		})
	}
	wg.Wait() // owner waits, on success and failure
	if firstErr == nil {
		firstErr = ctx.Err() // cancelled by the caller: out is partial
	}
	return out, firstErr
}
```

`errgroup` (module `golang.org/x/sync`) does the same with `WithContext` and `SetLimit`. Its cancellation stops only work that watches the context. Before Go 1.25, call `wg.Add` before the `go` statement, never inside the goroutine. A function given to `wg.Go` must not panic. In modules declaring a Go version below 1.22, loop variables are shared, so copy `i` and `id` first.

**Bound.** For CPU work, about `GOMAXPROCS` workers. For I/O, as many as the thing being called tolerates. Measure against the sequential version, which is sometimes faster.

**Errors.** Send each failure back to the owner, through a result struct or the group. A goroutine that only logs leaves its caller believing it succeeded.

## Cancellation and context

Give the loop of a long-lived worker a `select` with a `ctx.Done()` case. Everything it blocks on must honor the context too, or be closed. The common leak is a function that returns on timeout while its worker still tries to send: buffer that channel with one slot, or select on `ctx.Done()` around the send.

Pass `context.Context` as the first parameter and do not store it in a struct in ordinary code. Call every cancel function; cancelling a parent cancels everything derived from it. Context values are for request-scoped data that crosses layers, such as a trace id or the authenticated principal, keyed by an unexported type and immutable. An optional parameter or dependency passed with `WithValue` is invisible to the compiler.

A request's context is cancelled when its handler returns. Work that must outlive it needs its own owner and deadline. `context.WithoutCancel` (Go 1.21) keeps the values and drops both cancellation and deadline, so add a timeout, and track the goroutine so shutdown can wait. Work that must survive a crash belongs in a durable queue.

In existing code, find the `go` statements without an owner and fix those on request paths first: they grow with traffic.

## Telling whether it is stuck

A blocked goroutine raises no error. If its silence matters, give it a sign of life. Short request work needs a deadline instead.

A heartbeat can pulse per unit of work or on an interval. Emit it from the loop that does the work, since a separate ticker goroutine keeps pulsing while the worker is stuck. Use its own channel with a buffer of one and a non-blocking send, so a slow listener never stalls the worker. A per-unit pulse also gives tests a point to synchronize on.

A supervisor may cancel a silent worker and start another. That is safe only when the silence limit exceeds the slowest legitimate unit, the worker honors cancellation and has exited, replayed work is harmless or deduplicated, and restarts are limited with backoff and reported. If it will not exit, report that instead of starting a second. Where the platform already restarts unhealthy processes, a health signal is simpler. Supervision contains a hang and does not fix it.

**Verify.** A supervised worker told to stop pulsing is detected within the limit, the old one exits, output is not duplicated and the restart limit holds. Cancel midway and wait, with a deadline, for each goroutine to signal its exit. Compare goroutine counts before and after repeated calls. From Go 1.27 the `goroutineleak` profile in `runtime/pprof` reports goroutines blocked on primitives nothing can reach; it can miss some, so an empty profile is not proof.
