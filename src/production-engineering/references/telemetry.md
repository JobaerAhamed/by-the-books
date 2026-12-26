# What should this service record?

Record what lets someone who has never seen this failure find it from stored data alone. Keep the project's telemetry library and names. A second naming scheme breaks each query that crosses services.

## Put one rich record around each unit of work

For every request, job or message, emit one structured record at completion with everything learned on the way. Scattered lines force the reader to rebuild it by timestamp. If tracing is in use, the main span is that record. Add the fields there and do not create a parallel one.

| Fields | The question they answer |
| --- | --- |
| Trace or correlation ID, operation | What else happened for this request? |
| Build version, instance, region, active flags | Is it only the new version or one place? |
| Tenant, route, size of input and result | What do the slow or failed ones share? |
| Outcome and a stable error class | Is this one fault or five? |
| Time waiting (queue, pool, lock) and time working | Add capacity, or make the code cheaper? |
| Calls made per dependency, time in each, retries | Did it do too much, or did something answer slowly? |

Error text with embedded IDs cannot be grouped, so add a fixed class beside it.

A record written only at completion never appears if the process is killed. For long work, or anything suspected of crashing its worker, write a small start record too. A start with no finish is then a finding.

Use the ID the project already propagates. If there is none, create one at the edge and pass it through calls, queue messages and background tasks. Queues are where it is usually lost. An ID supplied by an outside caller is a label, not a trusted value. Keep it separately from yours.

Keep detailed logging switchable for one component at a time, so the worst bug can be traced without paying for it daily. Log errors and oddities, such as a slow or strange case, not a running commentary.

## Code on devices you do not control

Phones and browsers fail in ways servers never see: old versions, weak processors, links that drop mid-request. Measure the user's action on the device (start, success, time to usable, crash), tagged with app version, device class and network type. Buffer on the device within a size limit, send in batches when the link allows and drop the oldest, so reporting stays cheap in battery and data. Sample by session, so a journey stays whole, but keep every crash and failed action and store the sampling rate. A device that cannot reach you reports nothing until later, so keep server-side success floors too, and collect only what the privacy owner has approved.

## Choose the store by the question

- **Metrics** for known questions, alerts and long history. Cheap to query, blind to individuals.
- **Records or traces** for questions not foreseen, comparing any field with any other.
- **Free text** for oddities and local development. It makes a poor main source.

Most metric stores keep one series per combination of labels. Estimate the product before adding any: 50 routes × 5 statuses × 20 instances × 12 latency buckets is 60,000 series for one metric. Adding 2,000 tenants makes 120 million. Keep user, request ID and raw path out of labels. A bounded tenant list may be worth it where the count was estimated and per-tenant alerts are needed. Otherwise keep the tenant in the record, and export a metric for the largest few.

Some stores handle such fields well. Check which kind this is before applying the limit.

## Sampling

Keep all errors and slow cases, and a share of ordinary ones. Store the rate on each randomly sampled record so that counts can be estimated: one record kept at 1 in 50 stands for about 50. Decide for a whole trace at once, or it arrives with holes. Deciding at the end sees the outcome and needs buffering. Deciding at the start is cheaper and misses surprises. Do not sample audit or billing events with this mechanism.

During an incident errors can become all the traffic, so cap them per class as well. Telemetry must not block or fail the request: buffer within a bound, drop on overflow and count the drops.

## Content

Send approved fields by name. Dumping request bodies, headers, or whole objects puts credentials and personal data into a system with wider access and longer retention. If content seems necessary, ask the owner of the project's data-handling rules.

Ship records off the machine. Logs that die with the failed instance are missing when they matter.

If cost is the problem, first stop collecting what no alert, view or investigation has used, then shorten detailed retention, then sample. Shortening retention deletes existing records for good, so first check audit, legal and security retention duties and get the data owner's approval. Dropping fields from the wide record saves least and hurts most.

**Verify.** Take a real failed or slow request and answer from stored data only: which version and flags, which tenant, where it waited, which dependency it called and what else failed in the same way. Follow it across one queue. If a step needs a new log line, that is the missing field.
