# Who owns work that runs beside the main flow?

Before starting a thread, task, coroutine or timer, answer three questions: who stops it, how many may run at once, and who waits for it to finish. A missing answer becomes a leak, a pile-up under load or work that is cut off at shutdown.

- **Keep functions synchronous and let the caller add concurrency.** A function that starts work in secret cannot be tested, stopped or limited from outside. If it must start work, it also returns a way to stop it and wait.
- **Bound it.** For calculation, about as many workers as cores. For calls to something else, as many as that thing tolerates. A queue in front is bounded too, and a full one refuses or slows the sender. Compare with doing the work in sequence, which is sometimes faster.
- **Return failures to the owner.** A task that only logs its error leaves the caller believing it succeeded. When one failure makes the rest pointless, cancel the rest and still wait for them.
- **Make waiting interruptible.** A cancel signal stops only code that looks at it. Every blocking call inside needs a time limit or must notice the signal.
- **Work that must survive a crash** goes into a durable queue or table, not into memory.

## Work that outlives the request

A task started by a request and left running loses its deadline, its error path and often its data, because the framework cleans up when the response is sent. Give it its own owner, time limit and copy of what it needs. Shutdown waits for it, up to a limit.

## Data that crosses

State who owns a list, map or object passed to another task. Copy it at the boundary if both sides may keep using it. Data only one task touches needs no lock.

## Is it stuck?

A blocked task raises no error. If its silence would matter, have it report progress from the loop that does the work. A separate timer that reports "alive" keeps reporting while the worker hangs.

Restarting a silent worker is safe only when all of these hold: the limit is longer than the slowest legitimate step, the old one has really ended, repeated work does no harm, and restarts are limited and reported. A restart hides a hang and does not explain it.

**Verify.** Cancel in the middle: every task ends within a stated time. Repeat the operation a thousand times and see the number of tasks return to where it began. Make one task fail and one hang: the owner learns of both.
