# Can we get the cluster back if the control plane is lost?

Keep two routes and rehearse both: restore the control plane's data store from a snapshot, and rebuild an empty cluster from version control plus volume backups. A snapshot that has never been restored is only a file.

## What a state snapshot holds and lacks

It holds the objects of the API at one moment. It does not hold:

- the data in persistent volumes
- the keys and configuration for encrypting secrets at rest, without which restored secrets are unreadable
- certificate authority and signing keys, and control plane configuration
- images, external load balancers, DNS records, disks and identity settings
- anything written after the snapshot

Back up each of those separately, outside the cluster and the account that could be lost, with restricted access. A snapshot contains every secret, so protect it like one.

Take snapshots often enough for the loss you can accept, before every upgrade, and alert on the age of the last good one.

## Restoring the data store

Where you run the store yourself (commonly etcd):

1. Stop all API servers.
2. Restore every member from the same snapshot, using a tool of the same major and minor version as the one that wrote it.
3. Restore with a revision bump and mark older revisions compacted, the restore tool's `--bump-revision` and `--mark-compacted` options. Otherwise controllers keep caches from the future and act on them.
4. Start the API servers, then restart the scheduler, controllers and node agents.

A quorum loss stops changes while running pods carry on, so there is usually no need to rush into a destructive step. First see whether members can be recovered.

## What goes wrong after a restore

After a restore, the state the cluster holds is older than what has happened outside it.

- Objects deleted since the snapshot come back, and controllers act on them: recreated jobs, restored access rights, old replica counts.
- Objects created since are unknown. Their pods are removed and their cloud disks and load balancers are orphaned.
- Rotated credentials and revoked bindings revert. Re-apply revocations first.

Compare against version control and cloud inventory before letting automation loose. Pause sync tools and scheduled work until then.

## Rebuild instead

For a hosted control plane you may have no access to the store. Then the route is rebuild: create the cluster, install add-ons in a written order (network, storage, name service, admission, secrets), restore and check the volumes while workloads that use them stay stopped, then let the sync tool start workloads, and move traffic. Started too early, a stateful set creates empty disks and workers begin on real jobs. It recovers only what is in version control. Find the rest now: hand-made secrets, live edits, objects created by people in a hurry.

## A way in when normal access fails

Keep an emergency credential and a documented path that does not depend on the cluster's own identity provider, name service or dashboards. Restrict it, log its use and test it.

## Rehearsing

Restore into an isolated environment with outbound traffic blocked. A restored cluster with working credentials can email customers, charge cards, or manage the production cloud resources. Record the time taken and what was missing, and fix the backups.

**Verify.** On a schedule, someone who did not write the procedure restores from the latest snapshot and, separately, rebuilds from version control. Count objects and data against a known marker written before the backup, and compare the time with the target.
