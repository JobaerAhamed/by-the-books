# Should this data store run in the cluster, and how do I keep its data?

Use a managed data service unless something requires otherwise. It takes over much of the backups, failover and upgrades, though restore testing, settings and version compatibility stay yours. Run it in the cluster when on-premises delivery, cost at scale or a missing offering demands it, and when a named person can restore it.

## Which workload type

A Deployment treats instances as interchangeable and their local disk as disposable. A database run that way can look fine until the first reschedule loses the data.

A StatefulSet gives each member a stable name, its own volume from a claim template and ordered operations. The headless Service that addresses members is created by you. It does not replicate data, choose a primary or take backups.

An operator is a controller that encodes the upkeep of one system, such as failover, resizing and upgrades. A package manager installs software, while an operator goes on operating it. Before adopting one, check which versions it upgrades between, what it does when members disagree, what happens to data if its custom resource is deleted, and which permissions it asks for. Writing your own for an application a Deployment handles well adds a program to run.

## Deleting and scaling

- Claims usually outlive a deleted or scaled-down StatefulSet, unless its retention policy removes them (stable since 1.32). Read `persistentVolumeClaimRetentionPolicy` before any cleanup.
- Deleting a claim can destroy the disk, depending on the volume's reclaim policy. For data you care about, set `Retain` and clean up by hand.
- Scaling down does not move data off the removed member. Do that in the system itself first.
- Re-creating a set with old claims brings back old data, which may surprise the new cluster.

## Stuck updates

An ordered rolling update stops at a member that never becomes ready. Reverting the template is often not enough: the set keeps waiting for the broken pod and never applies the good version. Delete that pod after reverting. Confirm which member holds the primary role and get approval first.

Set `updateStrategy.rollingUpdate.partition` to update only the highest ordinals first, check them, then lower it.

## Node trouble

- A volume is often tied to one zone, so a replacement can only start there.
- A pod on an unreachable node is not replaced, because the set cannot know that it stopped, and two writers to one volume would corrupt it. Once you have confirmed the machine is powered off, the `node.kubernetes.io/out-of-service` taint (stable since 1.28) releases its pods and volumes. Force deleting without that check risks two members with one identity.
- Spread members and give them a disruption budget, or a drain can take several at once.
- A leader chosen inside the cluster does not stop a paused former leader from writing. The store must reject stale owners.

## Backups

Replicas copy a bad delete. A volume snapshot taken while writing is not by itself a consistent backup: use the database's own backup method, or quiesce first. Keep copies outside the cluster and its account, long enough to catch a slow corruption.

## Existing stores

If one runs on a Deployment or without tested backups, take and restore a backup before changing anything about its shape. Migrate by copying into a new set and switching, keeping the old volume until the new one is proven.

**Verify.** In an isolated test cluster with disposable data, delete a member and drain its node while writes continue. Then restore from backup into an empty environment protected like production, with outbound messages, charges and jobs disabled. Count acknowledged writes before and after, and time both.
