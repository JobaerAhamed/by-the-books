---
name: go-engineering
description: "Use this skill for any Go work: before starting a Go project, adding a feature, or writing, changing or reviewing even a small function, and for any question about how Go or a Go service behaves, such as leaks, races, hangs, lost errors, memory or JSON. It covers project setup, packages, errors, goroutines, HTTP, database/sql, tests, performance and tooling. Not for repositories without Go."
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# Go engineering

Go is easy to write and easy to leave half finished: a goroutine nobody stops, an error handled twice, a slice two owners share. Look first at the `go` line in `go.mod`, since it changes behaviour, then at how the nearest package does the same job. Each arrow leads to the code, limits and exceptions its line leaves out. Before you answer or write code, open the one or two that match; skip them only for a quick question with little at stake.

**New code:** follow the defaults here. **Existing code:** keep its layout and helpers unless they cause the problem, and do not convert working code for style.

## Rules that settle most arguments

1. **Every goroutine has an owner, a bound and a wait.** If you cannot say who stops it and who waits for it, do not start it.
2. **Handle an error once:** log it or return it. Wrap with `%w` only a cause callers may depend on, because it becomes part of your API.
3. **Take interfaces, return concrete types,** and declare the interface where it is used. Wait until something needs it.
4. **Say who owns a slice or map** that crosses a call. If it is stored or returned from inside, clone it.
5. **Every wait has a limit:** servers, clients, queries, queues, and shutdown.
6. **Try the standard library first,** and write synchronous functions first. The caller can add concurrency; it cannot remove it.

## Building, from empty folder to finished change

1. **A new service or program:** `cmd/<name>/main.go` only wires, each part of the business gets a package under `internal/`, and HTTP has its own. Settings are checked at start, the server has timeouts, and the stop signal drains requests and background work. Set this up before the first feature. → [new service](references/new-service.md)
2. **A feature, query, batch of calls or background job:** type and rule, store, handler, then a test through the handler, with code to start from. → [adding a feature](references/adding-a-feature.md)
3. **Before you call any Go code done:** read your diff against the mistakes that compile and pass the happy path. → [last look](references/last-look.md)

## Structure and types

- **Where code goes, or an import cycle:** one cohesive package beats many tiny ones; hide with `internal/`, and never `util`. Merge packages that change together. → [packages](references/packages.md)
- **"Should this be an interface or generic?":** the concrete type, until a second implementation, a narrower view or a repeated algorithm needs more. → [interfaces and generics](references/interfaces-and-generics.md)
- **`err != nil` on success:** a nil pointer stored in the `error` interface is not nil. Return a literal `nil`. → [errors](references/errors.md)
- **Wrapping, matching, panics:** translate driver errors into your own; recover only at the top of a goroutine whose failure must stay its own. → [errors](references/errors.md)
- **A value changed, or did not:** subslices share memory, `append` may overwrite, range gives a copy, and loop variables are per iteration only from `go 1.22` in `go.mod`. → [values and slices](references/values-and-slices.md)

## Concurrency

- **Starting work, or a goroutine count that climbs:** bound it, cancel through the context, wait on success and on failure, and give a late sender a way out. → [goroutine lifetime](references/goroutine-lifetime.md)
- **Channel or lock:** a mutex for state, a channel for handing over data or a signal. Cover the whole check and act; only the sender closes. → [channels or locks](references/channels-or-locks.md)

## Services

- **Hangs, dropped requests on deploy, overload:** the zero server and default client have no overall timeout; `WriteTimeout` does not cancel the handler; `main` must wait for `Shutdown`. → [HTTP services](references/http-services.md)
- **NULLs, transactions, pool waits, JSON that comes back different:** check `rows.Err`, use `tx` inside a transaction, cap open connections across all instances, and keep unknown fields on rewrite. → [stored data](references/stored-data.md)
- **Killed or throttled in a container:** set `GOMEMLIMIT` below the hard limit; the CPU default follows the container only from `go 1.25`. → [runtime in containers](references/runtime-in-containers.md)
- **Input from outside:** cap the size, decode into a type with only settable fields, reject trailing data. `encoding/json` matches names in any case. → [untrusted input](references/untrusted-input.md)

## Proof

- **Tests:** table tests on behaviour, small hand-written fakes, `-race` over the contended path, a fake clock in place of sleeping, and the real database for queries. → [tests](references/tests.md)
- **Too slow or too hungry:** profile, delete work, then compare repeated benchmarks. Waiting does not show in a CPU profile. → [performance](references/performance.md)
- **Modules, versions, CI:** one module, `go vet` and the vulnerability check in CI, and a `go` line raised as its own change. → [tooling](references/tooling.md)

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

- A URL that came from a user can point inside your network. Refuse private and loopback addresses at the moment of dialling, redirects included. → [untrusted input](references/untrusted-input.md)
- Never build SQL, a shell command or a file path by joining caller text. Bind values, pass an argument list, open files through `os.Root`.
- Keep profiling and debug endpoints off the public listener: importing `net/http/pprof` registers them on the default one.
- Using a map while another goroutine writes it is a race. When the runtime notices, it ends the process and nothing can recover it. Often it does not notice.
- A call that timed out may have taken effect. Retry only what can be repeated safely.

## Finish

Read the function, its callers and its tests before changing it. After writing code, take the last look above, run `gofmt`, `go vet` and the tests with `-race` when you can, and say which you ran. In a review, report leaks, races, lost errors and missing limits before style. Name the smallest test that would have failed. Mention other problems without fixing them.
