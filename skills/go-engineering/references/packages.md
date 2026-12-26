# Where should this code live, and how should callers construct it?

Put code in the package that owns the behavior it serves, and make a new package only for a boundary you can name. A larger cohesive package is normal in Go. Many tiny ones force you to export things only so that your own code can reach them, and they end in import cycles.

## Layout

- A new program starts as `main.go` and grows. Add a package when something is reused, when it must be hidden, or when it has a job you can state without "and".
- Name a package for what it provides. `util`, `common` and `helpers` collect unrelated code, and everything comes to import them.
- Put what outsiders must not use under `internal/`. The compiler refuses imports from outside the parent of that directory, so you keep the right to change it.
- Export as little as possible. An exported name in a published module is a promise.

Signs that the split is wrong: an import cycle, one change that edits many packages, or two packages that pass the same unexported detail back and forth. Merge them, or move the shared type to the package that both depend on. Do not break a cycle by adding a package of bare types with no behavior.

In existing code, follow the layout in place unless it causes the cycle or the ripple you are fixing. Split a grab-bag package by moving one cohesive group at a time, together with its tests. In a published module, leave a forwarding name behind (`type Client = transport.Client`) until callers have moved.

## Constructing things

Required values are ordinary parameters. For optional ones:

| Situation | Use |
| --- | --- |
| Zero values are sound defaults | A `Config` struct |
| A published package that will keep gaining settings, or must validate them | Functional options |
| Internal code with two settings | Two parameters |

```go
type Option func(*Client) error

func WithTimeout(d time.Duration) Option {
	return func(c *Client) error {
		if d <= 0 {
			return errors.New("timeout must be positive")
		}
		c.timeout = d
		return nil
	}
}

func New(addr string, opts ...Option) (*Client, error) {
	c := &Client{addr: addr, timeout: 5 * time.Second}
	for _, o := range opts {
		if err := o(c); err != nil {
			return nil, err
		}
	}
	return c, nil
}
```

Pass dependencies in. In a service, one struct that holds the logger, configuration and stores, with handlers as its methods, avoids package-level variables and lets a test build its own copy. Keep SQL behind a data package that returns domain errors such as not-found or edit-conflict, so handlers never match driver errors.

Do not use `init` for setup that can fail or that reads the environment. It runs on import, cannot return an error and cannot be skipped by a test. Write a function that returns an error and call it from `main`.

Do not bring over habits from other languages: a getter for every field, an interface and factory for one type, a directory layer per pattern. Each costs a reader something and buys nothing here.

A repository is one module by default. Splitting code into packages is cheap to reverse. Splitting it into modules is not, because each module has its own versions.

**Verify.** `go list -deps ./cmd/...` shows no surprising dependency for a binary, the build has no import cycle, and a test can construct the application with fake stores without setting a global.
