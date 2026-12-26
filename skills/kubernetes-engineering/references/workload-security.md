# What should this workload be allowed to do if it is compromised?

Give each workload its own service account with no token and no roles unless it calls the API, run it unprivileged with a read-only filesystem, deny network traffic except named flows, and deploy images by digest. Defaults differ between versions and distributions, so check the running cluster.

## Service account and roles

```yaml
apiVersion: v1
kind: ServiceAccount
metadata: { name: api }
automountServiceAccountToken: false
```

Do not bind roles to `default`: every pod that names no account uses it. Where the workload does call the API, prefer a namespaced Role with named resources and verbs. A RoleBinding to a ClusterRole stays inside the namespace. A ClusterRoleBinding does not.

Some grants amount to far more than they read as: `pods/exec`, creating pods, `list` on secrets, `nodes/proxy` even with `get` alone, `escalate`, `bind`, `impersonate`, creating service account tokens, editing admission webhooks, patching namespaces, and any wildcard. Read the rendered permissions of third-party controllers, charts and deployment tools before installing, since many ask for the whole cluster, and give each controller its own namespace.

## Pod settings

```yaml
securityContext:                 # pod
  runAsNonRoot: true
  seccompProfile: { type: RuntimeDefault }
containers:
  - name: api
    securityContext:
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities: { drop: [ALL] }
```

Give an explicit writable volume for the paths the process needs. Avoid `privileged`, host network, host process or IPC namespaces and host path mounts. Mounting the container runtime socket hands over the node unless the runtime is rootless. Node agents may need some of these: isolate them in their own namespace. `hostUsers: false` puts the pod in a user namespace so that root inside is not root on the node (on by default since 1.33, stable in 1.36, needs node support).

Set a memory limit so one pod cannot starve its node.

## Network

Pods accept and send everything until a policy selects them. Policies are additive allows for each direction they cover.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: api }
spec:
  podSelector: { matchLabels: { app: api } }
  policyTypes: [Ingress, Egress]
  ingress:
    - from: [{ podSelector: { matchLabels: { app: web } } }]
      ports: [{ port: 8080 }]
  egress:
    - to: [{ podSelector: { matchLabels: { app: db } } }]
      ports: [{ port: 5432 }]
    - to: [{ namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: kube-system } } }]
      ports: [{ port: 53, protocol: UDP }, { port: 53, protocol: TCP }]
```

- Confirm the network plugin enforces policies. On some the object is accepted and does nothing.
- List real flows first: name resolution, metrics scraping, webhooks, external APIs, the cloud metadata address (block it unless needed).
- Whether an already open connection is cut by a new policy depends on the plugin.
- Traffic from the pod's own node and host-network pods is handled differently, and what happens to protocols other than TCP, UDP and SCTP varies by plugin.
- Policies match labels and addresses, not identity. Whoever can set labels can join an allowed group. Services must still authenticate callers.

## Image

Deploy by digest. A tag can move between two restarts of the same manifest. Pull only from registries you control, keep the image minimal, rebuild to pick up base fixes, and never bake a secret into a layer.

## Existing workloads

Turn on one control at a time in a non-production namespace, warn before enforcing, and watch the logs for writes to the filesystem and blocked connections. A workload running as root often needs only a numeric user and file ownership fixed in the image.

**Verify.** Against the cluster, not the file: `kubectl auth can-i --list --as=system:serviceaccount:NS:NAME -n NS`, plus a direct `can-i` for each forbidden action since the list can be incomplete. A connection from an unrelated test pod fails and from an allowed one succeeds. The workload still starts, resolves names and passes its probes.
