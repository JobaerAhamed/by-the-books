# Should this be a mutex or a channel?

Guard shared state with a mutex. Use a channel to hand ownership of data to another goroutine or to coordinate progress. State forced behind channels tends to become more code with new deadlocks. Better than either is data that only one goroutine touches.

| Tool | Use | Care |
| --- | --- | --- |
| `sync.Mutex` | Guard fields, declared beside them | Not reentrant |
| `sync.RWMutex` | Read-heavy contention | Helps only when measured |
| `sync.WaitGroup` | Wait for a set to finish | Carries no errors |
| `sync.Once` | One-time setup | Later `Do` calls never run, even with another function or after a panic; `Do` inside its own `Do` deadlocks |
| `sync.Cond` | Many waiters on a condition | Recheck in a loop after `Wait`. `Signal` wakes one, `Broadcast` all. A channel is often simpler |
| `sync.Pool` | Short-lived objects that show in a profile | Items may vanish; assume nothing, reset, keep sizes uniform |
| `sync/atomic` | One flag or counter | Two atomics are not one atomic step; use a lock for more |

## Locks

Lock, then `defer mu.Unlock()`, so early returns and panics release it. Keep the critical section short; if a deferred unlock would span slow I/O, move the I/O out. The lock must cover the whole operation: check and then act inside one critical section. A map is unsafe for concurrent use when any goroutine writes; the runtime may end the program, and `recover` will not catch it. Copying a slice or map header under a lock does not protect the contents, so clone while holding it. A struct with a mutex must not be copied; a value receiver does so silently and `go vet` reports it. A `String` method that takes the lock deadlocks when the locked code formats the value.

A data race is unsynchronized access with a write. A race condition is different: the result depends on timing, and it can survive locking every access.

## Channels

One owner per channel: the goroutine that creates it sends, and closes it after the last send. Consumers get a receive-only type. With several senders, a coordinator closes after all have finished.

- Send on a closed channel, or close twice or close nil: panic.
- Receive from a closed channel: values still in the buffer come first, then the zero value at once and forever, so use `v, ok`.
- Send or receive on nil: blocks forever, which usefully disables a `select` case.
- `select` with several ready cases picks one at random. With `default` it never waits; with no cases it blocks forever.

Unbuffered channels synchronize the two sides. A buffer is a bounded queue whose size you can justify, such as the worker count. It smooths bursts and does not repair a consumer that is too slow; a full one should push back on the producer. Use `chan struct{}` for a bare signal.

## Pipelines and fan-out

Each stage takes a receive-only channel and a context, returns a receive-only channel and closes it on exit. Passing one element at a time keeps memory flat and lets stages overlap; batching suits work that needs the whole set. Select on cancellation around every send and receive, including receives from a channel you do not own:

```go
for {
	select {
	case <-ctx.Done():
		return
	case v, ok := <-in:
		if !ok {
			return
		}
		select {
		case out <- transform(v):
		case <-ctx.Done():
			return
		}
	}
}
```

Fan out only a stage that is measurably slow and whose items are independent of order. Run a bounded number of copies, and close the merged output after a `WaitGroup` shows all are done. Merging scrambles order; carry a sequence number or stay sequential.

Less common needs: read a channel of channels one at a time to keep order; send each value to two consumers, where a buffer that fills must slow the producer, and not where both sends must happen or neither, since two sends are not atomic; combine done signals that offer only a channel, else cancel one shared context. Often a results slice filled by index, awaited with an error group, is clearer than any of these. Write helpers for these shapes only where they repeat.

In existing code, do not convert working channel code to locks or the reverse for style. Change it where you find a leak, a race or a bug you can reproduce.

**Verify.** `go test -race` over tests that drive the contention, closing cancellation midway with a bounded wait for every stage, and check that an early error neither deadlocks nor leaks. The detector sees only paths that run.
