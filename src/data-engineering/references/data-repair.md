# Wrong data has been written. How do we put it right?

A bad UPDATE, a buggy release, a script run twice. Correct writes have usually continued since, so restoring everything trades one loss for another.

**First, is it damage or delay?** A copy that is merely behind catches up, or is rebuilt from its source. Data that is lost, duplicated or contradicts itself does not fix itself by waiting, and is often reported in the same words ("the numbers don't match"). Compare with the authoritative record after the expected delay has passed. Treat what remains as damage, and give it priority over staleness complaints.

**1. Stop the source.** Disable the job, roll back the release if its data can be read by the older one, or revoke the credential. Do this with the authority the task gives, and otherwise tell the owner at once. Repairing while the bug is still writing wastes the effort. Suspend purges, and extend backup and log retention before the good copy ages out.

**2. Keep the evidence.** Copy the affected rows as they are now, with the time, into a side table with the same access restrictions. Repairs go wrong as well.

**3. Establish the extent.** Which rows and columns, over which period? Use what records it: an updated-at range, the release version, an audit table, the change log, a query for the impossible state. Then ask what happened to those rows since, and what was derived from them: invoices, emails, exports, indexes, caches, partner systems. The report may name one table while the bug wrote three.

**4. Find the right values,** in order of preference:

- compute them from data that is still correct (the total from the lines);
- read them from an audit trail or change log;
- take them from a restore to a separate copy at a moment just before the damage. Check first that such a moment is reachable. Nightly dumps alone give only last night, and point-in-time recovery needs a base backup plus unbroken log. Some engines recover only a whole instance, so plan space and time for that;
- have the data's owner ask people or partners. For some rows there will be no answer. Mark them, do not guess.

**5. Repair per row, not per table.** Compare three values: before (B), the bad one (X) and current (C).

| Current | Action |
| --- | --- |
| C equals X, and history shows the faulty write as the last one | Set it to B |
| C equals X, but a later write or a valid choice of the same value is possible | A user may have chosen it, or edited away and back. Send for review |
| C differs from X | Someone changed it later. Keep it, or review whether they built on the wrong value |
| The row is gone, or new since | Do not recreate or overwrite automatically |

Make each update conditional on the state inspected, using a version or change marker where one exists and C = X as well, so that an edit made during the repair survives. Comparing values alone misses a change that went away and came back. For relative damage, such as a price increased twice, subtracting the error can be right while restoring the old value is wrong, because later valid changes built on it.

Replacing one table with its earlier version breaks references: orders placed since then point to customers that no longer exist, and all correct changes made since are lost. It is reasonable only for a table nobody has written to since the damage, such as static reference data. After loading rows, check generated number sequences.

**6. Run it as reviewed work.** A script with a dry run, the expected count, small batches, and a record of key, old and new value. Test on the side copy. Decide whether triggers, notifications and change events should fire. If downstream copies need the correction they must, and if customers would receive 9,000 emails they must not. Repair downstream afterwards, from the corrected source.

**When restoring the whole database is right.** The damage is broad or its extent is unknown, few valid writes came after, or integrity cannot be shown otherwise. State what will be lost and get the owner's agreement. Keep the damaged database, so that later writes can be extracted. If erasures or other systems acted since that moment, those have to be reapplied or reconciled.

**When not to repair.** History that was reported, invoiced or signed is normally corrected with a new entry, not by changing the old one. Ask before editing financial or medical records.

**7. Prevent and detect.** Add the constraint that would have refused the bad value, and a scheduled query for the state it created. The time the damage went unnoticed is the figure to compare with backup retention.

**Verify.** The query that defined the damage returns zero, or only the listed exceptions. Row counts changed as predicted. A sample checked by hand matches, including rows edited after the incident. References and totals across tables agree.
