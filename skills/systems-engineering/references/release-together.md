# Teams or services cannot release independently

Services that must be deployed together are a **distributed monolith**: every cost of distribution with none of the independence. First locate what couples the releases. "The services are coupled" has several causes with different repairs, and merging or splitting fixes only some of them.

| What you find | Cause | Repair |
| --- | --- | --- |
| A must go out before B or B breaks | A contract changed incompatibly in one step | Release in stages: accept old and new, move callers, remove old |
| A table change needs several services released | Shared schema | One owner for the table and an interface for the rest |
| A library bump must reach everyone the same day | Shared domain code, or an unpinned version | Pin versions; stop sharing the domain types |
| Every feature needs work in both | The boundary cuts through a capability | Move the boundary or merge |
| Everything waits for a full end-to-end run in one environment | Test design | Contract checks per pair, a few core journeys end to end |
| One pipeline builds and ships all | Tooling | Build and deploy the changed units only |
| Several teams edit one service | Ownership | Divide it along what each team owns, or name one owner |
| Releases wait for a shared platform or gateway team | Domain behavior in a central component | Return the behavior to the services |

Read the last ten coordinated releases and assign a cause to each. Fix the most frequent cause.

## Staged release across a boundary

A caller sends `amount` as a number, and the receiver now needs `{value, currency}`.

1. The receiver accepts both and is released.
2. Each caller moves on its own date.
3. The receiver drops the old form after usage shows nobody sends it.

Rollback stays possible within limits. Once a caller sends the new form, the receiver must not go back to a release that lacks it, and once the old form is dropped, callers must not go back to sending it. So let each step settle past its rollback window before taking the next. The order still exists, but over days, with no joint window. Even one rolling deployment runs old and new code together for minutes, so this discipline is needed inside a single service too.

Staging has a cost, so do not turn every change into a programme. When one team owns both sides, both deploy in minutes and a brief failure is tolerable, a coordinated change may be cheaper. If that happens weekly, reconsider the boundary.

A repository is not a release unit: an atomic commit across two services does not deploy them together.

## When the coupling is between teams

Aim for one accountable team per service.

- If teams are fixed, choose boundaries they can own.
- If the boundary is clearly right and teams are not, say that the change is organizational and name who would have to decide it. You can recommend it; you cannot assume it.
- If a module in one deployable is enough, separate review ownership and faster partial builds may relieve the contention without a new service.

## One release train, several teams

Check why the train slips. If one team's changes fail and hold up seven others, hide unfinished work behind switches and make the change separately revertible first, since that takes days. If the part also has its own load or cadence, extract it. If the test suite is slow or unreliable, extraction moves that problem without solving it.

Verify by deploying one service on its own, with the versions around it unchanged, then rolling it back alone while still within its rollback window. Rehearse in an environment that mirrors production, and do it in production only as an approved release. Afterwards track the share of releases that needed another team. If it does not fall, the wrong cause was repaired.
