# How do I share one cluster between teams without them hurting each other?

Create every tenant namespace from one bundle that holds quota, default limits, default-deny networking, access and pod security, applied together from version control. A namespace by itself is only a name scope. Each missing piece is a hole.

## The bundle

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: payments
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/enforce-version: v1.34   # your cluster's minor
---
apiVersion: v1
kind: ResourceQuota
metadata: { name: compute, namespace: payments }
spec:
  hard: { requests.cpu: "20", requests.memory: 40Gi, limits.memory: 40Gi, pods: "100" }
---
apiVersion: v1
kind: LimitRange
metadata: { name: defaults, namespace: payments }
spec:
  limits:
    - type: Container
      defaultRequest: { cpu: 100m, memory: 128Mi }
      default: { memory: 256Mi }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny, namespace: payments }
spec: { podSelector: {}, policyTypes: [Ingress, Egress] }
```

Add a policy that allows name resolution and traffic within the namespace, and a RoleBinding that gives the team's identity group a role limited to this namespace. Bind groups, not individuals. Tenants must not be able to edit their namespace's labels, their quota or the baseline policies.

## Behaviour to expect

- Once a quota covers CPU or memory requests or limits, a pod that states none for that resource is rejected, unless a limit range fills it in. Deployments are still accepted, and the refusal appears only as a `FailedCreate` event on the ReplicaSet. Tell teams to look there.
- A default limit also applies to a container that sets only a request. One requesting more than 256Mi with no limit is rejected here, so large workloads must state their limit.
- Quota and limit ranges act when objects are created. Existing pods are unchanged.
- A surge needs quota too: a rollout can stall when the namespace is nearly full.
- Object counts and storage can be limited the same way, which stops a runaway loop from filling the data store.
- Restrict high priority classes by quota, or any team can outrank the platform.

## What a namespace does not isolate

- Nodes and the kernel. Pods of different tenants share both, so a container escape or a noisy disk crosses the line.
- Cluster-wide objects: custom resource definitions, storage classes, priority classes, admission webhooks, roles bound cluster-wide. One team's operator or definition affects all.
- The API server, data store, cluster name service and ingress, which all tenants load.
- The network, unless a policy is enforced by the plugin.

## Choose the strength by trust

| Tenants | Use |
| --- | --- |
| Teams of one company | Namespaces with the bundle |
| Sensitive or regulated workloads | Add dedicated node pools, with taints and admission rules that enforce placement |
| Untrusted code or external customers | Sandboxed runtimes with their own nodes, or separate clusters. A virtual control plane separates the API and cluster-wide objects only: tenants still share nodes |

A toleration only permits placement on a tainted node. Keeping a tenant there needs a node selector that admission adds, not one the tenant chooses. More clusters mean stronger walls and more to upgrade.

## Existing clusters

Do not apply default-deny and quota to a running namespace in one step. Set quota above current use with room for surge, add limit ranges, record real flows, allow them, then deny. Enforce pod security after a warning period. Change one namespace at a time, with its owner.

**Verify.** As a member of the team, try to read another namespace's secret, create a cluster-wide binding, exceed the quota and start a privileged pod: all refused. From a pod in another namespace, a connection to the tenant fails. A normal deployment still works.
