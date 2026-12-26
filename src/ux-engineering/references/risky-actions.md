# An action deletes, sends, pays or is easy to get wrong

**Classify by what can really be put back, not by the verb.** Ask three questions: can the system restore the record, does anything happen outside the system or to another person, and by when must the reversal happen?

| Action | Safeguard |
| --- | --- |
| Fully restorable, with no outside effect | Act at once, offer undo there, keep a lasting route to restore |
| Restorable record, but the action also triggers something that is not | Confirm that effect, or delay it until the undo window closes |
| Leaves the system: payment, publication, permanent delete, a consequential message | Confirm with the specific consequence |
| Rare and catastrophic: deleting a workspace, wiping a device | Confirm plus deliberate friction, such as typing its name. Offer an export first |
| Dangerous until a condition holds | Block until it holds and say what is missing |
| A rule mandates confirmation | Keep it, and make it specific |

A routine message the person wrote needs only a clear Send with the recipient in view.

The second row is often missed. "Deactivate customer" may be a soft delete that restores in one click, yet it also cancels a subscription, revokes access and emails someone. Read what the action triggers before calling it reversible.

**Constrain before you warn.** The best safeguard makes the wrong action impossible: offer only possible values, fit the input to the answer, and block an action that cannot apply, saying why. Merely unlikely values get a question, not a block.

**Undo that works.**

- A message that vanishes after five seconds is not enough alone. People look away, and screen reader or magnifier users may not reach it. Keep a trash, archive or history view as well.
- State how long restoring remains possible.
- A delayed send lives where the sending happens. If a timer in the window does it, closing the laptop either loses the message or loses the undo.
- Restoring returns what people think of as the whole: comments, permissions and position included. If others have edited since, say what undo would overwrite.
- Undo by another name is fine: "Re-attach", "Move back".

Prefer building undo to adding a dialog. A dialog on a routine action gets dismissed by habit, and that habit can carry over to the dialog that matters.

**A confirmation that works.**

- It states what will happen, to what, and whether it can be reversed: "Pay 4,200.00 to Harlow Supplies, account ending 0193. The bank cannot recall this."
- It shows information the person can check, above all what differs between similar items.
- The buttons name the actions: "Pay 4,200.00" and "Go back". "OK" and "Yes" require reading the question. "Cancel" is ambiguous when the action itself is a cancellation.
- Keyboard focus does not start on the destructive button, and Enter in a field must not trigger it either.
- No "do not ask again" for irreversible actions.
- What runs is what was shown. If the amount, recipient or target changed while the dialog was open, the system rejects the request and the screen asks again.

If the same person must confirm many times in a row, each prompt loses value. Reduce repetition by reviewing the set, not by hiding the warnings. Where a rule requires one confirmation per item, keep that and make each distinguishable. Take a change to the rule to its owner as a question.

**When people act on the wrong target,** the dialog is late. Look for destructive and frequent actions side by side, rows that look alike, a list that shifts, or a mode. Separate the destructive control, name the target in the action, and show enough of the item to recognise it. A dialog that names the item catches some of these. "Are you sure?" catches almost none.

**Look of the control.** Destructive styling belongs where the destructive act is the step's main action, as in the confirmation. In a toolbar or a settings page a loud red button attracts attention to what people should rarely press.

**After the action.** Say what is true now. Show payments and external sends as pending until the system that carries them out reports acceptance, and word the result as what is known: "Sent" for an accepted email, not "Delivered"; "Authorised", not "Paid", where settlement follows later. If the response is lost, the result is unknown: keep it pending, and offer another attempt only when the system can recognise the repeat or reports a definite failure.

Verify by listing each destructive, external or irreversible action with its trigger effects and its safeguard. In a test environment with test data, try to undo each after the message has gone, after a reload and after someone else changed the item. Read each confirmation without its title and tell which item it concerns.
