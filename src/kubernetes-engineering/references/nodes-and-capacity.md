# How many nodes, of what kind, and how much spare?

Keep enough spare requested capacity to lose one node while another is drained, use as few node pools as the workloads truly need, and let a node autoscaler add beyond that. Capacity is counted in requests, not live use: a node can be idle and full.

## Spare capacity

Plan for one planned and one unplanned loss together. With nodes of equal size, the rest must hold everything the two were running. Six nodes can safely be filled to about two thirds. Sixty can run much closer to full.

Check the arithmetic per zone as well. If a zone fails, can the remaining zones take its pods, and can they attach the volumes? A zonal volume cannot follow.

Losing a node takes time to notice: it is marked not ready, then pods are by default evicted 300 seconds later. Spare replicas cover that gap, not spare nodes.

## Autoscaling nodes

A node autoscaler adds nodes when pods cannot be scheduled and removes or merges underused ones. Both decisions use requests, so wrong requests give a wrong bill and wrong size.

- New nodes take minutes. For sharp peaks, keep headroom: run placeholder pods at a priority below everything else, which real work preempts at once.
- Removal evicts pods. Disruption budgets limit it, and a pod that cannot be moved pins a node.
- Set a maximum size and rate limits for removal. Automation acting on wrong data can shrink or grow a fleet fast.
- Keep critical and stateful pods where consolidation will not move them often.
- Alert on pods pending longer than a node takes to arrive. It means the autoscaler cannot help: a limit, a quota, or a constraint no pool satisfies.

## Pools

Start with one general pool across zones. Add a pool only for a real difference: special hardware, memory-heavy work, interruptible cheap capacity for work that tolerates it, or tenant separation. Each pool fragments capacity and needs its own upgrade.

A taint keeps other pods off. It does not attract the intended ones, which also need a node selector or affinity.

Larger nodes waste less on per-node agents and hold bigger pods, but lose more at once. Each node also has a cap on pod count (110 by default on the node agent) and on addresses, which small pods hit first.

## What a node really offers

Allocatable is capacity minus reservations for the system and node agent and the eviction threshold. Then subtract every per-node agent: logging, metrics, network, security. On a small node that can be a large fraction. Without system reservations, a busy node can starve its own agent and go not ready, pushing its load to the next one.

## Failing nodes

Cordon before investigating. Replace rather than repair, and keep no unique configuration on a node. If many go bad at once, stop automatic replacement and look for a shared cause such as an image, a certificate or an agent rollout.

## Existing clusters

Compare requested with used capacity per pool before buying. Often requests are inflated. Fix the largest first, keeping the spare rule.

**Verify.** In a test cluster or a controlled window, drain one node and power off another at peak load. No pod stays pending beyond the node start time and service measures hold. Then check the autoscaler returns to its earlier size.
