# Deciding where a value lives, or finding two copies that disagree

Ask what the value is before asking which tool holds it.

| The value | Owner | Usual mistake |
| --- | --- | --- |
| Came from the server | The client's cache of server data | Copied into a store at login, then never refreshed |
| Must survive reload, back or a shared link: filters, sort, tab, page, selected id | The URL | Kept in component state with an effect that mirrors it |
| Can be computed from other values: total, filtered rows, "is valid" | Nobody. Compute it | Stored, then synced after each change |
| Text the user is editing and has not saved | The form | Overwritten by a background refresh |
| Preference for this device: collapsed panel, density | Browser storage, read once at the edge | Used as an app-wide bus |
| Everything else: open, hovered, active step | The closest common ancestor of its readers and writers | Put in a global store "in case" |

## Placing the last kind

Start in the component. Lift to the nearest common ancestor when a second reader appears. Move to a scoped provider when passing it down crosses several layers that do not use it (prop drilling), and to a store when distant screens read and write it. Each step makes more code depend on it and makes the feature harder to delete, so widen on evidence. Session, locale and theme are app-wide from the start. So is the state of an editor or canvas that many panels change at once.

Keep an existing store and follow its rules. What it should not hold is a second copy of something another owner refreshes.

## Two copies

To find the wrong one, list every place the value is written. The copy that some writer skips is the stale one. Then remove a copy. Adding a sync ("also dispatch after save") fixes the path you found and leaves the next writer to forget it.

- **Store ids, not objects.** `selectedOrder` keeps an old order after a refresh. `selectedOrderId` plus a lookup does not. Decide what happens when the id is no longer in the data.
- **Derive in the same update.** A stored total corrected afterwards is wrong for one frame, and permanently wrong when the correction is missed. If the calculation is measurably slow, cache the calculation by its inputs. That is still derivation.

## Drafts are a legitimate copy

An edit form needs its own copy, taken once at the start of editing. Name it as a starting value. What needs a decision is the server value changing underneath.

- Draft untouched: adopt the new value.
- Draft edited: keep the user's text, remember the version it was based on, and tell them the record changed, at the latest when they save. Never replace typed text because a window regained focus.
- Record switched: start a new draft, or keep one per record if people move back and forth.

Hold only edited fields plus the base version where you can. A full copy sent back later reverts other people's changes to fields this user never touched.

## The URL as owner

- Read from it directly. Local state plus a two-way sync gives you two owners and loops.
- Push a history entry for a step the user would want to go back to, such as opening a record or changing tab. Replace the entry for values that change continuously, such as search text or a slider, and update after a pause because browsers rate-limit history changes. A field may hold the text being typed locally until then.
- Parse it like any outside input. Unknown or out-of-range values fall back to a default. Leave defaults out of the link.
- When a filter changes, reset the page number in the same navigation. Two separate updates built from the same old URL overwrite each other.
- Keep tokens, personal data and anything confidential out. Links end up in history, logs, analytics and chat. Long or private filter sets can be saved server-side under an id.

## Browser storage

Except for `sessionStorage`, which belongs to one tab, it is shared by all tabs of the origin and outlives the release that wrote it. Logout does not clear it on its own. Version the content, tolerate a missing or malformed value, and clear user data on sign-out. It is no fix for filters that should be shareable. It cannot be read on the server, so it must not shape server-rendered markup.

**Verify.** Search for writers of the value: there is one owner. Reload, press back and open the copied link in a private window. The same view appears if the viewer is allowed to see it. Change the record elsewhere while a draft is open and confirm the typed text survives.
