# A spinner never ends, or a refresh wipes good content

The usual cause is a view modelled as `loading`, `error` and `data` flags. Three flags give eight combinations and the code handles three. The rest show up as a spinner over an error, an empty table while loading, or an error page where usable data was.

When states carry different data or rules, give each state its own shape holding only what is valid in it, distinguished by an explicit tag, so an impossible combination cannot be built. Handle the set with no catch-all that accepts unknown states: where the compiler can check this, make a new state break the build at every unhandled branch; otherwise fail loudly at run time. States differing only by label need just an enumerated field.

## Two separate questions

Ask separately: **what do we have to show**, and **what is happening now**. Forcing both into one flat list multiplies names. Keeping them apart stays small.

| Have | Now idle | Now fetching | Last attempt failed |
| --- | --- | --- | --- |
| Nothing yet | Not started: say what starts it | First load | Failed: reason and retry |
| Data | Loaded | Loaded, quiet refresh sign | Data stays, with a notice and its age |
| Confirmed empty | Empty, with the next action | Empty, refreshing | Empty as of the last check, with a notice |

Give each variant a tag, because a plain union of object types still accepts a value carrying both sets of fields. Activity beside a data variant is a legitimate independent flag. What must not exist is `error` with no rule about whether `data` still counts.

A typed sketch, for projects that use such types:

```ts
type View<T> =
  | { have: 'nothing'; now: 'idle' | 'fetching' }
  | { have: 'nothing'; now: 'failed'; error: Problem }
  | { have: 'data'; data: T; asOf: number; now: 'idle' | 'fetching' }
  | { have: 'data'; data: T; asOf: number; now: 'failed'; error: Problem };
```

Check what the installed data library already exposes before writing this. Many separate "has data" from "is fetching", and the bug is only that the view tests the fetching flag first. Then the fix is the order of the checks: data first, and inside that branch still show a failed or running refresh, then error with no data, then loading.

## When keeping old data is wrong

The default is to keep showing what the user had. Reverse it when the failure says the data is no longer theirs or no longer true:

- Not signed in, access revoked, or the record deleted. Remove the content and its cached copy, and explain. An expired session is not a revocation. Hide the server data, but keep any unsaved draft tied to that user, offer sign-in, and restore the draft only if the same user returns.
- The input changed. Data for the old filter is not old data for the new one. Clear it, or label it as previous and block actions on it.
- Acting on an old value does harm: a price at checkout, a balance, a dosage, an availability slot. Keep it visible only if clearly dated, and require a fresh value before the action.

## Distinctions that change what the user should do

- Empty because nothing exists, because a filter excluded everything, or because access is limited. The next steps are create, clear the filter, and ask for access. Reporting a failure as empty is the worst merge, since people conclude their data is gone.
- Failed in a way retrying can fix (offline, timeout, overload) or not (rejected input, not found). Offer retry only for the first.
- A failed save is not a failed view. It belongs beside the form, with the typed text intact.

## Spinners that never end

Look for a path that leaves "fetching" without an exit: a rejected request with no handler, an early return, a request disabled because its input is missing, a cancelled request that never resets the flag, or an unresolved wait with no timeout. A disabled request is "not started" and needs its own message or no indicator at all. Give long waits a limit suited to the operation and turn it into the failed state. For a write, a timeout means unknown, not failed.

Set each state in one place, on one transition.

**Verify.** Force every cell of the table in turn: hold the request open, fail the first load, return zero rows, then with data on screen fail a refresh, revoke access and change the filter. The data survives the ordinary failure and is gone after revocation. Add a new variant temporarily and confirm the build or a test points at each place that must handle it.
