# An input loses focus, or state sticks to the wrong record

React keeps a component's state while the same component type stays at the same position with the same key. Anything that changes one of the three destroys state. Anything that fails to change them keeps it.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Focus lost after each character | Component defined inside another component, so its type is new on every render | Move it to module scope and pass values as props |
| Same, in a list | Key generated during render, or built from the text being edited | Use the item's id |
| After deleting row 2, its typed text appears in the next row | Index used as key | Use the item's id |
| Form shows the previous record's edits | Same form at the same position for both records | Decide who owns the draft, below |
| State resets when a banner appears or layout changes | A wrapper is added conditionally, so the parent type or position changes | Keep the structure constant |
| State resets on every background refresh | Key includes a version or timestamp | Key on identity only |

A `renderRow()` helper creates no new type and loses no focus, but it reads better, and can hold its own state, as a real component that takes props, defined outside. Higher-order wrappers and factories called during render create a new type exactly like an inline component. Memoizing the inner definition hides the symptom until a dependency changes.

## New records without a server id

Assign a client id when the row is created and store it with the row. Do not swap the key when the server id arrives, or the row remounts while the user is typing. Keep the client id as the key for the life of the screen.

Index keys are fine for a list that never reorders, inserts or filters and whose items hold no state, focus or animation.

## Switching records

A form seeded from props keeps its first seed. That is correct behaviour for a draft, and the question is what the user expects on a switch.

- **Start clean for each record:** `key={customer.id}` on the form. It remounts with the new values, with no frame showing the old ones. Warn or save first if there are unsaved edits, because this discards them without asking.
- **Come back to unfinished edits:** people comparing two records lose work under the key approach. Keep drafts in a parent or store by user, account and record id, and make the form controlled. Record 17 can exist in two accounts, so drop the drafts when the user or account changes. Clear a draft on explicit discard, or on save if it still equals what was sent.
- **Keep part of it**, such as an open section or scroll position: put the key on the part that should reset, not the whole form.
- **Same record, newer server values:** neither. The id did not change, so nothing should reset. Keep typed fields, update untouched ones, and flag a conflict. Save with the version the edit began from, so the server can refuse a stale write. When it does, keep the draft and show what changed.

An effect that copies props into state is the tempting alternative. It paints the old values first, overwrites typing whenever the prop's identity changes, and has to list every field. Use it only where remounting is truly too expensive, and compare ids, not objects.

Remounting is not free. It refetches in effects, restarts animations and rebuilds large trees. On a heavy editor reset the model instead.

## Keeping state on purpose

Hiding with a condition unmounts and loses state. To keep a tab's scroll and input, lift the values that matter, or keep the tab mounted and hidden. From React 19.2, `<Activity mode="hidden">` keeps the state and stops the effects, then starts them again. Hidden by CSS alone, effects and subscriptions continue. Moving an element to another parent always remounts it.

Changing props does not make a new component. An `<AddressForm kind={step} />` that moves from delivery to billing keeps whatever was typed. `<AddressForm key={step} kind={step} />` starts each step with a fresh form and discards the draft, as under Switching records.

**Verify.** Type into the field while forcing the parent to render, for example with a one-second timer: focus and caret stay. Type in row 2, delete row 1, sort: the text follows its item. Edit record A, open B, return to A and confirm the outcome is the one chosen above. Trigger a background refresh while typing.
