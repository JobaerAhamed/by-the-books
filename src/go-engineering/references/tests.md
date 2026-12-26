# How should this Go code be tested so that a failure means something?

Test behavior through the package's public surface with table tests, run them so they can fail, and control time and concurrency instead of sleeping. Follow the helpers and assertion library already in the repository.

```go
func TestParsePort(t *testing.T) {
	for _, tc := range []struct {
		name, in string
		want     int
		ok       bool
	}{
		{name: "plain", in: "80", want: 80, ok: true},
		{name: "empty", in: ""},
	} {
		t.Run(tc.name, func(t *testing.T) {
			got, err := ParsePort(tc.in)
			if (err == nil) != tc.ok || got != tc.want {
				t.Fatalf("ParsePort(%q) = %d, %v", tc.in, got, err)
			}
		})
	}
}
```

A file in package `x_test` sees only what callers see; use the same package only for cases the public API cannot reach. Helpers call `t.Helper`, and resources register `t.Cleanup` as soon as they exist.

## Fakes

A hand-written stub on a small interface the consumer declares is often enough. `net/http/httptest` runs handlers and fake servers, and `testing/iotest` supplies readers that fail or return short. Fuzz parsers with `FuzzXxx` and `-fuzz`, bounded by `-fuzztime`; failing inputs land in `testdata/fuzz` and are replayed by ordinary runs, so commit them.

## Run it so it can fail

- A package-list run may replay a cached pass, shown as `(cached)`. Use `-count=1` when the result depends on something the cache does not track.
- `go test -coverprofile` with `go tool cover` shows code no test ran.
- `-race` finds only races on paths that execute, so drive the concurrent path. It says nothing about a logical race between two database statements.
- `-shuffle=on` reorders top-level tests and prints the seed. Table rows still run as written.
- Tests behind a build tag are skipped without `-tags`. Check what the pipeline passes before claiming integration tests ran.

## Time and goroutines

Wait on channels, not `time.Sleep`. For timer-driven code, `testing/synctest` (Go 1.25) runs the test in a bubble with a fake clock: `synctest.Test`, then `synctest.Wait` until every goroutine in it is blocked. Real network and file I/O do not count as blocked there, so use in-memory fakes. For code that starts background work, stop it, wait with a bound and fail if it does not return. Where the project uses a leak checker, enable it for the package.

## Integration

Use the real database engine for queries, constraints and transactions; a mock of `database/sql` only confirms the strings you typed. Gate with a build tag, an environment variable or `testing.Short`, make a skip visible, and give each test its own data.

## Traps

- In modules below Go 1.22, parallel subtests in a loop can all see the last row. Copy the variable.
- `t.Setenv` cannot be combined with parallel tests.
- `t.Fatal` must run on the test's goroutine. Elsewhere use `t.Error`, and make the test wait for that goroutine.
- Compare maps as maps, errors with `errors.Is` or `errors.As`, times with `Equal`.
- A nil pointer returned as `error` is not nil, so assert `err == nil` on success.
- JSON numbers decoded into `any` are `float64`.
- A timeout written as `5` is five nanoseconds.
- A row loop without `rows.Err` passes on a truncated read; stage that failure where partial data matters.

In code with few tests, start by pinning the behavior you are about to change, before the change.

**Verify.** Run with `-count=1`, then `-race` and `-shuffle=on`; if the race detector cannot run, say so. Confirm with `-v` that the intended tests ran, and break one guarded behavior to see the right row fail.
