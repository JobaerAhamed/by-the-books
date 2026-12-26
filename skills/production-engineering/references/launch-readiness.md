# Is this service ready to run in production?

Passing tests shows that it does what it should. Readiness is about what it does when something around it fails, and whether people can then act. Name what it must never do, such as hang, crash or lose data or money. Review by failure scenario, not by checklist completeness, and scale the effort to what an outage costs.

## Ask what happens when

| Scenario | Acceptable answer | Common gap |
| --- | --- | --- |
| A zone or the primary is lost | Failover has been exercised, and its data loss is known | Failover configured, never run |
| An instance dies, or is replaced | Users do not notice, or the gap is stated and accepted | One instance, or local state that dies with it |
| Each dependency is slow, wrong or absent, including name lookup, balancer and discovery | Named behaviour for each | It cannot even start without an optional one |
| A host is slow, its clock jumps or it vanishes | Losing any one host loses no acknowledged data, and its logs are already elsewhere | Ordering by wall clock, one special machine, an oversubscribed neighbour |
| Everything restarts at once | It comes up in dependency order or retries | A circular dependency: the deploy tool needs the service |
| Load doubles | Excess is refused, the rest works | No limit, unknown breaking point |
| It runs untouched for a year | Logs, temporary files, sessions, history rows and caches all have a limit or a purge. Certificates and tokens renew | A disk fills in month seven |
| Someone deletes data or a bug corrupts it | A restore has been performed and timed | Backups exist, none restored. Replicas copy the error |
| A release is bad | Undo exercised, time known | Undo documented only |
| The usual tools are down | Another way in, tested, with its own access path | Chat, login or the runbook runs on the failed platform |
| It fails at 3 a.m. | An owner is told, with a first action | No owner after the project ends |

Ask of each gap what a user would lose and how likely it is. Fix the ones that lose data or that nobody would notice. Accept the others openly, with an owner.

## Prove a few with real failures

Reading configuration finds missing settings, while injecting faults finds wrong assumptions. Pick the assumption that would hurt most if false.

1. State the expected behaviour and the signal that would show it.
2. Start in a test environment. Use a stand-in that accepts and never replies, trickles, returns garbage or returns success with an error body. An instant refusal tests the easy case.
3. Move to production only when test results cannot answer it, with the owner's authorization, a small reach, a stop condition, a tested way to stop, and people present.
4. Do not run one while the service is already unhealthy or its error budget is spent.

If the outcome in production is already known to be bad, fix it first. An experiment that confirms a known outage costs users and teaches little.

## Give responders something usable

A runbook helps when it begins from the alert: what the user sees, how to confirm, the safest first action with its exact command, what that changes, how to undo it and when to call whom. Leave out what the reader can look up. Have someone unfamiliar follow it during a drill, and fix each place they stop.

If the same manual action recurs, count its frequency and time. Automate when it grows with the service or happens at night. Automation that nobody runs until a crisis decays, so make it the ordinary route.

## Keep the bar in proportion

- **Prototype or internal tool**: an owner, a restore that works, a limit on growth and one alert.
- **User-facing**: the whole table, answered in a page or two.
- **Money, safety or irreplaceable data**: add drills on a schedule and independent verification that stored data is intact.

Do not block a launch over an item nobody can connect to a plausible failure. Do block on data loss that cannot be undone and on failures that would go unseen, unless the accountable owner accepts them in writing.

## Before there is anything to review

Raise these questions while the design can still change. Remove what the launch does not need, including unused features, dead code and wide interfaces, since each is something that can fail and must be understood at night.

**Verify.** Choose the two worst scenarios, make them happen in a test environment and compare with the written answers. Restore one real backup into an empty, isolated environment protected like production, with outbound messages, charges and jobs disabled, and open the result with the application.
