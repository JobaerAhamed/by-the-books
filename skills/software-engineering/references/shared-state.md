# Results are wrong when things run at the same time

This covers threads, tasks and callbacks in one program. Rows shared through a database need that database's own guarantees.

**Find the gap.** Most in-process races are a check and an act with a gap between them.

    task A: seats = 1, passes the check
    task B: seats = 1, passes the check
    task A: seats = 0, sells
    task B: seats = -1, sells

A single-threaded event loop is not immune. Every `await` between the check and the update is such a gap. Memory access is safe there; the logic is not.

**Choose the least shared design that works.**

1. *Do not share.* Give each task its own data and combine results at the end.
2. *Do not change.* Share immutable values, and replace the whole reference in one atomic step. If the new value is computed from the old, use compare-and-swap and retry, or concurrent updates are lost.
3. *One owner.* A single task holds the state and others send it requests (the actor model). The price is indirection: keep message types in one place and carry a trace id.
4. *One operation.* Put check and update inside one method of the object that owns the lock, such as `tryReserve(n)`. Callers cannot forget what they never see.
5. *A lock used by callers,* as the fallback, with the data it protects written beside it.

**What locks get wrong**

- Guarding writers and not readers, or using two different locks for one invariant.
- Two atomic operations in a row. A concurrent map makes `get` safe and `put` safe, and "get, then put if absent" still has a gap. Use its combined operation.
- Returning a reference to the protected list, so callers iterate it outside the lock. Return a copy, or do the work inside.
- Holding a lock across a network call or an unknown callback. Everyone waits for the slowest peer, and a callback that needs the same lock may deadlock. Copy what you need, release, call, then recheck before applying the result. A recheck cannot undo an effect such as a charge, so claim the work before releasing, for example by marking it in progress, and keep the claim while the outcome is unknown.
- Acquiring two locks in different orders. Fix one global order, for example by account id for transfers.
- Curing deadlock with retries that keep colliding (livelock), or letting a greedy holder shut others out (starvation). Add jittered backoff and log progress per worker.
- Assuming a lock inside one process protects against a second instance of the program. It does not.

**A mutex that makes a symptom vanish may only have changed timing.** Name every access to the state and show each holds the same lock.

**Tasks need an end as well as a beginning.** For each one you start, know who waits for it, how it is cancelled, where its error goes and what bounds how many exist. An unobserved task fails silently or outlives the request whose resources it uses. An unbounded one-per-item launch turns ten thousand items into ten thousand open connections. Cancelling is a request: work already handed to a remote system may still complete.

**Is concurrency needed at all?** It helps when tasks wait on independent things. For CPU work the gain is limited by cores and by the runtime, and for small items coordination can cost more than the work. Measure against the sequential version, and size the pool to what the downstream system tolerates.

**Test the ordering, not your luck.** Pause task A after its check using a barrier or injected hook, start B, then resume A and assert the invariant. On the old code let B finish first. On the fixed code do not require that, since a lock may rightly keep B waiting. Bound every wait. Use the platform's race or thread sanitizer if there is one, knowing that it reports unsynchronized memory access on paths that ran. That kind is a data race. It cannot see a race condition, a wrong dependence on order between properly locked steps, nor code the test never reached.

**In an unfamiliar runtime,** establish three facts before choosing: whether tasks run in parallel or interleave at known points, which basic operations are atomic, and whether ordinary collections tolerate concurrent use.

Verify that the forced interleaving fails on the old code and holds on the new, that each access to the shared state appears in your list with its protection, and that a cancelled or failed run leaves no task alive.
