# How should this change reach live users?

Choose the exposure method from four facts: whether two versions can run together, whether the effect can be undone, how much must move at once, and whether there is enough traffic to judge a partial release.

| Method | Fits | How it is undone | What catches people out |
| --- | --- | --- | --- |
| Stop, replace, start | Versions cannot coexist and downtime is acceptable | Restore the old version and possibly its data | Downtime is real downtime even when announced. State its length |
| Rolling replacement | Compatible versions, routine change | Roll the old build through again | It advances on health checks. A build that starts well and answers wrongly reaches everyone |
| Small slice, then widen | Independent service, enough traffic, good signals | Send the slice back | Needs a comparison and halt rule, or it is a slow full release |
| Two full sets, then switch | Several parts must move together, or undo must take seconds | Switch back | Both sets usually share the data store, so data changes are not isolated. New-side workers may start consuming queues before the switch |
| Copy of live traffic, answers discarded | Checking correctness or load with no user exposure | Stop copying | Copied requests still write, charge and send unless those effects are stubbed, and they carry real user data to wherever they land |
| Dark code behind a switch | Separating install from exposure, or targeting certain users | Switch off | The switch does not undo data already written |

Every undo above assumes the old version can live with the data, messages and effects the new one produced. Check that before relying on it.

Methods combine. A common strong default for a networked service is to install dark, expose a slice, widen, then clean up. For a small, well-tested, trivially reversible change on a low-stakes system, the project's ordinary deploy is enough.

## Write the plan before starting

1. List what cannot be taken back: dropped data, rewritten formats, messages sent, external calls. Put those steps last and give them a forward-fix plan. If there is one, name the point of no return.
2. Name the first slice and why its failure is tolerable. Internal users first, then one instance, a few percent, a quarter, all, is a reasonable shape. Widen by roughly doubling or more, since tiny late steps add time and little information.
3. Set how long each step waits. Cover the slowest thing that could go wrong: a cache expiry, the hourly job, a leak that shows after a day. Memory growth is invisible in a ten-minute step.
4. State halt conditions on user outcomes and who or what acts on them.
5. Rehearse the undo before it is needed, with the same mechanism, in a test environment or as an approved step.

Releases nobody notices need no coordination and can happen in working hours. Release small batches. Forty changes in one release make a halt expensive and the cause ambiguous.

## Check it where it runs

A change is finished when seen working in production, since reading a diff does not show behaviour on real data. The measurement ships with the change: the author names the signal that should move and compares it with the previous version, with more care the closer the change is to stored data.

## Is safer release machinery worth building?

Price the alternative: yearly downtime at your own cost per minute, plus people's time on release nights, against building and running zero-downtime releases. Frequent releases repay less where each one carries certification cost.

## Exceptions

- **The change stops active harm.** When waiting costs more than a bad release would, the release's owner may approve shortening or skipping steps. Keep the undo and record what was skipped.
- **Too little traffic to compare.** Soak one instance for a stated time and drive it with synthetic requests from a marked test account, adding generated inputs where the input space is large. A recorded sample should span regions and times of day. Replay real inputs only with the data owner's approval and with writes, charges and messages stubbed.
- **Installed products and devices.** The slice is a set of sites or customers, chosen to cover hardware and configuration variants. If a bad update can cut off remote access, have the device keep the previous version and return to it by itself unless the new one confirms contact within a time limit, provided the previous version can still use what the new one wrote. A central rollback command cannot reach a device that is offline.
- **Regional or tenant isolation.** Advance one isolated unit at a time, so that a missed defect stays inside it.

In an unfamiliar stack, find out what advances the rollout by itself, what stops it, and whether stopping also reverses it. Many tools halt halfway and leave two versions live.

**Verify.** In a test environment release a build that starts normally but fails a user operation. The plan halts it at the first slice and the undo restores the operation within the stated time.
