# How do I start a Go service from an empty folder?

Build the thinnest version that starts, answers one route, refuses bad input and stops cleanly. Then add features one at a time. These parts cost minutes on day one and an incident later.

```text
go.mod                    go line set to a supported release
cmd/shop/main.go          reads configuration, wires, starts, stops. No rules
internal/order/order.go   one package per part of the business: types, rules, errors
internal/web/web.go       routes, decoding, error to status
internal/web/web_test.go
```

A tool or a small job is one `main.go`, and a second package comes when something needs hiding or reuse. A service that several people will work on gets the split above from the start. Do not create a `pkg`, `util`, `models` or `interfaces` folder.

## main only wires

```go
func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	log := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	if err := run(ctx, os.Getenv, log); err != nil {
		log.Error("stopped", "err", err)
		os.Exit(1) // skips deferred calls, so only here
	}
}

func run(ctx context.Context, getenv func(string) string, log *slog.Logger) error {
	port := getenv("PORT")
	if port == "" {
		return errors.New("PORT is not set")
	}
	srv := &http.Server{
		Addr:              net.JoinHostPort("", port),
		Handler:           web.New(log, order.NewStore()),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       time.Minute,
	}
	failed := make(chan error, 1)
	go func() { failed <- srv.ListenAndServe() }()

	select {
	case err := <-failed:
		return fmt.Errorf("listen: %w", err)
	case <-ctx.Done():
	}
	// ctx is already cancelled, so the drain needs its own limit.
	drain, cancel := context.WithTimeout(context.WithoutCancel(ctx), 20*time.Second)
	defer cancel()
	return srv.Shutdown(drain)
}
```

`run` returns an error, so a test can start the whole program with its own settings. Check every setting here and refuse to start on a missing one. Work started beside the server is stopped and waited for here too, before the database closes.

## Handlers return errors

```go
func New(log *slog.Logger, orders Orders) http.Handler {
	s := &server{log: log, orders: orders}
	mux := http.NewServeMux()
	mux.HandleFunc("POST /orders", s.handle(s.addOrder))
	mux.HandleFunc("GET /orders/{id}", s.handle(s.getOrder))
	return http.MaxBytesHandler(mux, 1<<20)
}
```

`handle` wraps a `func(http.ResponseWriter, *http.Request) error`. It is the one place that turns `order.ErrNotFound` into 404, a rejected value into 400, `*http.MaxBytesError` into 413 and anything else into a logged 500 without details. No handler forgets a `return` after an error, and nothing is logged twice.

`Orders` is a small interface declared in `web`, listing only what the handlers call. An in-memory store satisfies it today and a database later, so no handler changes. Every method takes a context from the first day, though memory ignores it.

## Also on day one

- One `http.Client` with a `Timeout` for all outgoing calls, passed in like the store.
- No package-level map, client or logger. Two tests would share them.
- A health route that checks this process only.
- One table test through the handler: created, bad input, too large, not found.
- CI runs the format check, `go vet`, `go test -race` and the vulnerability check.
- A README with the command to run it and the list of settings.

## Leave out until asked

A router package while `http.ServeMux` matches method and path, a dependency injection framework, generated mocks, a layer for each pattern, and a configuration library for five settings.

**Verify.** Start it without its settings: it refuses with a clear message. Send a body larger than the limit: 413. Send the stop signal during a slow request: the request completes and the exit code is 0. A new colleague finds where a rule lives from the folder names.
