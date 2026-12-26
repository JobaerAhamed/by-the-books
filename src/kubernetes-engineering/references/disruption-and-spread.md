# How do I survive node drains and failures without blocking them?

For any service with two or more replicas, add a disruption budget that allows one pod to be evicted, and spread the replicas across nodes and zones. The first protects against planned maintenance, the second against sudden loss. Neither does the other's job.

## The budget

```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: api }
spec:
  maxUnavailable: 1
  unhealthyPodEvictionPolicy: AlwaysAllow
  selector: { matchLabels: { app: api } }
```

`maxUnavailable` keeps working when the replica count changes. A `minAvailable` equal to the replica count, or `maxUnavailable: 0`, permits no eviction: every drain of that node waits, and node upgrades stall. One replica with `minAvailable: 1` is the usual accident. A single copy that cannot be evicted needs an agreed manual step, not a silent block.

By default a running pod that is not ready can be evicted only while the application already meets its healthy count, so a crash-looping set can hold a drain forever. `AlwaysAllow` (stable since 1.31) lets unhealthy pods go. Keep the default where an unready pod still holds the only good copy of something.

For quorum systems, derive the number from tolerated loss: three members tolerate one.

The budget limits only evictions requested through the eviction interface, such as drains and node consolidation. It does not limit your own rollout, a direct pod delete, a node failure, or removal by a node under resource pressure. Preemption by higher priority pods honours it only when it can. Failed pods still count against it.

## Spread

Three replicas on one node are all lost when that node fails.

```yaml
topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: ScheduleAnyway
    labelSelector: { matchLabels: { app: api } }
    matchLabelKeys: [pod-template-hash]
  - maxSkew: 1
    topologyKey: kubernetes.io/hostname
    whenUnsatisfiable: ScheduleAnyway
    labelSelector: { matchLabels: { app: api } }
    matchLabelKeys: [pod-template-hash]
```

`ScheduleAnyway` is a preference. `DoNotSchedule` is a rule, and during a zone outage it can leave replacements `Pending` when you most need them. Use the hard form only when co-location is worse than fewer copies. `matchLabelKeys` (on by default since 1.27) counts each rollout revision separately, so old pods do not skew the new ones.

Spread applies when a pod is scheduled. It does not move running pods, so after a node returns or a scale-down the placement can be lopsided until the next rollout.

A volume bound to one zone pins its pod there, whatever the spread says.

## When a node stops answering

The cluster first needs time to mark the node. By default its pods are then evicted after another 300 seconds. Capacity is short for those minutes, so run enough replicas to lose a node's worth.

## Priority

Define a few named priority classes: platform components, user-facing services, batch. A higher class that cannot be scheduled removes lower pods to make room, which makes batch a buffer for the services. Use `preemptionPolicy: Never` for work that should jump the queue without killing anything. If everyone can claim the top class, it means nothing, so restrict who may use it through quota or admission rules.

## Existing workloads

Before a maintenance window, list budgets showing zero allowed disruptions and fix each with its owner. Do not delete a budget to get a drain through without knowing what it protects.

**Verify.** `kubectl get pdb -A` shows at least one allowed disruption for every healthy application. In a test cluster, drain a node under load: it completes and no request fails. Check `kubectl get pods -o wide` for replicas on different nodes and zones.
