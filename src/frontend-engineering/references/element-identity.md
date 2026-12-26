# An input loses focus, or typed text appears on the wrong record

A component framework decides on each update whether an element on screen is the same one as before. If it decides "new", it throws away focus, typed text and scroll. If it decides "same", it keeps them, even when the data now belongs to another record. You steer that decision with an identity: a key, a track expression or whatever the framework calls it.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Focus lost after each character | The element is rebuilt: its definition is created during the update, or its key contains the text being typed | Define it once, key it by the record's id |
| Text typed in row 2 shows in the next row after a delete | The list is identified by position | Identify rows by id |
| The form shows the previous record's edits | The same form was reused for another record | Decide who owns the draft, below |
| Everything resets on a background refresh | The key contains a version or a timestamp | Key on identity only |

Position is fine for a list that never reorders, inserts or filters and whose rows hold no state.

A new row without a server id gets a client id when it is created. Keep that id for the life of the screen, also after the server's id arrives, or the row is rebuilt while someone types.

## Switching records

- **Start clean:** tie the form's identity to the record id. Warn about unsaved edits or save them first, because this discards them.
- **Come back to unfinished edits:** keep drafts by record id outside the form.
- **Same record, newer server values:** nothing resets. Update fields the user has not touched and flag a conflict on the others.

Copying the new record into the form's state after it has drawn shows the old values for a moment and can overwrite typing.

Code that outlives an update, such as a timer, a debounce or a subscription, has the reverse problem: it may still hold the values it started with. Create it once, let it read the current value when it fires, and stop it when the screen goes away.

**Verify.** Type in a field while something else forces an update: focus and caret stay. Type in row 2, delete row 1 and sort: the text follows its row. Edit record A, open B and return: the outcome is the one you chose.
