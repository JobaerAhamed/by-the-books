# How should a pool of workers that process a queue of jobs be structured?

Answer three questions in this order.

## What remembers finished work?

If pending items can be listed again at any time and the executor keeps a record of what it ran, the manager needs no storage of its own. For a finished batch, derive a stable key from the item, such as employee number and pay period. If the executor atomically rejects duplicate keys, the same job cannot be created twice while its record exists. That protection ends when finished records are cleaned up, so the work itself must still tolerate repeats. Use a queue or table with leases when reading an item consumes it or items keep arriving. A lease can expire while its worker still runs, so repeats must be tolerated there too.

## How long does a worker take to get ready?

If it starts quickly, such as a script that turns one timesheet into a payslip, run a fresh one for each item. Pass the item in environment variables or a file and take the exit status as the result. Any language fits. The worker needs no listening port through which others could submit work. Restrict who can supply or change its input. If start-up is expensive, such as loading a large model, and the worker must stay running between items, give it a server interface.

## What changes with the next job type?

Usually how items are found and what is done with one. Keep both out of the shared manager, which fetches an item, hands it to one worker, retries and records the result. Pass as little as possible between them. The code that lists pending items and looks one up by identifier can stay a small adapter, even a separate process.

Limit concurrent workers from the tightest shared limit, such as database connections or a downstream quota. Cap retries and set failed items aside with their error.

If the repository runs on a cluster orchestrator, its job objects can provide execution and retry. Elsewhere a process supervisor or the queue library already in use usually suffices; do not build a generic framework for one job type.

## Slow stragglers and faulty runs

For repeat-safe work with spare capacity, consider a delayed duplicate for unusually slow items. Accept the first valid successful result, not the first to finish, since a fast failure can arrive before a slower success. Suppress or cancel redundant work safely, and measure total resource use and tail latency. Avoid duplication when saturation of a shared resource causes the delay. A bad input or a shared dependency fails both copies. Work with an external effect qualifies only if the receiver deduplicates it. Treat this as a stopgap and find the cause.

Verify in a test environment by killing a worker mid-item and restarting the manager: every item should finish, and no effect should appear twice.
