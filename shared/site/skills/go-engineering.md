## What it does

Go code can compile and still leave a goroutine that never stops, an error handled twice or a wait with no limit. This skill helps your agent avoid such mistakes in small functions and in whole services. Existing layout and helpers are kept unless they cause the problem.

## When to reach for it

Use it for any Go work, from a small function to a new service.

| What you have | Reach for |
| --- | --- |
| A goroutine count that only climbs | This skill |
| An error check that fires although nothing failed | This skill |
| A new HTTP service to start | This skill |
| Tangled logic, where the language is not the issue | [Software engineering](skill:software-engineering) |
| A query that returns doubled rows | [SQL engineering](skill:sql-engineering) |

Design and debugging that do not turn on Go belong to software engineering.

## How it works

1. The skill asks your agent to read the `go` line in `go.mod`, because it changes behaviour, then how the nearest package does the same job.
2. Before changing a function, your agent reads that function, its callers and its tests.
3. It opens the matching reference, such as [goroutine lifetime](ref:goroutine-lifetime) or [HTTP services](ref:http-services).
4. After writing, your agent is asked to check the diff for [mistakes that still compile](ref:last-look), run `gofmt`, `go vet` and `-race` tests where it can, and say which ran.

The entry comes first, and a reference only when the work calls for it ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Use the concrete type** - a second implementation, a narrower view or a repeated algorithm can justify an interface or a generic. See [interfaces and generics](ref:interfaces-and-generics).
- **Guard shared state with a mutex** - to hand data to another goroutine or signal progress, use a channel. See [channels or locks](ref:channels-or-locks).
- **Keep driver errors private** - wrap with `%w` when callers are meant to depend on the cause, such as cancellation. See [errors](ref:errors).
- **Start a small tool as one `main.go`** - a service several people will work on is split into packages from the start. See [new service](ref:new-service).

## Get the most from it

Point your agent at the code, its callers and its tests. Say what the symptom or goal is, and give any memory or CPU limits the service runs under.

```text
Add a background job that retries failed webhooks.
Review this handler before I merge it.
Our service is killed for memory every few hours. Find out why.
```

[The instruction line](doc:install#tell-your-agent-to-use-them), placed in your project instructions, makes it more likely that the skill is opened.

## Common questions

**How is it different from software engineering?**

That skill covers construction and debugging in any language. This one holds Go rules, such as who owns a goroutine.

**Will it apply fixes it notices elsewhere?**

No. It is asked to mention other problems without fixing them.

**What if the codebase does things another way?**

Its layout and helpers stay unless they cause the problem, and working code is not converted for style.

## It's working if

- Each new goroutine has a clear stop and something that waits for it.
- Servers, clients and shutdown have explicit limits.
- The report says which of the format, vet and race checks ran.
- Reviews raise leaks, races and lost errors before style.

## Where it fits

It is used while the code is being written and reviewed.

```text
api-engineering → go-engineering → quality-engineering → production-engineering
```

API work settles what callers see. Quality and production work follow, for proof and release.
