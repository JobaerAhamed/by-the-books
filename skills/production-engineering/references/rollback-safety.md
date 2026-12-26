# Would going back to the previous version make this worse?

Reverting restores code. It does not restore the data, messages and outside effects the newer version already produced. The question is whether the old build can live with the world as it is now.

## A rollback that widens the damage

Build 42 adds an order status, `partially_refunded`. It also has a bug that fails 5% of checkouts. In twenty minutes it writes 900 orders with the new status. Build 41 parses status with a fixed list and throws on anything else. Rolling back fixes checkout and breaks every order list that contains one of those rows, including the support team's own screen.

The quiet version is worse. Build 41 loads a record, ignores a field it does not know, and saves the record without it. Nothing errors, and the field is gone.

## Check before recommending it

1. **Reads.** Can the old build read every row, cache entry, queued message, session and file the new build wrote? Look for new enum values, formats, encodings and required fields.
2. **Schema.** Did the release drop, rename or tighten anything the old build uses? A new mandatory column with no default breaks old inserts just as surely as a dropped column breaks reads.
3. **Callers.** Has another service or client already shipped against the new behaviour?
4. **Effects.** Will the old build resend, recharge or reprocess work because it does not recognise the new completion marker?
5. **Purpose.** Did the release close a security hole or a data-loss bug that rollback reopens?
6. **Availability.** Does the old artifact still exist, and will it start with today's configuration, certificates and secrets?
7. **Compromise.** Is there any sign of intrusion or corruption? Going back fixes neither, and a redeploy can destroy the evidence.

The release diff and its migrations answer most of these in minutes. Name any that stay unknown.

## Choose by what you found

| Finding | Action |
| --- | --- |
| Every check above passes | Propose the rollback and run it once the operator approves |
| Only one feature writes the new form, and it has a switch | Turn it off and keep the new build, provided the off path reads existing records |
| A column was dropped | Re-add it only if the old build behaves safely with empty values until a restore or rebuild fills them. Otherwise disable the feature or fix forward |
| Some records are unreadable by the old build | Release the old build plus a tolerant reader. Or stop all writes of the new form, take a copy and convert those records to values the data owner accepts before the old build serves |
| Data is being written wrongly right now | Stop the writes first. Find which records are affected before any version runs over them again |
| Signs of intrusion | Isolate affected instances from the network, revoke the exposed access and bring in the security owner. A redeploy wipes evidence and leaves stolen credentials working |
| Still unknown | Contain the incident first. Exercise the old build against an isolated copy of current state, with writes to live systems, startup migrations, consumers, scheduled jobs and external effects disabled. Use a live trial only under an approved plan that demonstrably controls those effects |

Active exfiltration or ongoing corruption does not wait for a perfect copy of the evidence. Propose cutting access or stopping writes at once, and run it as soon as the operator approves or if that specific action was already granted. Holding credentials that can do it is not approval. If the operator lacks the authority, escalate at once to someone who holds it, and note what evidence was lost.

Treat a "down" migration as a data deletion. It commonly drops the new column with everything users entered since the release. Rolling back the code while leaving an additive schema in place is usually enough.

## Make the next one safe

At planning time, keep the previous build working against the new schema and formats until the rollback window closes, and put the removal of old forms in a later release. Test it by running the previous build's checks against a store the new build has written to. Record a date after which rollback is no longer offered.

**Verify.** On an isolated copy, the old build has read and written at least one record, one queued message and one session created by the new build. For a completed rollback, compare error rates per screen or operation with those from before the release, not only the operation that triggered it.
