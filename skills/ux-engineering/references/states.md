# A view can be empty, partial, stale or failed

A blank area has at least five possible meanings, and people pick the worst: "my projects were deleted". Design each state from what is known at that moment.

| State | What is true | Show |
| --- | --- | --- |
| First use | Nothing exists yet | What will appear here and the action that creates it |
| No matches | Items exist, the filter or query excludes them | The active query and filters, and a way to loosen them |
| Finished | Everything has been handled | That it is done, and what comes next if anything |
| Loading | Not known yet | A loading treatment, not the empty message |
| Failed | Not known, the request did not work | That loading failed, and a retry |
| Partial | Some is known | What arrived, with the gap marked in place |
| Stale | Known as of an earlier time | The data, with its age |
| Not allowed | This account cannot see it | Who can grant access, if this person may know it exists |
| Removed | It existed and is gone | Who or what removed it, if that may be told, and how to recover it |

**Rules that prevent the serious confusions.**

- Say "none" only after a successful answer. If a failed request is treated as an empty list, an outage looks like data loss, and people may recreate what still exists.
- Say that data is safe only when you know it. After a failed load you usually know that nothing was changed by loading. "We couldn't load your projects. This does not change or delete them" is accurate. "All your data is safe" may not be.
- Do not present a total, average or chart computed from incomplete data as complete. "3 of 4 regions loaded" next to the figure changes how people use it. If a partial figure could drive a costly decision, withhold it.
- Zero, unknown and not applicable are different values. A blank cost, a cost of 0.00 and "not billed" need different marks.
- One failing part does not blank the page. If the failed part is what the page is about, fail the page as a whole. A frame around nothing is worse.

**First use.** One sentence about what the place is for, one main action, and a sample if the finished thing is hard to imagine. Mark samples clearly, and make sure they cannot be mistaken for or mixed into real data. If this person cannot create the item, say who can or when it will arrive. Skip the illustration when the space is small or people see it daily.

**No matches.** Keep the query editable. Name the filter most likely to blame if you know it: "No results in Archived. 12 in Active". Offer spelling or broader matches as suggestions. Do not replace the query silently. In a dense table, one line with "Clear filters" is enough.

**Not allowed.** Say that it exists and how to request access only where the project's access rules allow that person to know, such as a shared area inside their own organisation. Otherwise, or when no rule is stated, use the same message as "not found" and ask the security owner.

**Stale or offline.** Show the last known data with a time, "Updated 14:05", and make it more prominent as the age begins to matter. Say which actions will queue and which are unavailable. For prices, stock, medical or safety readings, there is an age beyond which showing the value is worse than showing none. Ask the domain owner for that limit.

**Failure text** says what could not be done, whether anything changed, and what to do now. Offer retry when a retry could work. For a missing permission or a deleted item it cannot, so offer the real next step. Put technical detail behind a reference that support can use.

**Order of checks.** Decide which state wins when several apply. A refresh that failed for a technical reason, with old data on hand, is stale, not failed, within any age limit. If access ended, the account changed, sign-in is required again or the item is gone, take the old data off the screen. A filter on an account with no items at all is first use, not no matches.

Verify in a test environment by forcing each: a new account, a query without matches, a blocked request, a slow one, one failing section, an account without access. Each shows a different message and a workable next step, except that a hidden item reads the same as a missing one. From code, find where the view branches on empty, error and loading, and report branches that are missing or shared.
