# A failure must be written up so others learn from it

This is for explaining an investigated failure. If the cause is still unknown, say so and leave diagnosis to that work.

Write an incident review around the information responders had at each moment and how the system made the outcome likely, listing contributing conditions and naming no culprit. End with a few actions that change tooling, guardrails or detection, each with an owner and a due date, since a reminder to be careful changes nothing. Incidents below a threshold agreed in advance can be logged and tagged for pattern analysis without a full review.

## Rebuild the choice as it looked then

For each important moment, record the time and source, what was visible, what was expected and what was done. Hindsight joins facts that nobody had together. "Ignored the warning" may mean that 300 similar warnings had arrived that day and one was different.

| Draft says | Ask |
| --- | --- |
| "Human error" | What made this action easy, and why was it not caught or undone? |
| "Failed to follow the runbook" | Was it available, current and possible under those conditions? |
| "Should have noticed" | What did the screen or alert show? |
| "Root cause was the bad deploy" | What allowed it in, delayed detection and widened the effect? |
| "Retrain the operator" | What change would make the next capable person safe on a tired day? |

A cleanup script that defaults to production and deletes without showing a count has at least two system conditions: a dangerous default and no confirmation of scope. Requiring the environment explicitly, showing the target count and capping a deletion are stronger actions than a reminder. Training can support those changes when knowledge was truly missing. It is weak as the only barrier.

## Give each reader what they need

Start with impact, duration, present state and what readers must do. Then give timeline, contributing conditions, what limited the damage, actions and open questions. Use roles in the account and named owners for future actions. Do not remove an error from the timeline to protect feelings. Describe the action without judging the person.

Choose a few actions tied to the conditions. State owner, date and evidence of completion. "Improve monitoring" cannot be completed. "Alert when deletion exceeds 1 percent of customers, tested with a dry run" can. If an owner or date is not supplied, mark it unassigned instead of inventing one. Put strong ideas you will not fund in a declined list with the reason.

## Before wider sharing

- Remove personal data, secrets and customer names that are not needed.
- Withhold exploitable detail until the weakness is closed or its owner approves.
- If a legal hold, regulatory report, claim or employment investigation applies, let the responsible adviser approve the document and distribution. Keep original records unchanged.
- Separate confirmed statements from inference. If the evidence does not show who ran a command or why, say that.
- Treat suspected sabotage or falsification in its own process. The learning document can still describe technical barriers without accusing anyone.

Some near misses deserve a write-up because luck was the last barrier. A minor, well-understood event may need only a log entry. Judge by possible harm and what can be learned.

**Verify.** Search for "careful", "should have", "failed to" and "human error". For each hit, check whether the sentence explains the conditions or only judges the outcome. Then walk through the timeline on paper, re-running nothing, as if the proposed actions had been in place. If none would have prevented it, shortened it or reduced its harm, the actions do not match the account.
