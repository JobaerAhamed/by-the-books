# The project uses OpenTelemetry, or is considering it

Open this when dependencies or collector configuration show it, or adoption is the question. Check maturity of each signal and language library, since they differ.

## Whether to adopt

It is the common neutral standard for instrumentation, so code need not be rewritten to change the store. The cost is a wide set of concepts and configuration. It fits well with several services or languages, or when changing stores is likely. A single service with a working library that answers its questions has little to gain now.

## A workable order

1. Turn on automatic instrumentation for the web framework and clients, after checking in a test environment what it captures. It gives request paths and dependency timing for little work and knows nothing about your business.
2. Set the service name, version and environment as resource attributes. Without them data from releases cannot be told apart.
3. Add attributes to the existing spans, such as tenant, size and outcome class. This usually pays more than adding more spans.
4. Add your own spans around work that takes time or fails on its own.

A trace-first design keeps rich detail on spans and derives or adds metrics for alerting and long history. If traces are sampled, derive counts before sampling.

## Traps

- Context propagation must use the same format on both sides. It is commonly lost at queues, background tasks and hand-written clients, which leaves disconnected traces.
- Batching export buffers spans and drops them when full. Flush on shutdown, or the last records of a short job or a normal stop vanish. A crash or forced kill runs no flush, so keep the export delay short and rely on a start record or platform logs for those cases.
- Attribute names follow shared conventions that have changed over versions. Upgrading a library can rename a field that alerts depend on.
- Attributes on metrics create series. The label arithmetic still applies.
- Automatic instrumentation may capture URLs, query text or headers. Check what leaves the process before production.

**Verify.** Send one request across every service and one queue and see a single connected trace with the version on it. Compare latency and memory with instrumentation on and off.
