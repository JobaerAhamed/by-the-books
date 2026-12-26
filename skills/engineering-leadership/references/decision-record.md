# A decision must survive questions later, or someone wants to reopen it

## Decide whether to record it

Record a choice that is expensive to reverse, limits other teams, breaks an expected convention or is likely to be questioned after its authors leave. Skip choices plain from the code or trivial to undo. A record for each small choice makes the important ones hard to find.

Use the project's format and location. If none exists, keep one short page beside the affected work:

- **Situation.** The need and limits at that time.
- **Decision.** One clear sentence, status, date and decider.
- **Alternatives.** Serious options and why each lost.
- **Consequences.** What becomes harder or is knowingly accepted.
- **Assumptions.** Facts it depends on, with values.
- **Revisit when.** Something observable, such as "deploys wait over a day for two consecutive weeks". "If circumstances change" gives nobody a signal.
- **Checked by.** The test, review rule or person that will notice drift, where one exists.

Record dissent that identifies a risk, in terms its holder accepts. Do not record private arguments or personalities.

When documenting an old choice, distinguish what a source shows from what you infer. "Reason not found" is useful. A plausible story presented as history will mislead the next reader. A chat message or email can be evidence, but copy the decision to the place people search. Treat records like code: beside what they describe, with an owner, reviewed, and removed or marked when dead.

## Decide whether to reopen it

Read the original before replying. Then use the reason for the request:

| What changed | Response |
| --- | --- |
| The recorded trigger was met | Reopen the affected question. |
| A stated assumption is false, but the trigger was not met | Ask whether that assumption still supports the result. This is legitimate review, and may end in the same choice. |
| A new option or materially lower cost appeared | Do a short comparison before a full reopening. |
| Harm, law or security obligations changed | Take it to the responsible owner now. Meanwhile contain exposure only by steps already authorised. |
| Someone new prefers another option | Share the reasons and ask which one no longer holds. |
| No record exists | Reconstruct what you can. Do not call it settled on memory alone. |

Suppose a record assumed fewer than 25 engineers and set review at 40. At 31, the review trigger has not fired but a supporting fact is false. "It was settled" is wrong, and so is "the decision has failed". Check what the 25 was protecting against and whether that effect is now visible.

Keep reopening narrow: one question, the changed facts, a reviewer with authority and a date. The current choice stays in force meanwhile unless continuing would cause material harm.

If the choice changes, add a new record and link both ways. Rewriting the old one destroys the reason people acted as they did. Minor corrections can be made with a visible note.

## A rule nobody can explain

Look at history and ask the people it affects before removing it. If no reason appears and the rule's owner agrees, try removal where it can be observed and reversed. For security, retention or regulatory controls, get the responsible owner's answer first, since failure may be silent.

**Verify.** Someone absent from the discussion should be able to explain why the leading alternative lost and name an observation that would reopen the choice. For a reopening request, cite the exact assumption or trigger that changed, or say none has been shown.
