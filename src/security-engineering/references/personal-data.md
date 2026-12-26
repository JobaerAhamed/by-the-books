# Personal data is collected, logged, copied or deleted

**Before adding a field,** ask for the purpose, who reads it, and when it goes. If no feature uses it yet, do not collect it. A coarser value often serves: age band for birth date, region for address, a yes or no for a document. Data required by law or by the transaction stays, with a written retention period and narrow access. Get permission before collecting what surrounds the thing asked for, such as nearby files, contacts or screen contents. Which law applies is for the owner or counsel. Flag it and do not guess.

**Where it escapes without anyone deciding:**

| Place | Why it lasts |
| --- | --- |
| URLs and query strings | access logs, browser history, referrer headers, analytics |
| Log lines, traces, exceptions | wide access, long retention, copied to vendors |
| Identifiers and cursors | an email used as an ID spreads to every table. An encoded cursor is readable |
| Page recording, analytics and error tools | they capture form fields and full pages by default |
| Test databases and support exports | production copies on laptops |
| Queues, dead letters, model prompts | nobody thinks of them as storage |

**Logs.** List the fields that may be logged. A blocklist misses the next field someone adds, and misses the copy inside a serialized error. For investigation, log an internal ID and let authorized people look up the person. A hash of an email is still personal data: anyone with a list of addresses can match it. If support really needs content, capture it for a named case, with access limits and an expiry.

Debug mode for one incident tends to stay on. Give it an end time.

**Deletion.** First check for a legal hold, an open dispute or a statutory retention duty. Those records must survive, and deletion cannot be undone. Then:

1. List every copy: primary, replicas, caches, search, analytics, files, vendors, model training sets, backups.
2. With the data owner's approval, delete or irreversibly anonymize in each. Removing the name while leaving postcode, birth date and purchase history often still identifies the person.
3. Backups usually cannot be edited. Let them expire on a stated schedule, and keep a minimal list of deleted IDs to reapply after a restore, or a restore revives the person.
4. Shared records need a rule. An invoice keeps what accounting requires. Another user's conversation may keep the message with the author removed.
5. Report what was deleted, what was kept, and why.

A soft delete hides data and does not delete it. That is fine as a recovery window with an end date.

**Access.** Reading one customer for support is normal, but reading thousands is not. Record access to sensitive records and look at volume. Mask by default in internal tools, revealing on request.

**Copies for testing.** Prefer generated data. If the shape of production is necessary, transform it before it leaves production, not on the laptop.

**When full detail is legitimate.** Audit trails for payments, medical notes or fraud cases need identity. Put them in a restricted store built for it with its own retention, not in the general log.

**Verify** in a test environment by running one session with a distinctive name, email and phone number, including a failed request, then searching logs, traces, URLs, cache keys, analytics payloads and error reports for each. Delete that user, wait for the pipelines, and search again. Restore a backup into an isolated environment controlled like production and confirm the deletion is reapplied.
