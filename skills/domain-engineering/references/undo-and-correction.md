# Something has to be undone, corrected or deleted

First separate two requests that sound alike:

- **The world changed.** The customer cancelled, or the goods came back. The original record was true and stays. Add a new act: cancel, refund, return.
- **The record was wrong.** A clerk typed 1,000 for a payment of 100. The act never happened that way. This is a correction, and reports should not show it as a refund.

Recording a typo as a refund makes refund figures wrong and may trigger an actual payout. Recording a real refund as an edit erases the fact that money moved twice.

## Has anyone relied on it?

Check before changing anything: was it sent to a customer, exported, posted to accounts, paid, counted in a closed period, or used as input to another decision?

| Situation | Do |
| --- | --- |
| Nobody has seen or acted on it, it is not posted and no record-keeping duty covers it | Edit in place |
| Seen inside, no consequences | Edit with a record of who, when, old and new value |
| Others acted on it, or it is in the books | Leave it, and add a reversing entry and the right entry, linked to it |
| The reporting period is closed | Post the correction in the open period, pointing at the original, unless the owner of the books reopens the period |
| A legal duty to erase personal data applies | Follow that duty as far as it reaches. "We never delete" is not an answer to it. A duty to retain records can exempt some, so have the owner of the legal question say which |

For the typo above, the payment list reads +1,000 (posted), -1,000 (correction of the first), +100 (correct). The balance is right from the correction onwards, and anyone who saw 1,000 last week can find out why it changed.

## Two dates

Record when something took effect and when you learned of it (bitemporal history). An address change reported on 20 May, effective 1 May, answers two questions differently: "where did they live on 10 May?" and "where did we think they lived on 10 May?". In refund, tax and benefit disputes the first usually decides what was due, and the second explains whether the earlier decision was right on what was known.

Keep both dates only where people ask both questions. Payroll, insurance and pricing do. For most fields a change log is enough.

A backdated entry can invalidate decisions already made. List what was computed from the old value and let the business choose whether to recompute. Doing so silently changes amounts people were given.

## Reversing is an operation with rules

Give it a name, preconditions, a time limit and a permission, which are often stricter than for the original act. Then settle:

- **Partial reversal.** Two of five items come back. Model the quantity or amount reversed, and refuse a total above the original.
- **Repeat.** Two staff press refund. In one atomic step, check the remaining amount, refuse a refund whose identity is already recorded, and record this one. The amount alone does not catch a repeated partial refund.
- **Return state.** Reopening may lead to a state other than the one before, because a reopened claim may need a second reviewer.
- **What has already flowed out.** Goods shipped, points spent, a notice sent. State for each whether it is recalled, offset or accepted as lost.

Resetting the status field to its earlier value handles none of these. It is acceptable only when the forward step had no consequence anywhere.

## Delete

People say delete for hide, archive, end, cancel and erase. Ask what should happen to records that refer to it. A discontinued product has ended: it stays on old orders and cannot be ordered again.

## Verify

In a test environment, reverse the same thing twice and expect one effect. Reverse it in parts up to the full amount and then one unit more, and expect a refusal. Correct a value from a prior period and confirm that the earlier report can still be explained line by line.
