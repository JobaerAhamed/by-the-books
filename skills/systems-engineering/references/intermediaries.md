# Logic or a new layer is proposed for a gateway, mesh, broker or shell

Shared infrastructure should do what is the same for every service and needs no knowledge of the business.

| Belongs in the shared layer | Belongs in a service |
| --- | --- |
| Routing by host, path or version | Routing on the meaning of the payload |
| Encryption, verifying a token | Whether this user may see this invoice |
| Coarse rate limits, size limits | Plan quotas that sales can change |
| Metrics, trace headers | Calculations, prices, eligibility |
| Timeouts and connection limits | Workflow steps, compensation |

The reason is ownership. A discount rule in a gateway needs a change to a component every team depends on, in a configuration language that is hard to test, and a mistake stops all traffic. After a year the gateway can no longer be replaced, because nobody knows which rules it holds.

Retries sit on the line. The layer can perform them, but only the service knows whether an operation may be repeated. Enable them per operation, not for all requests, and check that the client does not retry as well.

Verifying who the caller is at the edge does not remove the need to authorize inside. A service reached by another route would otherwise trust anyone.

Sort the traffic first. What arrives from outside (north-south) is untrusted and identifies a user, which suits a gateway. What passes between services (east-west) identifies a machine, which suits a library or a mesh.

## Combining responses for clients

A mobile client that needs one response instead of six has a real need. Give it a backend for that client or product, with source code, tests, an owner and its own release. That is a service, and it may know the domain's vocabulary. It should arrange and trim, while price and permission rules stay with their owners.

Use one per client type or product area when their needs differ. A single one for all clients becomes the shared component again. Two clients with nearly the same needs can share one.

Exceptions: a small product with one team can host simple aggregation in whatever it already runs, since there is nobody to coordinate with. A gateway may translate a protocol for a legacy partner when the mapping is mechanical and temporary.

## Is a new layer needed at all?

Start from the requirement and take the least that meets it.

1. One entry point, simple routing and encryption: the load balancer or proxy already present.
2. Outside consumers with keys, quotas and several backends: a gateway product.
3. Consistent encryption, identity and traffic rules among many services in several languages, with people to run it: a mesh.
4. The same in one language: a library is usually enough.

Each layer also adds a place where a fault can sit below the level at which its symptom appears, so whoever is on call has to be able to inspect the layer itself, not only the service above it.

These are hard to remove once every service depends on them. Prefer an established product to writing one. Run several instances across failure zones. Before adopting it, ask who is on call for it, what happens to traffic when it or its control component fails, and how a configuration change is tested and withdrawn. Decide for each check whether failure blocks or admits traffic: an authorization check should block, while a metrics call should not.

Keep service-to-service calls off the public entry point. That detour adds latency and cost, and makes one component a dependency of all. A policy that requires inspection there is a legitimate exception.

## The same question in other places

- **Broker:** filtering by topic is delivery. Transformation scripts and branching rules in the broker are application code without tests.
- **Application shell that hosts several front-end parts:** composition, routing and sign-in. If adding a feature to one part requires a shell release, knowledge has leaked.
- **Database triggers used for integration:** hidden workflow steps.

## Moving logic back out

Give the rule to the service that owns the fact, and run both and compare results without acting on the second. Switch with the approval of the owners of the layer and the rule, and delete the configuration only after an agreed period for switching back. Inventory the rest in the same way before planning to replace the product.

Verify by asking what would have to change in the shared layer for the next three business changes on the roadmap. The answer should be nothing, or a route.
