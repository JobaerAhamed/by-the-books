# A status is changed from many places

## Name the operations

For each change, ask whether it has a precondition, a permission, accompanying data or a consequence. If so, make it an operation named for the intention: approve, ship, cancel. If not, as with a nickname, leave a plain update.

An operation checks its preconditions, can refuse with a reason and leaves every rule satisfied when it returns. Put fields that change for one intention in one operation. If shipping needs both a status and a tracking number, a caller making two calls can stop after the first.

Write down the legal transitions once (a state machine), commonly as a table:

| From | Operation | To | Condition |
| --- | --- | --- | --- |
| draft | submit | submitted | at least one line |
| submitted | approve | approved | approver is not the author |
| submitted | reject | rejected | reason given |
| approved | cancel | cancelled | nothing shipped |

Mark which states are final. Answer "can this be cancelled now?" from the same table that the operation uses. If two operations share a from-state and a to-state but differ in rules or meaning, such as rejected by a reviewer and withdrawn by the author, keep both names. The status alone will not tell them apart later, so record the operation.

## Racing operations

Two operations can both start from submitted. Save on the condition that the record is still what the decision was based on (optimistic concurrency).

Checking only the status is a common half-measure:

1. The approver loads a claim: submitted, 400.
2. The author edits the amount to 4,000. The status stays submitted.
3. Approval saves "where status is submitted" and succeeds. 4,000 is now approved by someone who saw 400.

Compare a version covering everything the decision used, and advance it on every relevant edit. For a person deciding on a screen, carry the version they saw through to the save. A status-only condition is enough when nothing else can change in that state and the record cannot return to it. If it can return, as when rejected and resubmitted, compare a version.

The loser should get a refusal that says what changed. Retrying it silently would approve data nobody looked at. Automatic retry fits only when the decision can be recomputed without a person.

## Repeats

A second cancel on a cancelled order can mean a duplicate request or a real misunderstanding. If the same request is repeated, returning the existing result is kind. If a different actor asks, or the reason differs, say that it was already done. Choose per operation, and do not repeat the side effects.

## Back doors

List every writer: generic update endpoints, admin screens, imports, scheduled jobs, support scripts, bulk edits, vendor sync. Then either route each one through the operations or give it a named correction operation with its own permission and record. A bulk job may need a faster path, but it still has to apply the same table.

Removing the generic setter is what makes the rule hold. Where the language or platform cannot hide the field, use the point all writers pass, such as a record-level validation or a storage permission, plus a check in the build for direct assignments.

## Verify

Search for assignments to the status outside the owner and expect none beyond recorded exceptions. Test each illegal transition for a refusal and unchanged state. In a test environment, race two operations from one state and expect one winner. Edit a relevant field between load and approve and expect a refusal. Finally, where you have read access to the data or through its owner, group existing rows by status and look for combinations the table says cannot exist.
