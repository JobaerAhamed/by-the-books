# A caller writes, reads back and does not see it

A missing record looks like a failed write, so people and programs send it again. This is a contract problem even when storage behaves as designed.

**Confirm the cause first.** Compare the write reply with the later read. The order may be in a replica, a search index or a cache that lags, but it may also be filtered out, sorted onto another page or created under another account. Look for the record at its source before naming lag.

**What each read may promise.** Be specific. Fetching by ID from the writer's store can be immediate while the list is served by an index two seconds behind. Say so per operation. After a successful create, callers expect fetch, list, update and delete all to know about it, so an exception needs to be visible.

| Option | Guarantees | Use when |
| --- | --- | --- |
| Return the full created or updated record | The caller has its own result without reading | Nearly always, as a first step |
| Read from the authority | The committed write, if that path bypasses copies and does not read an older snapshot | The next step depends on it |
| Return a version and let reads require at least it | This caller sees its write or gets "not yet" | Reads must stay on copies |
| Return a pending state or an operation | The caller knows it is unfinished | Visibility needs further processing |
| Delay, or read the primary for a few seconds | Nothing under unusual lag | A cheap mitigation, named as one |

**A fixed wait is not a guarantee.** Two seconds works until the replica is ten behind, which happens under load, when retries hurt most. Pinning a caller to one replica gives a stable view until that replica is replaced by an older one.

**With a version token,** define the timeout behavior: wait briefly, then read the authority or return a distinct "not yet visible". Never quietly return the older data. The token must come from the store's real commit position or the record's version, not a wall clock.

**Make the repeat harmless regardless.** Improving visibility reduces duplicate submissions and does not eliminate them. The create still needs protection against a second attempt with the same intent.

**Show in-between states in lists.** If an order takes time to be accepted, list it as processing. Hiding it until it is complete recreates the confusion.

**Existing callers.** Changing an immediate create into an accepted-but-pending one breaks clients that read next. Offer it as a separate operation or an opt-in.

**Client-side display.** Showing the returned record at once is good, and it helps only that screen. Other devices, partners and scripts still read the API, so do not let it be the only fix.

**When delay is acceptable.** Analytics, feeds, search and activity counts tolerate it. Document the typical delay and the absence of a bound, and return data with an "as of" time so callers can judge. For high-volume writes whose readers only see totals or summaries, there is no need to confirm each one individually.

In an unfamiliar store, ask what a read consults and what position it can prove. If neither is answerable, assume it can be stale.

Verify in a test environment by injecting lag well beyond the normal value, then writing and reading at once through every documented read. Each must return the write, a stated pending form or "not yet visible". Repeat the read after switching to an older copy.
