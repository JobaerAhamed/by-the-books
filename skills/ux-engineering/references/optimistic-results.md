# Whether to show a change before the server confirms it

Showing the result at once removes the wait and introduces a claim that may turn out false. Decide by what the person will do in the gap, and by what a withdrawal costs them.

**Show it at once when all of these hold:** it nearly always succeeds, the client can predict the result, a reversal is harmless, and nobody acts on it elsewhere before it is confirmed. Likes, reordering, renaming, checking off a task and drafting usually qualify.

**Show it as pending when any of these holds.**

- It moves money, sends something, or promises a scarce thing such as a seat, a slot or a coupon.
- The server decides: approval, price, eligibility, a unique name.
- Failure is common, for example because of permissions or conflicts.
- The person will leave on the strength of it. Someone who sees "Booked" closes the page and travels.
- Other people see it before it is confirmed.

Speed of the server does not change this. A booking that confirms in 300 ms still should not say "Booked" at 0 ms.

There is a middle form that suits many cases: show the item in place immediately, marked "Sending" or "Saving", and turn it into its settled look on confirmation. A chat message works this way. It gives immediate response without a false claim.

**How it goes wrong.**

1. Rapid repeats. A person likes, sees a delay, and taps again. The second tap unlikes. Respond at once to the first tap, treat each tap as the latest intention, and settle on the last one.
2. Replies out of order. Like is sent, then unlike. The reply for "like" arrives last and refills the heart. Accept a reply only if it belongs to the latest intention. The server can also apply them in the wrong order, so send the wanted state rather than "toggle", send conflicting writes one at a time or have the server reject older ones, and confirm which one it kept.
3. Rolling back to the wrong point. If like fails after unlike was sent, restoring the snapshot taken before the first tap can undo a later change. Go back to the last state the server confirmed, then reapply what is still pending.
4. A background refresh overwrites a pending change, which flickers off and on. Hold pending changes over refreshed data.
5. Leaving early. The person closes the page with a change unsent. Finish it in the background if the platform allows, or say that changes are unsaved.

**When it fails.**

- Put the item back where the person can see it happen, at the item, and say why there. A distant message about "an error" does not explain why a card jumped.
- Keep what they wrote. A failed comment stays, with "Not sent" and a retry, instead of vanishing.
- If the failure arrives after they have moved on, use a message that names the item and leads to it.
- When it fails for the same reason each time, such as a missing permission, stop offering the action and say why.
- If the connection dropped and the outcome is unknown, do not assume failure. Keep it pending and ask the system of record. One immediate refetch can run before a late request lands, so it does not prove the change failed. Resend only when the system can recognise the repeat.

**Offline use** stretches the gap from seconds to days. Mark what is waiting to sync, let people see and discard it, and decide beforehand what happens when someone else changed the same thing. Silently keeping the last write loses one person's work.

**Totals and side effects.** If a change also alters a total, a badge or a permission, either update them all consistently or leave the derived ones marked as updating. A cart that shows a new item with the old total invites distrust.

Verify by delaying the server by three seconds and making it fail. Tap twice quickly, reverse the order of the replies, fail the first while the second is pending, and leave before the reply. The final state matches the server each time, and each withdrawal is visible at the item.
