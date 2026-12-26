# Counts per hour or day are wrong after delays, retries or a backlog

An event has at least two times: when it happened and when your system processed it. Bucketing by processing time turns a ten minute consumer outage into a quiet period followed by a spike, and replaying old events puts them all into today.

**Default: bucket by the time of the event**, stored with it. Use processing or arrival time when the question is about the system itself (requests handled per minute, a rate limit), or when the source gives no trustworthy time.

**Whose clock.** A server-side producer with synchronised clocks is usually good enough. A phone or embedded device can be hours wrong or deliberately set. Where that matters, have the device stamp each event when it happens and again when it sends it, and have the server stamp its arrival. Arrival minus sending estimates the device's offset, apart from network delay. Keep the raw values so the correction can be redone.

**A bucket is never known to be complete.** A device that was offline can report yesterday tomorrow. Choose what happens to a late event, and write it down:

| Choice | Fits | Cost |
| --- | --- | --- |
| Accept for a grace period, then close | Dashboards, alerts | Events after the close are missing from the figure. Count them and alert if the share grows |
| Reopen and publish a corrected figure | Billing before invoice, statistics that are reread | Consumers must accept a number that changes |
| Book into the current period as an adjustment | Closed invoices, ledgers | The old period stays short, visibly |

Size the grace period from the measured delay between event and arrival, for instance the 99th percentile, and revisit it.

**Keep reruns exact.** Deduplicate by event ID, and either recompute a whole bucket from the stored events, only while all of its raw events are still retained, or add each event once in the transaction that records its ID, keeping IDs longer than any replay can reach. Define the zone that bounds a day, and whether intervals include their start or end.

**Verify.** In a test environment, send events out of order, one after the grace period and one twice, then replay a day. Each bucket matches a direct count over the raw events, apart from the exclusions your policy names, and the excluded count is visible.
