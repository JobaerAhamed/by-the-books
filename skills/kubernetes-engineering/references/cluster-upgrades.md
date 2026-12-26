# How do I upgrade the cluster without breaking workloads?

Upgrade the control plane one minor version at a time, then the nodes, after clearing every use of removed interfaces and rehearsing on a copy. Treat a control plane upgrade as one-way unless your provider documents a way back.

Upstream maintains the three most recent minors, with about a year of patches each. Falling behind turns one upgrade into several in a row.

## Order and skew

1. API servers. In a highly available setup they may differ by one minor during the change.
2. Controller manager, scheduler and cloud controller, which must not be newer than the API server.
3. Nodes: the node agent may be up to three minors older than the API server, never newer. The node proxy follows the same limit.
4. `kubectl` in people's hands and pipelines: within one minor of the API server.

Add-ons are not covered by these rules. Network and storage plugins, name service, ingress, operators and admission webhooks each have their own supported range. Check each, and upgrade those that must move first.

Node skew allows control plane upgrades to run ahead of nodes, but do not let it accumulate: a lagging node blocks the next control plane step.

## Removed interfaces

A removed API version makes clients and manifests fail after the upgrade, though stored objects are served in the newer version. Find callers in the live cluster, not only in the repository:

- the API server metric `apiserver_requested_deprecated_apis`
- audit events annotated `k8s.io/deprecated: "true"`, which show the caller
- rendered manifests and charts for every environment
- controllers and pipelines that run rarely, such as a monthly job

The metric shows only what has been requested since the server started, so look over a long enough window. Read the release notes for changed defaults and removed feature flags as well.

## Nodes

Drain a node before changing its node agent's minor version. Adding new nodes and draining old ones is safer than upgrading in place, since the old pool remains until you delete it. It needs spare capacity and does not move data on local disks.

Move a small canary pool first, wait through a normal traffic peak, then continue a few nodes at a time.

A drain waits on disruption budgets. Before starting, list those with zero allowed evictions and agree a fix with owners. Also find bare pods, which a drain refuses to remove unless forced and which nothing then replaces, and local scratch data, which is lost.

## Rehearsal

Build a cluster at the current version with the same add-ons, apply the real manifests, then upgrade it by the same procedure. Time it, and note every manual step. This is where a webhook that cannot start, or a plugin too old for the new version, should appear.

## Before you start

- A fresh control plane state backup, and knowledge of what it cannot restore.
- A freeze on unrelated changes.
- Stated stop conditions: error rates, pending pods, node readiness.
- A decision on who may pause, and what a half-upgraded cluster can safely stay at.

## If you are several versions behind

Do one minor at a time, verifying between steps. When the gap is large or the cluster is hand-built and undocumented, a new cluster and a gradual move of workloads can be safer than a long chain.

**Verify.** After each step, all nodes report the expected version and ready, no new requests hit deprecated interfaces, a test deployment can be created, scaled and reached through ingress, and business measures match the same window before.
