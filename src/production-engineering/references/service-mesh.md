# The repository uses a service mesh, or someone proposes one

Open this only when manifests show a mesh or one is under discussion. Check every default below against the installed product and version.

## What it buys

- Traffic split by percentage without tying it to instance counts, so a 1% canary does not need a hundred instances.
- Encryption and identity between services without application changes.
- Timeouts, connection limits, ejection of failing instances, and injected faults for testing, set in one place.
- Uniform request metrics. Trace continuity still needs the application to pass trace headers from its incoming call to its outgoing ones.

## What it costs

- A steep learning curve and harder diagnosis, since every call now has more places to fail.
- A proxy per instance adds memory, latency and upgrade work at scale. Designs that put the logic in a client library or in the node's kernel avoid the per-instance proxy, in exchange for language coupling or kernel requirements.
- Some protocols behave badly behind a proxy, notably those where the server speaks first or that are not HTTP. Test each one before enrolling it.

Waiting is reasonable while the team is new to the orchestrator, and no mesh is fine when one team controls all services in one language with a shared library that already does these jobs. Where several languages need the same identity and traffic rules, the case is much stronger. Run one mesh, not several.

## Surprises in an incident

- **Hidden retries.** Some meshes retry failed calls by default. Application retries multiply with them. Read the effective policy and keep one layer.
- **Two timeouts.** The shorter of proxy and application wins, and the other layer may keep working on an abandoned call.
- **Start and stop order.** The application may call out before its proxy is ready, or lose the network while still draining. Check how the product orders them.
- **Encryption mode.** A permissive mode that accepts plain traffic helps migration and protects little. Move to strict after confirming that no legitimate caller still sends plain text, probes and external callers included.
- **Control plane down.** Proxies commonly keep their last configuration, but new instances may not get one. Where the control plane also signs identity certificates, renewal stops with it, so find out how long yours last. The time left to repair it is shorter than that, since they are already partly used.

**Verify.** In a test environment make one dependency fail and count the requests that reach it per user request. Stop the control plane and start a new instance. Roll the service under load and expect no errors.
