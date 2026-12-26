# The program is slow or hungry: what should you change first?

Profile before changing anything, fix the largest cost, and prove the gain with a repeated comparison. Intuition about where Go spends time is often wrong.

## Find it

Use `pprof`: CPU for time on the processor; heap and allocation profiles for memory; goroutine, block and mutex profiles for waiting (block and mutex sampling must be switched on). A CPU profile shows nothing about time spent waiting on a database. `go tool trace` shows scheduling and latency gaps.

State the target first, such as a latency percentile or a memory ceiling, or you cannot tell when to stop. Look for work to delete and for a worse algorithm before tuning allocations.

## Prove it

```sh
go test -run '^$' -bench Parse -count 10 -benchmem > old.txt
# change the code
go test -run '^$' -bench Parse -count 10 -benchmem > new.txt
benchstat old.txt new.txt
```

`benchstat` (module `golang.org/x/perf`) shows whether the difference exceeds noise. From Go 1.24 write `for b.Loop() { ... }`, which keeps setup out of the timing and stops the body being optimized away. Before that, call `b.ResetTimer` after setup and keep results alive. Use inputs of realistic size; a warm cache on one small input flatters everything. Compare on the same machine, close in time.

## Memory

Allocate less, then reuse, then tune the collector.

- Preallocate slices and maps when the count is known.
- Stream with `io.Reader` and `bufio` instead of loading everything.
- Where a value lives is the compiler's choice. `go build -gcflags=-m` shows what escapes to the heap and what is inlined. A small inlined function can keep its result on the stack, so move a rare slow path out of a hot function.
- Fewer pointers mean less for the collector to scan.
- Copy the small part you keep from a large buffer.
- `sync.Pool` helps only for short-lived objects that a profile shows.
- `GOGC` trades memory for collection time.

## CPU and hardware

Main memory is far slower than arithmetic, so contiguous data walked in order beats pointer chasing. Counters written by different cores on one cache line (typically 64 bytes) slow each other; pad them apart when a profile shows it. A long chain of dependent operations in a hot loop limits what the processor can overlap. Ordering struct fields from largest to smallest alignment removes padding, worth it for types held by the million.

## Concurrency

Goroutines (G) run on threads (M) through scheduling slots (P), one per `GOMAXPROCS`. Idle slots steal work, a goroutine blocked in a system call gives up its slot, and since Go 1.14 a tight loop can be preempted. More goroutines than slots add no CPU throughput. Splitting cheap work costs more in coordination than it saves.

## When to stop

Stop at the target. In existing code, keep the change inside the hot path and leave a benchmark behind, so the next edit can be checked. Reject a gain that needs `unsafe` or unreadable code unless the target cannot be met otherwise. Toolchain upgrades change these results, so measure rather than apply remembered tricks.

**Verify.** `benchstat` shows the improvement beyond noise, output is identical to before, and the original workload's latency, peak memory and allocation rate moved the same way.
