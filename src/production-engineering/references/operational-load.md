# Manual operations and interrupts are eating the team

Manual, repeated work that grows with load (toil) is a design fault to remove.

## Measure before changing

For two to four weeks record each interrupt: what it was, time spent, whether it needed judgment and whether it had happened before. Sort into defects to fix, steps to automate, requests to make self-service, noise to delete and real emergencies. The largest group sets the first piece of work.

Also chart the costs that never page: build and test time, deploy duration, upgrade effort. They worsen slowly with no crisis, so they are fixed only if someone is watching the trend.

## Protect engineering time

A ceiling on operational work keeps improvement possible. Half of the team's time is one possible starting point. Choose one that fits, and decide beforehand what happens above it, for instance that extra tickets or pages go to the developers of the service causing them, so the cost of a fragile design reaches those who can change it.

Give interrupts to one named person for a set period and leave the others uninterrupted. Do not count that person's period toward project dates, since each switch back costs far more than the request.

## When the team is already buried

Clearing the queue faster does not help if it refills. Lend someone outside the pressure to work alongside them: agree what reliability the service actually needs, separate avoidable fires from real work, fix one recurring source completely and explain each decision so the habit stays.

## Who carries the pager

Where a separate team operates a service, agree the conditions: the readiness it must meet to be taken on, the page volume that is sustainable and what returns it to its developers. Handing it back is a last step after the fixes were asked for and not made. It needs management agreement, never a silent drop of alerts.

Automation that acts on production needs limits, a log and an off switch. A manual step done rarely may be safer left manual and well written down.

**Verify.** The same record a month later shows fewer interrupts of the targeted kind, and no rise elsewhere. If the number only moved to another team, it was not removed.
