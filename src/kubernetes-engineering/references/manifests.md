# What should I check before these manifests reach the cluster?

Review the rendered output, not the template, and check it in order of what it can destroy. Then compare it with what the cluster already runs, because the file and the live object often differ.

```sh
kubectl kustomize overlays/prod > out.yaml      # or your templating tool's render step
kubectl apply --dry-run=server -f out.yaml      # schema and admission, nothing saved
kubectl diff -f out.yaml                        # what would actually change
```

Check the context and namespace first. The diff can print secret-derived values, so treat its output accordingly.

## By consequence

**Can lose data or cannot be undone**

- Removed or renamed objects, especially volume claims, namespaces and custom resource definitions. Deleting a definition deletes every object of that kind.
- Reclaim and claim retention policies. A sync that prunes what is missing from the files.
- A changed `selector`, which is immutable on Deployments and forces a delete and re-create.

**Can take the service down**

- Missing or changed labels that a Service, budget or network policy selects on.
- Probes that check dependencies, or a liveness window shorter than startup.
- Memory limit below observed peak. Requests no node can fit.
- A disruption budget that allows zero evictions.
- `replicas` set on a workload an autoscaler owns.
- A new ConfigMap or Secret key that does not exist yet in the target.

**Widens access**

- New roles or bindings, wildcard verbs, cluster-wide scope, host mounts, privileged settings, a Service exposed outside the cluster, a removed network policy.

**Degrades later**

- No requests, image by moving tag, one replica, no spread, settings edited in place.

## Templating

Keep the differences between environments small and visible: a base with a few overlays, or one chart with a short values file each. A template with a switch for everything can produce combinations nobody has rendered. Render every environment in CI and validate the results against the schema of the cluster version you run, including your custom types. Pin the version of third-party charts, and read what a new version changes in the rendered output before taking it.

## Drift

Hand edits, admission webhooks that add fields, defaulting, autoscalers and operators all make the live object differ. Before applying over an old cluster:

- Ask which differences someone made on purpose, often during an incident, and bring them into the files or drop them knowingly.
- Know which tool owns each field. Server-side apply reports a conflict instead of overwriting another manager's field. Forcing it takes ownership, so find out why the other wrote it first.
- A controller that syncs from version control will revert manual changes. Make the change in the repository.

If the cluster holds objects no file describes, export them, remove the status and generated fields, review, and commit before you start managing them. Turn pruning on last.

## Repositories you did not write

Follow the existing layout and tool. Introducing a second way to render is a cost that needs its own reason.

**Verify.** The server-side dry run passes, the diff contains only the changes you can explain, and after applying, `kubectl rollout status` succeeds and a second diff is empty.
