## What it does

A cluster carries out your manifest without asking, and outages often start from a default nobody chose. This skill covers running applications on Kubernetes and running the cluster. It gives advice and ways to check it, and does not scan your manifests.

## When to reach for it

Use it for a manifest, chart or policy, or when a pod or cluster misbehaves.

| What you have | Reach for |
| --- | --- |
| A pod stuck in `Pending` or restarting | This skill |
| Failed requests on every deploy | This skill |
| A node upgrade that will not drain | This skill |
| Doubt whether you need a cluster | [Production engineering](skill:production-engineering) |
| Customers reading each other's records | [Security engineering](skill:security-engineering) |

Reliability targets also go to production engineering.

## How it works

1. The skill asks your agent to name the context and namespace, then check the version and live object.
2. For a fault, it reads status, events and previous logs before changing anything. A release hurting users is undone first, unless it changed data or messages the old version cannot read.
3. It opens one or two matching references, such as [rollouts](ref:rollouts).
4. It finishes with the version assumed and a check that proves the change.

Your agent reads the entry, then a reference only if the case needs it ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Roll out a configuration change as new pods** - reload in the process when restarts are expensive, as with long-lived connections. See [config and secrets](ref:config-and-secrets).
- **Set a tested memory limit but no CPU limit** - add one where the cluster requires it, tenants distrust each other or performance must be repeatable. See [resources and autoscaling](ref:resources-and-autoscaling).
- **Roll out a serving app with no pod unavailable** - versions that must never run together need `Recreate` and an outage. See [rollouts](ref:rollouts).
- **Protect one-at-a-time work from a second copy, which `replicas: 1` does not rule out** - work harmless to repeat, such as refreshing a cache, needs no such protection. See [single instance](ref:single-instance).
- **Use a managed database** - on-premises delivery, cost at scale or a missing offering can put it in the cluster, if a named person can restore it. See [stateful workloads](ref:stateful-workloads).

## Get the most from it

Give the cluster version and rendered manifests, and for a fault the `describe` output, events and previous logs, without secrets.

```text
Orders drops a few requests on each deploy. Here is the Deployment.
Set requests, limits and autoscaling for the worker from these metrics.
Plan our upgrade across two minor versions and list what could block a drain.
```

[The install page](doc:install#tell-your-agent-to-use-them) has a line that makes your agent more likely to open the skill.

## Common questions

**How is it different from production engineering?**

[Production engineering](skill:production-engineering) decides whether to run a cluster. This skill starts once Kubernetes is the answer.

**Will it delete or restart things?**

It asks your agent to read first and get a clear yes before touching a live system.

**What if your constraint rules a default out?**

Say so; the reference may name the exception. Your version's documentation wins where they disagree.

## It's working if

- Commands carry an explicit context and namespace.
- A diagnosis quotes the event, log line or state that names the cause.
- Undo advice says what a rollback will not restore.
- Secret values never appear in the answer.

## Where it fits

This applies once you have chosen Kubernetes.

```text
systems-engineering → kubernetes-engineering → security-engineering → production-engineering
```

[Systems engineering](skill:systems-engineering) shapes the services and this skill runs them. [Security engineering](skill:security-engineering) then checks identity and permission changes, and [production engineering](skill:production-engineering) covers operation. Its decision on whether to use a cluster comes earlier than its place here.
