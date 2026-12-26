# A queue is growing, or the same message keeps failing

First decide which of three problems it is. They look the same on a depth graph and need opposite actions.

| Pattern | Meaning | Action |
| --- | --- | --- |
| Depth grows, throughput is normal | Arrivals exceed capacity | Add workers if the shared resource can take it, make items cheaper, or admit less |
| Depth grows, throughput fell | Workers are blocked or failing | Find what they wait on. More workers multiply the waiting |
| Depth flat but the oldest item ages | One item or partition is stuck | Isolate that item or key |

Depth alone is misleading: 10,000 may be two seconds of work or two days. Watch the age of the oldest unfinished item against the promised completion time, and arrivals against completions.

## Estimate the drain

Time to clear equals backlog divided by spare capacity. With 100 arrivals a second, capacity for 120 and a 30-minute stop, 180,000 items wait and the spare is 20 a second, so clearing takes two and a half hours. If that is too long, the options are more spare capacity, less arriving work or discarding what no longer matters. At 98% of capacity, a half-hour stop takes about a day to drain.

Raise the drain rate with the downstream in view. Workers at full speed after an outage can overload the database that live traffic uses. Cap them, and keep live work in its own lane.

## Discard only what has expired

Interactive work whose caller left is waste. A price refresh replaced by a later refresh can be collapsed to the latest. A payment, a ledger entry or a stock change cannot be skipped because it is old. If items build on one another, keep the order per key.

Before purging, ask which records will never be corrected without these items, and whether they can be rebuilt from the source. Purging is irreversible: get the owner's approval, and copy the items aside first unless they are known to be expired.

## One item that kills its worker

An input that crashes the process gets redelivered, crashes the next worker and moves through the fleet. An exception handler does not catch an out-of-memory kill, so the attempt count has to be recorded before processing starts, by the broker or in durable storage.

1. Classify the failure. A bad item fails wherever it runs. A bad dependency fails the items that share it, which may be all of them. Only the first belongs in quarantine.
2. After a set number of attempts, move the item to a holding queue with the error, attempt count and original metadata.
3. If the dependency is down, pause consumption. Otherwise a ten-minute outage quarantines everything, and healthy work needs manual replay.
4. Retry with growing delays on a separate lane, so that failures do not block fresh work.
5. In an ordered stream, choose explicitly: hold that key until someone resolves it, or skip and accept the gap. Skipping a step in an account's history is a business decision.

Alert on the holding queue's growth and age. Give it an owner, a retention time and a tested replay command. Replaying repeats effects already completed before the failure, so check that the handler tolerates duplicates first, by message ID, whatever delivery the broker promises. Fix the cause, get the owner's approval to replay, and replay a few before the rest.

## If the team is building the queue runner

Check first whether the broker or the platform's job facility already gives retries and durable state, since a runner that keeps its own queue storage is one more data store to operate. Keep a narrow interface between the part that fetches items and the part that processes one, such as a file or environment variables, so workers stay simple and nobody can inject work over the network.

## Batch work that no longer fits

A periodic job that takes 50 minutes each hour will overlap once data grows by a fifth. When the run time nears the interval, process increments continuously or partition the work. Do not merely lengthen the timeout.

**Verify.** In a test environment put one crashing item among good ones: the good ones finish, and the bad one lands in the holding queue after the stated attempts. Stop the dependency: consumption pauses and nothing is quarantined. Restore it and compare the measured drain time with the estimate.
