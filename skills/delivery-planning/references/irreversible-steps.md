# A step in the plan cannot be undone

Schedule the steps most likely to fail at the start, when abandoning the plan costs least, and the steps hardest to reverse at the end, after every check that could cancel them. Give each irreversible step an undo path or an explicit note that none exists. If the plan cannot learn what it needs without such a step, first look for a reversible experiment that teaches the same thing. Otherwise take the step early only with explicit authorization and every precondition met, and record why.

**Find the doors that close quietly.** Deleting data, sending messages, moving money and publishing an interface are easy to spot. These are missed more often:

- New code writes a format old code cannot read. From the first such write, reverting the release breaks on the new records. Old code can also rewrite a new record and drop the fields it does not know, with no error.
- Writes to the old form stop. Anything still reading it goes stale, and switching back misses the writes made since unless they can be copied or replayed.
- An upgrade converts files in place on first start.
- Other people build on a name, a URL or a price you published.
- Restoring a snapshot from Monday removes Tuesday's orders. Unless later changes can be replayed or single records extracted, a backup undoes damage by undoing everything since it was taken.

**First try to make the step undoable.**

| Step | Reversible form | What still cannot be undone |
| --- | --- | --- |
| Drop a table or column | Stop using it, then rename or revoke access, wait, then drop | The final drop itself |
| Bulk delete | Mark rows or copy them out first, then delete in batches | Effects already triggered by the marking |
| Publish an interface | Label it unstable, limit it to named users | Whatever those users built |
| Notify customers | Send to staff, then a small group | Messages already sent |
| Convert stored data | Write the new form beside the old | Storage cost and the period of keeping both |
| Adopt a vendor or outside service | Reach it through a narrow interface of your own | Data held in its format, the contract term |

A rename makes a hidden user fail loudly, and renaming back is usually quick. It is still a deliberate outage for that user. First check access records and dependent objects, get authorization from whoever answers for the affected users, use a short lock timeout, and have someone watching who can reverse it. Writes that fail meanwhile are not recovered by renaming back. In some database engines views follow a renamed table and will not fail, so list dependent objects as well. Wait longer than the cycle of the rarest known user. A week of silence says nothing about a month-end report.

**Then write the gate.** For what stays irreversible, the plan states before the step:

1. What must be proven, by which observation, over what period.
2. The exact scope, checked by a dry run. "Delete inactive accounts" comes with a count and a sample somebody has read. If the count is far from expected, stop.
3. How recovery works, and when that recovery was last carried out. A backup nobody has restored may not work.
4. Who authorizes it.
5. The moment after which going back is no longer offered, and what will be done instead if trouble appears later.

Placed last without a gate, a destructive step only fails later.

**Script the step where it can be scripted.** Hand-typed commands differ between the rehearsal and the real run. Keep the script and its configuration under version control, leave secrets out of it, and have the dry run save the identifiers it selected. The deletion works from that approved list, never adds to it, skips any record that no longer qualifies when it is deleted, and stops if more are skipped than expected.

**Choose the moment.** Commit as late as is sensible, which means before delay itself removes options. Write down what will be known by then. If nothing more will be learned by waiting, waiting is only cost.

The default reverses in these cases:

- **Leaving it is the greater harm.** An exposed credential is the usual case; the rule for it stands below this list. Keep the access logs and check what was done with it.
- **Keeping a copy is itself forbidden.** Under a deletion duty or retention limit, a renamed table or an archive defeats the purpose. Prove the scope with a dry run, get the required approval, delete, and account for backups by the policy that governs them, including how a restore will not bring the records back.
- **The step blocks learning.** If nothing can be tested until the interface is public or the hardware is bought, take it early at the smallest scale with explicit authorization, and record why.
- **The data can be rebuilt.** A cache or an index with a tested rebuild needs a lighter gate: the rebuild time, whether the system can carry its load while the thing is missing, and whether it enforces a rule, as a unique index does.

Treat an exposed access credential as compromised, even in a private place. Judge urgency by what it can do, who could reach it and what delay costs. With authority over it, revoke or restrict it at once if it is being misused. If it is public or high-impact, do the same, waiting only minutes and only for a replacement about to go live. Otherwise, if an outage now would do more harm, replace it and revoke it within a short, fixed window. Without authority, escalate immediately. Do not log in with it to see what it opens unless that check is authorized.

**Verify** by taking each irreversible step and asking of every step after it whether a failure there would have cancelled it. If so, move that step ahead.
