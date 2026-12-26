# The request names a feature, and the problem is unstated

**Decide first whether to reopen it.** Three facts settle this: who is asking, what it costs to build and keep, and what it costs to undo.

| Situation | Action |
| --- | --- |
| The owner asks for a small, reversible change | Do it, with one line on the problem you inferred |
| The owner asks for something costly or hard to undo | Recover the problem, compare options, recommend, let them choose |
| Someone relays a request for others ("sales wants") | Find the person with the problem before sizing anything |
| The owner has already weighed it and gives the reasons | Take the decision as made; raise only a consequence they appear not to know |
| They asked for an opinion or a review | Give that and change nothing |

**Recover the problem from an incident.** Ask for the last time it happened: what the person was trying to finish, what they did instead, and how long that took. "We need an export button" is a fragment. "Every Monday an account manager copies 40 rows into a sheet because finance cannot open the system" is a problem, with an actor, a frequency and a cost, and it points to answers the button does not: give finance access, or send the figures on a schedule.

A useful check is to write the problem without the feature's name. If the sentence collapses to "users cannot export", you have restated the solution as an absence. Go back to what they do with the result.

**When the reason is not available**, work backwards from the parts of the request. A required field suggests somebody downstream lacks a fact. A dashboard suggests a decision made without information; ask which decision, and what they would do differently on a bad number. If no reading would change any action, the dashboard has no job yet. An approval step suggests a past mistake; ask what the mistake was and whether approval would have caught it.

**Compare at least three answers**: the request as stated, a smaller or neighbouring fix, and leaving things alone. Give each the same treatment, including what it costs to support and explain while it exists. The easy distortion is to price the alternative in detail and wave the requested one through, or the reverse. Two shortcuts are often missed: the need is already served by something people cannot find, or by a change in who has access.

**When the requested feature is the right answer.** The requester may do this work daily and have tried the alternatives. If the incident, the frequency and the failed workarounds support it, say so plainly and move on. Finding a cleverer solution is not the goal. Watch too for the familiar answer applied by habit: a pattern common in other products may solve a problem this context lacks.

For embedded, regulated or physical products, judge size by what undoing takes (a field visit, a recertification, a printed manual), not by lines changed.

**Verify.** Read the problem sentence to the requester without mentioning the feature. If they correct it, you have learned something before building. If they cannot be reached, mark the problem as inferred. Then check that the recommendation would change if the problem turned out to be different; if it would not, the comparison was decoration.
