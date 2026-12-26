# An action applies to many items at once

A bulk action multiplies one slip by the size of the selection, and the person cannot see all of what they selected. The main hazards are scope, drift and partial failure.

**Scope.** With 50 rows shown of 1,204 matches, a header checkbox could mean either number.

- Let the header checkbox select the visible page, then say so and offer the wider scope: "50 on this page selected. Select all 1,204 that match." If the product already defines it otherwise, state the scope where the action is.
- Keep the count next to the action: "Archive 1,204".
- Decide what happens to the selection when the filter, sort or page changes, and show it. A selection that persists invisibly acts on rows no longer on screen. The safe defaults are to clear it with a notice, or to keep it with a visible "12 selected, 9 not shown" and a way to view them.
- Items the person may not change, or that are in the wrong state, are counted before the action, not discovered after: "1,180 will be archived. 24 are locked and will be skipped."

**Drift.** The matching set can change between looking and confirming. Someone filters to 1,204 unpaid invoices, and by the time they confirm, a sync has added 15. Running the filter again acts on 1,219, including items nobody reviewed.

- For destructive or external actions, act on the identities or a snapshot of the set that was reviewed. If the system cannot enforce that, block the action until it can. A matching count is not enough, because items can be swapped. A reviewed item can also change before its turn, so recheck each one's condition as it is processed and report those skipped: an invoice unpaid at review may be paid by now.
- For a standing rule, such as "archive all read mail", acting on whatever matches is the intention. Word it as a rule.

**Before committing.** Preview what is unusual rather than the first five rows: the largest amount, items owned by others, recently changed ones, anything outside the pattern. For edits, show old and new values for a sample and the count of values to be overwritten. A dry run is worth building where bulk changes are frequent and costly.

**Confirm or undo.** Classify by the whole batch. A change that is trivial for one item may not be restorable for a thousand. Undo has to put back each item's own previous value, not one common value: moving 300 tickets to "Closed" from four different states and then "undoing" to "Open" is a second mistake. If others may edit the items in between, say which will be left alone. When restoring the batch faithfully is not possible, confirm with the count and the consequence.

**Running.** Long batches need progress by count, permission to leave, and a stop that says what stopping means: "Stop. 340 already sent stay sent." Prevent the same batch from being started twice.

**Partial failure is the normal case** at volume.

- Report three groups: done, failed and not attempted.
- Give reasons grouped by cause, with the items reachable from there.
- Offer to retry only the failed ones. A send or payment with an unknown outcome stays pending; retry it only when the system can recognise the repeat.
- Do not show "Done" with a warning icon. People read the first word.

If the operation is all or nothing, say so beforehand, and say that nothing changed when it fails.

**Mandated per-item confirmation.** Keep it. Show what tells items apart, group look-alikes, and keep the selection visible so that people know where they are. Do not fold it into one batch confirmation without the rule owner's agreement.

Verify on test data, with more items than fit on one page. Select all, change the filter, and check what the action would touch. Add a matching item from a second session before confirming. Make one item fail. Undo after items had different starting values.
