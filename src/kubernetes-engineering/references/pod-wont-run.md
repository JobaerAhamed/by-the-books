# Why is my pod not running, or restarting over and over?

Read the pod's status, then its events, then the logs of the run that failed, and change nothing until one of them names the cause. Print the current context and namespace first. Deleting the pod throws away its previous logs, and events expire, commonly after an hour.

```sh
kubectl config current-context
kubectl -n NS get pods -o wide
kubectl -n NS describe pod POD           # state, last state, exit code, events
kubectl -n NS logs POD -c NAME --previous # the run that died
kubectl -n NS get events --sort-by=.lastTimestamp
```

Logs and object definitions can hold secrets and personal data. Read what the question needs and do not paste values.

## What the status points to

| Status | Look at |
| --- | --- |
| No pod at all | Events on the ReplicaSet or Job. A quota, admission rule or failing admission webhook rejects the pod at creation, and the Deployment just shows zero ready |
| `Pending` | The scheduler's message: not enough requested CPU or memory, taints, affinity or spread rules, a volume claim that is not bound or is tied to another zone |
| `ContainerCreating` | Events: a missing ConfigMap or Secret mounted as a volume, a volume that will not attach, pod networking |
| `CreateContainerConfigError` | A referenced ConfigMap, Secret or key that does not exist |
| `ErrImagePull`, `ImagePullBackOff` | Exact image name and tag, pull credentials, registry reachability from the node, processor architecture |
| `CrashLoopBackOff` | Not a cause by itself. The process keeps exiting. Read the previous logs and the exit code |
| `Running` but not ready | The readiness probe's failure message in events |
| `Evicted` | The node ran short of memory or disk. The message says which |
| `Terminating` for a long time | A finalizer still on the object, or a node that stopped answering |

The restart delay starts at 10 seconds, doubles, and by default stops growing at 5 minutes. It resets after 10 minutes of clean running, so a fix can seem slow to take effect.

## Exit codes

- **137** is a forced kill. Check the reason: `OOMKilled` means memory. Otherwise suspect a failed liveness probe or a shutdown that outran its grace period.
- **143** means the process died on the stop signal. Something asked it to stop, so find who.
- **126 or 127** mean the command could not be executed or was not found, usually a wrong path or a missing shell.
- **0 with restarts** means a long-running service returned. Check that the command stays in the foreground.

## Memory kill or eviction

They look alike and need different fixes. `OOMKilled` is the kernel ending a container, which restarts in place. It happens when the container reaches its own memory limit, or when the whole node runs out. `Evicted` is the node agent removing a whole pod, and pods using more than they requested are early candidates. A controller creates a replacement elsewhere.

For a container at its limit, find out whether use climbs without end (a leak) or has a real peak that the limit does not cover. Raising the limit fixes only the second.

## Pending that will not clear

Compare the pod's requests with what nodes have left to allocate, which is what `describe node` reports as requests and not live use. A node can look idle and still be full. A request larger than any single node never schedules, and adding nodes of the same size does not help.

## When you cannot see inside

If the image has no shell, attach an ephemeral debug container (stable since 1.25) with `kubectl debug`, within the access you have. It shares the pod's network, and can target a container's process namespace. For a container that dies too fast to attach to, debug a copy of the pod with a different command, not the live one. The copy has the same secrets and may consume real work, so leave its traffic labels off.

In an incident on a live service, rolling back to the last good version usually comes before finding the cause. Check first that the old version can read what the new one has written. Capture `describe` output and previous logs first.

**Verify.** State the cause as one line quoted from events, logs or the last state, and show that the fix changes that line: the pod stays ready and its restart count stops rising for longer than the earlier failure took to appear.
