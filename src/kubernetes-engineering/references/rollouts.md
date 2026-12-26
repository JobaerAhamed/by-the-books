# How do I release a change, and what will undoing it not undo?

Use a rolling update with `maxUnavailable: 0` for a request-serving service, make old and new versions able to run together, and put every configuration change into the pod template so that it rolls out and rolls back like code.

## What the rollout does and does not check

It advances on readiness, plus `minReadySeconds` if set. It does not look at error rate. A pod that is ready and returns wrong answers replaces the whole fleet. `progressDeadlineSeconds` (600 by default) only marks the Deployment as not progressing. Nothing rolls back by itself.

```yaml
spec:
  minReadySeconds: 30
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 25%, maxUnavailable: 0 }
```

The defaults are 25% for both, surge rounded up and unavailable rounded down. Surge needs spare node capacity and extra connections to shared stores. Terminating pods come on top of the surge figure.

| Strategy | Choose when | Cost |
| --- | --- | --- |
| Rolling | Two versions can coexist | Mixed traffic during the release |
| Recreate | Two versions must never run together | An outage each release |
| Second Deployment as canary | A bad release is costly and you can watch a slice | Someone or something must judge and promote |
| Two full sets with a traffic switch | You need an instant switch back | Double capacity, and the stores are still shared |

A canary by replica count is coarse: one pod beside nine gets about 10%, less evenly with long-lived connections. Finer splits need weighted routing. Decide before release which measure, compared with the old version over the same minutes, stops it.

## Make configuration part of the release

A ConfigMap or Secret edited in place is not versioned by the Deployment. Running pods pick it up at random times or never, and `kubectl rollout undo` brings back the old template, which now reads the new content.

Give each version its own name and reference it from the template, or generate the name from a hash of the content:

```yaml
envFrom:
  - configMapRef: { name: api-config-7f3c }   # new content, new name, new rollout
```

Keep old versions while any revision you might return to refers to them. A pruning sync or chart upgrade that deletes unreferenced objects leaves the undone pods unable to start. Check what yours removes.

## Undo

`kubectl rollout undo deploy/api` restores the previous pod template. It does not restore:

- a database schema or data written in a new format
- configuration edited in place
- messages already published, emails sent, calls made
- other objects changed in the same release, such as Services, policies or autoscalers
- custom resource definitions and what their controllers did

So make schema and message changes in steps that each work with the previous version: add the new form, write both or read both, move the data, switch, and remove the old form in a later release. The point of no return is the removal, not the deploy.

If something syncs the cluster from version control, a manual undo may be reverted within minutes. Revert in the repository, or pause the sync on purpose and record it. A paused Deployment cannot be rolled back until resumed. Revision history keeps 10 by default.

## Existing services

If configuration is edited in place today, move one object to versioned names and prove an undo before moving the rest. If a release once needed downtime because versions could not coexist, fix that contract before changing the strategy.

**Verify.** In a test namespace, release under steady load with no failed requests. Release a version that fails readiness and see the old pods keep serving. Then release a good change to image and configuration, undo it, and confirm from inside a pod that both went back.
