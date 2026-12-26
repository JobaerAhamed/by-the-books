# Which mistakes compile, pass the tests and still ship?

Read this over your own diff before calling it done. Take only the lines whose first words appear in the code. Each one is quiet: the compiler accepts it and the happy path works.

**`go` or `wg`**

- Who stops it, who waits for it, and what happens to its error? Is the number bounded?
- Can a send block for ever once the reader has left? Give the channel room for it or select on the context.
- `wg.Add` is called before `go`, never inside. `wg.Go` avoids the question.

**A mutex, map or shared slice**

- Is the whole check and act under one lock? Does any method return the inner map or slice instead of a copy?
- Is a struct with a mutex copied by a value receiver or a range loop?
- Is a slow call or a callback made while holding the lock?

**A slice**

- Passed on and then appended to or reused: the other side sees the change. Start a new one, or `slices.Clone`.
- A small piece kept from a big buffer keeps the whole buffer alive. Clone it.
- Known length: `make([]T, 0, n)`. With `make([]T, n)` followed by `append`, the front is zeros.
- `for _, v := range` changes a copy. Write through the index. Map order is random on purpose: sort before output or comparison.

**An error**

- Logged and returned? Do one.
- Dropped with `_` or not looked at: `Close` after writing a file, `rows.Err`, `Commit`, `Encode`.
- Compared with `==` or a type assertion though it may be wrapped? `errors.Is`, `errors.As`.
- A typed nil pointer returned as `error` is not nil.
- `:=` in an inner block may have made a new `err` or value and left the outer one untouched. A bare `return` with named results returns whatever they hold, often a zero and a nil error.

**`defer`**

- In a loop it runs at the end of the function, not of the pass. Move the body into a function.
- Its arguments are evaluated at once. `os.Exit` and `log.Fatal` skip it.

**HTTP**

- A server without `ReadHeaderTimeout`, or `http.Get` and the default client, wait for ever.
- After `http.Error`, is there a `return`?
- Request body capped? Response body closed, its status checked and its length limited?
- Work that outlives the request must not use `r.Context()`: it is cancelled when the handler returns. Use `context.WithoutCancel` and a new limit.

**JSON**

- A nil slice becomes `null`. Make it empty if the caller expects a list.
- Numbers decoded into `any` become `float64` and long IDs lose digits.
- "Absent" and "zero" look the same without a pointer.
- An embedded type with its own `MarshalJSON`, such as `time.Time`, takes over the whole struct.

**SQL**

- Rows closed and `rows.Err` checked? NULL columns scanned into something that can hold it?
- Inside a transaction, does every call use `tx`? Is `Rollback` deferred?
- Did the update match a row?

**Strings, numbers, time**

- `len(s)` and `s[:200]` count bytes and can cut a character in half. Convert to `[]rune`, or cut at a rune boundary.
- `strings.TrimRight` removes a set of characters. For a suffix use `TrimSuffix`.
- Integers wrap silently. Floats are not for money.
- `time.Duration(n)` is nanoseconds: multiply by a unit. Compare times with `Equal`.

**`switch`, `select`, `break`**

- `break` leaves the `switch` or `select`, not the loop around it. Use a label or return.
- Several ready cases in `select` are chosen at random, so a stop signal has no priority.

**Tests**

- Does each new failure path have one? Was it seen to fail?
- `-race` run over the concurrent path? No `time.Sleep` to wait for something?

**Verify.** Run `gofmt`, `go vet` and `go test -race ./...`, then say in one line which groups applied and what they caught.
