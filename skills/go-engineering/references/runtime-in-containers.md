# Why is the service killed, throttled or slowly growing in a container?

Tell the runtime about the container: check the CPU setting for your Go version, set a soft memory limit below the hard one, and watch goroutines and heap over time.

## CPU

`GOMAXPROCS` sets how many goroutines run Go code at once. When the main module declares Go 1.25 or later, the default on Linux takes the cgroup CPU limit into account, rounds a fraction up, stays at least 2 on a multi-core host and updates if the limit changes. It reads the limit, not the request. Older Go, or an older `go` line, sees the host's cores, runs too many threads and gets throttled in bursts, so set `GOMAXPROCS` from the limit there. Setting it by environment or call also stops the automatic updates.

## Memory

The collector by default sizes the heap relative to live data (`GOGC`, 100) and knows nothing about the container limit, so a spike can get the process killed. `GOMEMLIMIT` (Go 1.19), for example `GOMEMLIMIT=900MiB`, is a soft limit on memory the runtime manages. Where the container holds only this process, 5 to 10 percent headroom below its limit is the documented rule of thumb. Memory from C code and the kernel is outside it.

It cannot fix a heap that is too big. Near the limit the collector runs far more often and the service slows. The runtime caps the collector at about half the CPU and then lets memory exceed the limit, so the process can still be killed. Raise the limit or reduce live data. Lowering `GOGC` does not help there; it only collects more often. It can trim peaks when live data is well below the limit, at a CPU price.

## Growth over time

- A goroutine count that only rises means goroutines blocked on a channel or a call with no timeout. Take a goroutine profile and group by stack: thousands at one line name the leak.
- For memory, compare two heap profiles taken apart in time. Profiles collected continuously across releases also show regressions that one capture cannot.
- Unclosed response bodies and rows hold connections the collector does not release for you.
- Maps do not give back their tables. In a Go 1.27 run, deleting every entry or calling `maps.Clone` kept the space. A new map filled with the survivors released it. Pointer values shrink what is retained.
- Unreferenced timers and tickers are collected from Go 1.23. A toolchain older than that, or 1.23 to 1.26 building a module that declares less than 1.23, keeps an unstopped ticker forever and a timer until it fires, so `time.After` in a busy loop piles up. Reuse one timer there.

## Exposure

`expvar` publishes variables at `/debug/vars` and `net/http/pprof` serves profiles. Importing either registers handlers on the default multiplexer, so a public server using it exposes them. Serve them on a separate listener that only operators reach. Profiles cost resources and can hold sensitive data; ask before profiling a live service. Extend the project's metrics library if it has one.

In a running service, change one setting at a time and compare memory, CPU throttling and latency. Raising the `go` line to get the new CPU default also changes other language and runtime behavior.

**Verify.** Under load in a test environment with the real container limits, log `runtime.GOMAXPROCS(0)`, drive a spike without the process being killed, see goroutine count return to baseline, and request the debug paths from outside and get refused.
