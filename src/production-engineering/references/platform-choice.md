# Do we need more platform than we run today?

A new orchestrator, mesh or control plane is software to operate, justified by a pain the team can name.

## Start from what already works

- If the current deployment meets its availability target and releases are safe and repeatable, keep it.
- If the workload fits a managed application platform or a function service, use that and skip the cluster.
- If isolation and packing matter and neither fits, containers are a sound middle ground. Prefer a managed cluster to one the team must run itself.
- A handful of services rarely needs a cluster. Each added technology competes for the learning time that the distributed system itself already takes.

One thing pays off early once work spans more than one process: logs collected in one place. Without it a failure that crosses services cannot be followed.

Reverse the default toward more platform when a named problem recurs: releases that take people hours, instances placed by hand, capacity that cannot follow demand, or many teams rebuilding the same delivery and telemetry plumbing differently.

## Take the smallest control plane that removes the pain

A control plane manages software and serves no user data. It is optional and it costs: upgrades, its own outages, access control and on-call. Buy only the level the problem needs, and treat tooling that builds or deploys production as production, since its failure stops fixes from shipping.

Ask of each candidate which workloads and failure cases it is bad at. A product sold as general purpose is usually built around one pattern of use.

## A shared path for many teams

With several teams, a supported default that ships tracing, identifier propagation, health checks, load limits and security policy removes repeated work and the inconsistency that slows incidents. It makes new services production-ready without staffing each one by hand. Treat the teams as customers, say which opinions are fixed, and give a way out for the workload that does not fit. With one or two teams this is usually premature.

## Moving existing systems

Decide per system: retire it, keep it, move it unchanged, move it onto managed pieces, replace it with a bought product, or restructure it. One answer for the whole estate is usually wrong for part of it. Move an edge component and one service first, and measure the latency added where calls now cross a network boundary, since a chatty path can break its target that way.

Portability is narrower in practice than in principle. What the team assembles around the platform ties it down as much as the platform does.

**Verify.** Write the pain, the measure that shows it and the value expected after the change. Run one low-risk service on the candidate, including an upgrade of the platform, a rollback and a failed-node drill, and compare the measure and the hours spent operating it.
