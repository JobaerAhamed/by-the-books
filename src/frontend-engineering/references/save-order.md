# Autosaves, double submits or optimistic edits end with the wrong value

A read that arrives late shows the wrong thing for a while, but a write that lands late stores it.

## The interleaving

1. The user types "Draft". Autosave 1 leaves and gets stuck on a slow connection.
2. The user types "Draft two". Autosave 2 leaves and is stored in 150 ms.
3. Autosave 1 reaches the server and overwrites it with "Draft".

The screen still shows "Draft two", so nobody notices until reload. Ignoring both responses does not help, because the damage is in arrival order at the server. Cancelling request 1 does not help either: it may already have arrived. Debouncing only makes the overlap rarer.

## Order the writes

**Default: one write in flight per resource, and one pending slot holding the latest value.** When the active write settles, send the pending value if it differs. Intermediate values are dropped, which is right for replacing the same whole field (merge pending changes to different fields) and wrong for operations that each matter, such as "add 1" or a chat message. Queue those without dropping.

The queue covers one tab and one device. It also has a hole after a timeout, because the first write may still land later. When losing an edit matters, or several people or tabs can edit, the server has to refuse stale writes: send the version the edit was based on and handle the refusal. Look for an existing version, revision or conditional-write header before asking for a new one. If there is none, say plainly that the client alone cannot close this.

**Send the smallest change.** Two saves of the whole object from different fields each carry an old copy of the other field. Sending only the edited field removes that conflict where the endpoint supports it.

**Do not write the response back into the text being edited.** By the time it returns the user has typed more. Take the server's version, id and timestamps from it, and mark the draft clean only if it still equals what was sent.

**Flush on the way out.** A pending slot is lost when the tab closes. Send it when the page becomes hidden, using a request that can outlive the page, and mind its size limit. On mobile, unload events often do not fire. If another save is still in flight, this flush overlaps it and can be overwritten by it. An increasing sequence number per editing session, which the server compares, lets it refuse the older write. A base version alone does not: both saves carry the same one, so if the earlier save lands first the server refuses the flush that holds the newest text. Where the data may be stored on the device, keep the pending value locally until a save of it is confirmed, under a key for that user and cleared on sign-out, and compare it with the server on the next open.

## Submit once

Block a second activation while a submit is pending, and block it synchronously. A disabled state that waits for the next render can let two fast activations through. This prevents accidental doubles only. After a timeout the user will press again, and the first request may have succeeded. For payments, orders and messages the operation needs an identity the server deduplicates. Create it once per user intent, keep it where a reload cannot lose it, and reuse it for every retry of that intent. When the user changes the content, create a new one only after the earlier attempt is known to have failed or been cancelled. While its outcome is unknown, look it up first, or a changed order becomes a second order. If the server has no such mechanism, offer "try again" only once the first attempt is known to have failed. Finding no record yet does not show that.

## Optimistic updates

Show the result early when failure is rare, the outcome is predictable and undoing it is harmless: a like, a rename, a reorder. Wait for confirmation when the server decides the result (price, stock, permission) or when the user will act on it irreversibly.

- Cancel or ignore in-flight reads of the same entry first. A read that started before the write returns the old value and wipes the patch.
- **Snapshots break with overlap.** Edit A saves snapshot 0. Edit B is applied. A fails and restores snapshot 0, which erases B too. Keep the confirmed value and a list of pending changes, render one on top of the other, and drop only the failed change. If overlap is rare, refetching after the last pending write settles is enough.
- Refetch after the last of several writes, not after each. A refetch between them shows a state the user has moved past.
- Send the target state ("liked: true"), not "toggle", so a repeat does not reverse it.
- When a write is known to have failed, keep what the user typed, say it was not saved and offer a retry. When the outcome is unknown, keep the change on screen marked unconfirmed until the server shows whether it applied; a read that fails or does not yet show the change settles nothing.

**Verify.** Against a stub or test accounts, never live payments or messages, hold the first save for 2 seconds and type again: no second save leaves until the first settles, then one leaves with the latest text, and after a reload that text is stored. Where saves can overlap (two tabs, a flush on exit, a timeout), release them in reverse order and confirm the server refuses the older one. Fail the first of two overlapping optimistic edits and check the second survives. Press submit twice within one frame and count requests.
