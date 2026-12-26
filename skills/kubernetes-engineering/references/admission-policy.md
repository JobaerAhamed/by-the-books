# How do I enforce rules on what teams deploy without breaking the cluster?

Use the built-in pod security levels first, then declarative validating policies, and write a webhook only for what neither can express. Roll every rule out as warn and audit before deny. An admission check sits in the path of every matching write, so its failure is a cluster failure.

## Choose the mechanism

| Need | Use |
| --- | --- |
| Standard pod hardening | Pod security labels on namespaces: privileged, baseline, restricted |
| Rules on fields of the object | Validating admission policy (stable since 1.30), evaluated inside the API server |
| Setting defaults | Mutating admission policy (stable in 1.36), else a mutating webhook |
| Rules that need outside data or signature checks | Webhook |

```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata: { name: require-digest }
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - { apiGroups: [""], apiVersions: [v1], operations: [CREATE, UPDATE], resources: [pods] }
  validations:
    - expression: "object.spec.containers.all(c, c.image.contains('@sha256:'))"
      message: "deploy images by digest"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata: { name: require-digest }
spec:
  policyName: require-digest
  validationActions: [Warn, Audit]     # later [Deny]; Deny and Warn cannot be combined
  matchResources:
    namespaceSelector: { matchLabels: { policy: enforced } }
```

This example skips init and ephemeral containers. A real rule checks every list, or it is bypassed.

## How pod security behaves

`enforce` applies to pods only. A Deployment that violates it is accepted and its pods are refused, visible as events. `warn` and `audit` also check workload objects, so set them first. Pin the `-version` label, or an upgrade can tighten the rules on its own. Only `restricted` refuses pods that run as root, and it skips that check for pods in their own user namespace (`hostUsers: false`), where root inside is not root on the node. No level requires a read-only root filesystem, so that needs a policy.

## The webhook that takes the cluster down

A webhook defaults to failing closed, with a 10-second timeout. If it matches pods and its own pods are gone, no pod can be created, including its replacement. The same happens through a dependency: the webhook needs the network or storage plugin, whose pods it also checks. A node failure or a restart of everything is when this appears.

- Exclude the webhook's own namespace and the cluster system namespaces with a `namespaceSelector`.
- Keep the rules narrow: named resources and operations, and match conditions.
- Set a short timeout. Run several replicas across zones with a disruption budget.
- Fail open for conveniences and defaults. Fail closed for security rules, and only with the exclusions above.
- Keep mutations idempotent, and validate the final object separately, since another webhook may change it after yours.
- Know the way out: who may delete the webhook configuration when everything is stuck. Write it down.

## Exceptions

Policies act on create and update, so existing violations stay until touched, and audit records never show an object nobody writes. Before enforcing, find them by listing and checking the live objects. For pod security, `kubectl label --dry-run=server --overwrite ns NS pod-security.kubernetes.io/enforce=restricted` warns about running pods without changing anything. An update to an old object may then be refused during an incident. Give each exception an owner and an expiry date in the binding or a label that tenants cannot set.

**Verify.** In a test cluster, apply a violating object and see the expected warning, then denial. Scale the webhook to zero and confirm that system pods and the webhook itself can still be created. Run the full set of existing workloads through a server-side dry run before switching to deny.
