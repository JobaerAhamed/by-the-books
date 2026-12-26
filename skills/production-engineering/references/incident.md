# Production is failing now: which action comes first?

Reduce harm with the safest action the operator has authorized. Diagnosis continues beside it, but the choice of action needs only enough facts to avoid making things worse. If the project has an incident process, run that and use this to fill its gaps.

## Collect the facts that change the action

Start with what changed: releases, flags, settings and jobs. Ask what users cannot do, when it began, how far it reaches and whether it is getting worse. The shape of the damage points at the lever:

| Shape | Likely area | First candidate |
| --- | --- | --- |
| Only instances on the new version fail | The release | Route traffic away from them if the rest can carry it, or roll back if safe |
| Every version fails from the same minute, no deploy | Flag, configuration, dependency, certificate, traffic mix | Undo that change, degrade around the dependency |
| Starts on a round hour or date | Scheduled job, expiry, quota reset | Stop the job, renew, raise the limit |
| One instance or zone | Local fault | Drain it, after checking the others can carry its load |
| One customer or one input, following traffic from instance to instance | An input that crashes its worker | Block or divert that input. A rolling restart feeds it to the next instance |
| Slowly worse for hours or days | Something accumulating | Restart in turns to buy time, and record it as unsolved |

A change that lines up with the start is a strong hypothesis, not proof. It is enough to act on when undoing it is safe and reversible.

A symptom can originate further down the stack than where it appears: the runtime, the virtual machine, the network, storage or the platform. When the application evidence does not explain it, state what the system should be doing, form a hypothesis one layer down and test it there.

## Compare the levers before pulling one

Prefer a lever that is reversible, narrow and already exercised, then compare speed. Accept a blunter one when harm is severe and it is clearly faster.

- **Flag off.** Usually the narrowest. Check that the off path still works and can read what the on path wrote.
- **Traffic shift.** Check the remaining capacity first. Moving a full region onto a half-full one can take down both.
- **Rollback.** Safe only when the previous build can start, read and write current state, serve current callers and process existing work without repeating effects or reopening a serious defect, and no corruption or intrusion is suspected.
- **Restart.** Clears wedged state and also clears evidence, caches and in-flight work. Restart in turns, not all together.
- **Add capacity.** Helps when the added resource is the constrained one. More instances against a saturated shared store make it worse.
- **Shed or degrade.** Say who loses what, and protect work already accepted.
- **Fail over a data store.** With asynchronous replication the new primary may lack acknowledged writes. The last lag reading only estimates how many. Where the old primary can still be read, compare its last durable log position with the replica's; where it cannot, the loss is unknown and the data owner has to accept that. Pick the replica that is furthest ahead, and make sure the old primary can no longer accept writes. Other systems may already hold IDs from the lost writes, and the new primary can hand the same IDs out again.
- **Fix forward.** Right when undoing is impossible, or slower and riskier than the fix.

To compare a fix with a rollback, count from now to recovered users: writing, review, build, tests, rollout and the chance that the first attempt is wrong. "Five minutes" is typically the typing. When the two are close, start the approved, safe undo and send the fix through the normal gates in parallel.

## Act so the result can be read

Make one change, say which signal should move and by when, then look. Two simultaneous changes leave nobody sure which one helped or hurt. If the signal does not move in the stated time, take back any mitigation that carries a cost and try the next.

Before destroying state, keep what is cheap: one failing instance out of rotation, a thread or heap dump, the logs that die with the instance. A dump can pause the process and holds live data, so take it from an instance already out of rotation where possible and store it with the same protection as production data. Skip this when each minute is costing users heavily and the evidence is also shipped elsewhere.

A plea to fix the outage authorizes looking at what is relevant, within the access already granted. It does not authorize using other credentials found along the way, reading restricted data or testing against live systems. For a command that changes production, state what it changes, its reach and its undo, then get a yes for that command, unless the operator already granted that specific action.

## When several people are involved

Declare it when customers can see the failure, a second team joins, or an hour passes with no progress. One person decides and does not type. Changes go through named hands only. Someone else writes updates at a promised interval, sent by whoever is authorised to speak for the service. Tell customers what does not work, what still does, what to avoid, such as paying twice, and when the next update comes. State no cause or recovery time that is not confirmed. If personal data may have been reached, the security and legal owners see it first. Keep a shared timestamped log including attempts that failed. Hand over command aloud and wait for acceptance.

## What remains after mitigation

Before closing, list what is still abnormal: a disabled feature, extra capacity, a draining backlog, failed work awaiting replay, records written wrongly during the window. Each needs an owner.

**Verify.** User-facing success, measured from outside if possible, has returned to its usual level for that hour and stayed there through one full cycle of whatever was failing. A dashboard that merely went quiet proves nothing.
