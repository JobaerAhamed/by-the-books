# How should a pod get configuration and secrets, and how do changes reach it?

Mount secrets as files, keep ordinary settings in a ConfigMap, and make a change roll out as a new pod template unless the application is built to reload. Decide one delivery method for each setting.

## A Secret is encoded, not encrypted

The values are base64, which anyone can reverse. Protection comes from who can read the object and how the store is configured.

- Encryption at rest in the cluster's data store has to be turned on by the operator. Many hosted clusters do some of it. Turning it on does not rewrite existing secrets, so they stay as they were until written again.
- `list` and `watch` on secrets reveal their contents, not only `get`.
- Anyone who can create pods in a namespace can mount any secret in it. Separate namespaces by trust.
- Do not commit a Secret manifest with real values. Keep the source of truth in a secret store, or commit a form that only the cluster can decrypt.
- Where the platform can issue short-lived workload identity, prefer it to a stored long-lived key.

## Files or environment variables

| | Environment variable | Mounted file |
| --- | --- | --- |
| Update | Fixed until that container is created again | Refreshed after a delay |
| Exposure | Inherited by child processes, shows up in dumps and debug pages | Read on purpose |
| Good for | Settings read once at start | Secrets, certificates, reloadable settings |

The delay for files is the node agent's sync period plus its cache, commonly a minute or so. A file mounted with `subPath` never updates.

Environment variables are read each time a container is created, so one that crashes takes the new value while its neighbours keep the old. That mix is how a bad edit shows up hours later.

## Restart on change, or reload

Default to restart: give the ConfigMap or Secret a name that includes a content hash and keep the earlier objects, so the change rolls out gradually, is checked by readiness and can be undone. A hash in a template annotation also starts a rollout, but undoing it does not bring the old content back. A versioned name can also be marked `immutable: true`, which stops accidental edits.

Reload in process when restarts are expensive, such as long-lived connections or large warm caches. Then the application must watch the file, validate the new content, keep the last good value if it fails, and report which version it runs. A watcher must cope with the file being swapped by a symbolic link rather than written in place.

## Rotating a credential

A file or restart updates pods at different moments, so there must be a window in which both values work.

1. Create the new credential while the old one stays valid.
2. Publish it and roll or reload.
3. Confirm from the server side that nothing still uses the old one.
4. Revoke the old one.

If only one credential can exist, plan the gap and the order. For certificates, alert on days to expiry of what the process is actually serving, not of what is stored.

## Defaults and startup

Keep safe defaults in code so the service runs on a laptop without the cluster. Refuse to start when a required value is missing or malformed: a new pod that fails stops the rollout while the old ones still serve. A missing referenced key already stops the container from being created, unless marked optional.

## Existing services

Do not move every variable to files at once. Move secrets first, and rotate any value that was committed or logged, since removing it from the file does not remove it from history.

**Verify.** Change a value in a test namespace and check inside each pod that all of them report the new one, without a manual delete. Undo and check again. Run `kubectl auth can-i list secrets -n NS --as=...` for accounts that should not read them.
