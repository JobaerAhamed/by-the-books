# Routing telemetry through a collecting layer

A pipeline sits between the programs that emit telemetry and the places that store it. It collects, normalizes, adds context, reduces and routes.

## When it earns its place

- Several destinations need the same data, or the destination is likely to change.
- Sensitive fields must be removed centrally before data leaves a boundary.
- Short detailed retention and cheap long retention need different routes.
- Volume must be cut without redeploying every service.
- A slow or failing store must not affect applications.

One service sending to one store rarely needs it. It adds a component on the path of the evidence you use in an outage.

## Design points

- **It is production.** Monitor its input, output, queue and drop counts from somewhere that does not depend on it, or its failure looks like a quiet system.
- **Bound memory and decide overflow.** Buffer to a limit, then drop with a count, or spool to disk. Never push back into the request path.
- **Separate by importance.** Audit or billing events need a durable route with no sampling. A debug flood must not displace them. Where a rule requires that no action happens without its audit record, the application writes that record durably itself, outside this lossy path.
- **Sampling on completed traces** needs all spans of one trace on the same collector, so scaling out requires routing by trace ID. Membership changes can still split traces.
- **Reduction is irreversible.** Keep the rules in version control, review them like code and record sample rates so counts can be estimated.
- **Redaction** by allow list is safer than by pattern, which misses new field names. Removing data at the source is safer still.

**Verify.** In a test environment, make the store unreachable under load: applications are unaffected, the pipeline reports its drops and recovers without a flood that breaks the store. Send a record containing a made-up marker shaped like a secret and search every destination for it.
