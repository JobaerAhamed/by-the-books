# Why does the service hang, drop requests on deploy or fall over under load?

Give every wait a limit, set the limits so the inner ones expire first, and on shutdown wait for work to finish. The zero `http.Server`, `http.DefaultClient` and `http.Get` have no overall timeout.

```go
srv := &http.Server{
	Addr:              addr,
	Handler:           handler,
	ReadHeaderTimeout: 5 * time.Second,
	ReadTimeout:       10 * time.Second,
	WriteTimeout:      15 * time.Second,
	IdleTimeout:       90 * time.Second,
}
```

`WriteTimeout` does **not** cancel the request context. The handler keeps working, its writes may appear to succeed into a buffer, and the client gets a broken connection. Set a handler deadline with `context.WithTimeout` in middleware, or use `http.TimeoutHandler`. Uploads and streams need their own limits: set them per request with `http.NewResponseController(w).SetReadDeadline` and `SetWriteDeadline` (Go 1.20). Behind a proxy, keep `IdleTimeout` longer than the proxy's idle reuse, so the proxy is the side that closes.

Cap bodies with `http.MaxBytesReader` before reading; reading past the limit returns `*http.MaxBytesError`, which maps to 413.

When a call fails, tell the causes apart. `errors.Is(err, context.DeadlineExceeded)` on the returned error means a time limit expired, which may be a child context's while the request context is still live. `r.Context().Err() == context.Canceled` usually means the client left, which is not a server fault.

## One budget

With a 30 second platform grace period:

| Limit | Value |
| --- | --- |
| Database call, including waiting for a connection | 3 s |
| Outbound call | 5 s |
| Handler context | 10 s |
| Server `WriteTimeout` | 15 s |
| Delay before shutdown, while routing catches up | 5 s |
| Drain | 20 s |

Drain exceeds `WriteTimeout`, delay plus drain leaves five seconds spare, and calls derive from the request context so the handler deadline caps them all.

## Shutdown

```go
ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
defer stop()
errc := make(chan error, 1)
go func() { errc <- srv.ListenAndServe() }()
select {
case err := <-errc:
	return err
case <-ctx.Done():
}
stop() // a second signal kills the process
time.Sleep(5 * time.Second)
drain, cancel := context.WithTimeout(context.Background(), 20*time.Second)
defer cancel()
return srv.Shutdown(drain)
```

- `ListenAndServe` returns `http.ErrServerClosed` as soon as `Shutdown` begins. A `main` that exits on that return cuts off in-flight requests. Wait for `Shutdown`.
- `Shutdown` does not cancel request contexts, and does not close or wait for hijacked connections such as WebSockets. Notify those with `RegisterOnShutdown` and wait yourself.
- It knows nothing of your background goroutines. Cancel them and wait for them, with a bound, before closing the database pool.

The delay is for platforms that keep routing to an instance while it is being removed; drop it where traffic is drained first.

## Outbound

Reuse one client, with a `Timeout` and a context per request. Start from `http.DefaultTransport.(*http.Transport).Clone()`, so proxy settings and handshake limits survive. It keeps only 2 idle connections per host, so a busy caller of one service keeps opening new ones; raise `MaxIdleConnsPerHost`. `MaxConnsPerHost` caps the total, and callers queue. Always close the body. Go 1.27 drains a small unread remainder on close; before that, or for large remainders, an unread body can cost the connection.

## When full

Decide what is refused. If every database connection is busy, a request waits until its 3 second deadline and then gets a 503. Under sustained overload, reject earlier with a semaphore on the expensive route, answering 503 or 429 at once, so waiting requests do not pile up. A per-client limiter must evict idle entries or it grows forever.

In a running service, measure real durations before adding timeouts, start generous and tighten. A tight value cuts off legitimate slow requests.

**Verify.** Send a signal during a slow request: it completes, new connections are refused once the delay has passed and the process exits inside the grace period. Exhaust the pool and see 503s within the budget, with goroutine count returning to baseline.
