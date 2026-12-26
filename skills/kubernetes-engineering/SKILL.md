---
name: kubernetes-engineering
description: "Use this skill for any Kubernetes work: before writing, changing or reviewing a manifest, chart or policy, and for any question about how pods or a cluster behave, such as restarts, pending pods, errors on deploy, undo, limits, autoscaling, secrets, access, jobs or volumes. It also covers running a cluster: tenancy, admission, upgrades, recovery. Not for deciding whether to use a cluster."
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# Kubernetes engineering

The cluster does what the manifest says without asking anyone, even at the worst possible moment. Many outages start with a default nobody chose. Look first at the current context and namespace, the cluster version, and the live object, which often differs from the file. Each arrow leads to the settings, versions and exceptions its line leaves out. Before you answer or write a manifest, open the one or two that match; skip them only for a quick question with little at stake.

**New workloads:** follow the defaults here. **Existing ones:** render, diff against the cluster, and change one thing at a time.

## Rules that settle most arguments

1. **Readiness takes a pod out of traffic, liveness has its container killed, normally to restart.** Neither checks a dependency all copies share.
2. **Requests are the truth the cluster plans with:** scheduling, autoscaling, quota and node count. Set them from measured use.
3. **A pod can be stopped at any time.** It keeps serving briefly after the signal, drains, and its work can be repeated.
4. **A budget must allow one eviction,** or node upgrades stall.
5. **Undo restores the pod template only,** not data, messages or configuration edited in place.
6. **A namespace separates names and does not isolate workloads by itself.** A Secret is encoded, not encrypted.

## Running an application

- **Pending, restarting, not ready:** status, events, then the previous container's logs, read-only. If a new release hurts users, undo it first, unless it changed data or messages the old version cannot read. → [pod won't run](references/pod-wont-run.md)
- **Errors during deploys, or restarts under load:** a short pause before stopping, then a drain inside the grace period. No database in the liveness probe. → [probes and shutdown](references/probes-and-shutdown.md)
- **Requests, limits, autoscaling:** a tested memory limit, a CPU limit only with a reason, and maximum replicas checked against the database's connections. → [resources and autoscaling](references/resources-and-autoscaling.md)
- **Releasing and undoing:** no unavailable pods, versioned configuration names, and schema changes that work with the previous version. → [rollouts](references/rollouts.md)
- **Drains and node loss:** a disruption budget for planned loss, spread for sudden loss. Neither does the other's job. → [disruption and spread](references/disruption-and-spread.md)
- **Settings, secrets, rotation:** secrets as files, a new name for each change, and a window in which old and new credentials both work. → [config and secrets](references/config-and-secrets.md)
- **What a pod may do:** its own service account without a token, not root, read-only filesystem, named network flows, images by digest. → [workload security](references/workload-security.md)
- **Jobs and schedules:** a deadline, harmless repeats, and an alert on the age of the last success. → [jobs and schedules](references/jobs-and-schedules.md)
- **Only one copy may run:** `replicas: 1` does not promise it. The receiver must reject a stale owner. → [single instance](references/single-instance.md)
- **A database in the cluster:** a managed service first, never a Deployment. A StatefulSet gives names and volumes, not replication or backups. → [stateful workloads](references/stateful-workloads.md)
- **Reviewing manifests or a chart:** the rendered output and the live diff, in order of what it can destroy. → [manifests](references/manifests.md)

## Running the cluster

- **Several teams or customers:** quota, limits, default-deny networking, access and pod security as one bundle; separate clusters or sandboxes for untrusted code. → [tenancy](references/tenancy.md)
- **Enforcing rules:** built-in levels, then declarative policies, a webhook last. Warn before deny, and exclude the webhook's own namespace. → [admission policy](references/admission-policy.md)
- **Upgrades:** one minor version at a time, control plane before nodes, after finding callers of removed interfaces. → [cluster upgrades](references/cluster-upgrades.md)
- **Node count, pools, spare room:** enough requested capacity to lose one node while another is drained. → [nodes and capacity](references/nodes-and-capacity.md)
- **Losing the control plane:** rehearse both a restore and a rebuild. A snapshot lacks volumes, encryption keys and everything after it. → [cluster recovery](references/cluster-recovery.md)

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

- Name the context and namespace in every command. The current one may be production.
- Read before you change. Deleting a pod loses its logs, and deleting a claim, a namespace or a resource definition can lose data.
- Do not print secret values, and treat `diff` and `describe` output as possibly holding them.
- Do not drop a budget, a policy or a finalizer to get past a block without its owner.

## Finish

Say which cluster version you assumed. Check the live object, not only the file. In a review, order findings by data loss, outage, access, then upkeep. Give the check that proves the change, such as a rollout under load with no failed request. Mention other problems without fixing them.
