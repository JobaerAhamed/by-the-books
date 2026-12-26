# Writing up an incident so it changes something

If the project has a review template, fill that one.

Write an incident review around the information responders had at each moment and how the system made the outcome likely, listing contributing conditions and naming no culprit. End with a few actions that change tooling, guardrails or detection, each with an owner and a due date, since a reminder to be careful changes nothing. Incidents below a threshold agreed in advance can be logged and tagged for pattern analysis without a full review.

Suspected misconduct or an intrusion goes to the process that handles it. Mixing it into a learning review silences the next honest account.

## Rebuild what people could see

For each decision in the timeline, record what the responder knew then, not what the review knows now. "Should have noticed" is hindsight. "The deploy page showed green while search errors were on a different dashboard" is a condition that can be changed.

Separate three things a single "root cause" line hides:

- **Trigger**: what set it off at that minute.
- **Conditions**: what had been true for weeks and let the trigger do harm. A missing limit, an untested path, a silent alert.
- **Duration**: why it lasted as long as it did.

The trigger is often the least useful to fix, since the next one will differ.

Split the elapsed time into harm began, detected, understood enough to act, mitigated, fully recovered. The longest gap is where the cheapest improvement usually sits. If 37 of 52 minutes passed before anyone was paged, better detection beats a better test for that one bug.

Serious incidents usually need several weak layers to line up (the Swiss cheese model), so closing any one hole would have stopped this one, and strengthening several protects against the next.

## Turning findings into actions

| Draft wording | Condition underneath | Stronger action |
| --- | --- | --- |
| Engineer ran the wrong command | Production and test looked identical, no confirmation of scope | Command prints target and count, refuses above a cap |
| Reviewer missed the config error | Nothing parsed the file before release | Load it with the real reader in the pipeline |
| Do not deploy on Fridays | Nobody would have been told of a failure | Alert on lost successes, halt the rollout on it |
| Improve documentation | Step was needed under stress at night | Automate the step, or link the runbook from the alert |

Prefer, in order: remove the hazard, make the failure harmless, detect it sooner, document it. Reminders rarely survive a year.

Keep the list short enough that it will be finished, commonly three to five. Each action has one owner, a date and a statement of what would have gone differently with it in place. If nobody can say, drop it. Record rejected ideas with the reason, so the next review does not restart the debate.

## Look across incidents

One review explains one event. Tag every incident and page with trigger type, detection source, affected dependency and whether the page was useful. Read the tags together every month or quarter. Three minor events with the same missing timeout deserve more than one large, unique failure.

Near misses, where luck or a person's intuition prevented harm, are worth the same questions at a fraction of the cost.

A readiness checklist item earns its place by tracing to something that happened or to a severe failure that is plainly possible. Remove items nobody can explain.

**Verify.** Hand the draft to someone who was not there. They can say when harm started and stopped, why each decision looked reasonable, and which action would have shortened the event. No sentence depends on a person being more careful. Later, check that closed actions link to the change that closed them.
