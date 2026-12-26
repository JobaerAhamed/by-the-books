# A service needs a fact another service owns

Ask two questions before choosing a mechanism: how old may the value be when it is used, and what should happen when the owner is down? Many disagreements about mechanism are really unanswered versions of these. The first question covers delay only. Ask separately how you would notice a change the feed never delivered or delivered wrong, and who would repair the copy.

| Mechanism | Fits | Fails by |
| --- | --- | --- |
| Ask the owner at request time | Low volume, current value matters, or a rarely needed fact | Adding its latency and outages to yours |
| Have the caller pass the value in | The caller already holds it and the receiver may trust it | Trusting a price or permission the caller can change |
| Local copy fed by the owner's changes | Frequent reads, or must work through an owner outage | Lagging, and drifting unnoticed |
| Small replica held in memory by each copy | Small, slow-changing reference data | Memory use and update rate as it grows |
| Put both in one data boundary | Joins and integrity matter more than independence | Coupling schema and release |

Default to asking the owner. It is the simplest and keeps one set of rules. Move to a local copy when measured latency, volume or a required survival of outages rules the call out. If a frequent path needs both current values and independence from the owner, the requirement contradicts itself: relax one, or reconsider whether these are two services.

## Calling the owner does not prove the answer is current

The owner may read from a replica, a cache or a search index. If correctness depends on freshness, find out what its read path does and ask for the guarantee you need: an authoritative read, or a read at least as new as a version you hold. Waiting a fixed time after a write only makes staleness less likely, since lag has no upper bound during trouble.

Even an authoritative read is only true when it is taken. "Check the balance, then withdraw" is unsafe with a perfect read, because the balance can change between the two calls. Ask the owner to do both in one operation, such as `withdraw if available`, and to refuse if it cannot.

## Keeping a copy

- Check that this service is allowed to hold those fields.
- Copy only the fields you use, under your own names. They become your dependency on the owner.
- Subscribe to changes the owner publishes deliberately. Reading its tables or raw change log makes its private schema your contract.
- Store the source version with each record, meaning a number the owner increases with every change to that record. Apply an update that replaces the record only when its version is higher than the one held. Keep the source time for measuring age, but do not order updates by it, since clocks can tie or disagree.
- Plan the first fill. Starting the subscription after the snapshot leaves a gap. Start capturing first, load the snapshot, then apply what was captured.
- Decide what happens to a record you have never heard of. Fetching it from the owner once is a common answer.
- Handle deletion and correction, including requests to erase personal data.
- Measure the lag of each partition of the feed, with a heartbeat from the owner through the same path so that a quiet source does not look stale. Compare a sample with the owner.

A cache in front of calls is the informal version of a copy:

Treat a new cache as a lasting dependency, since load soon grows to rely on it. Before adding one, decide who invalidates each entry, how stale a read may be, and what happens when the cache is cold or gone. Run a load test with it flushed or disabled and confirm the system slows instead of failing. Small static reference data held in process with a simple reload needs none of this.

## Values that should not follow the owner

An order line keeps the price agreed at purchase, and an invoice keeps the address it was sent to. Rather than stale copies, these are this service's own facts, taken from another at a moment, so refreshing them would be a bug.

Verify in a test environment by stopping the owner and confirming the caller does what the design says. For a copy, pause the feed, change the source, and confirm that an alert fires before the tolerated age is exceeded and that the copy catches up afterwards.
