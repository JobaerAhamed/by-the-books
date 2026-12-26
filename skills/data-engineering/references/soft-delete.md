# Should deleted records be kept, and what happens to them?

"Deleted" can mean undo within a week, hide but keep for the books, or erase because the person asked. These need different storage. Ask which, if the request does not say.

| Need | Approach |
| --- | --- |
| Undo for a limited time | Move rows to a holding table with who, when and why. Purge after the window |
| Still referenced or listed (a former employee on old documents) | It is a state such as "archived" or "left". Model that, with the date |
| Users see a bin and restore items themselves | A deleted-at mark in place, with the rules below |
| Legal retention of documents | Keep the document, restrict access, remove from ordinary use. Separate from erasing the profile |
| Erasure of personal data | Real removal or irreversible anonymisation, everywhere |
| Low-value, regenerable or already logged | A plain delete |

**The cost of a mark in place.** Every query, join, count, report, export and unique rule must know about it. One that forgets shows deleted records to users. Reduce this with a view or a default scope that ordinary code uses, and restricted access to the base table, then look for raw queries that bypass it. Index only live rows if most rows end up deleted.

**Uniqueness is a decision, not a default.** May someone else take the deleted record's name?

- *Yes, reuse it* (a project name in a workspace): enforce uniqueness among live rows only. Restoring can then collide. Someone deletes "Alpha", another creates "Alpha", the first restores. Decide the outcome in advance: refuse with a reason, or restore under a new name. Let the constraint detect it, because a check before the restore races.
- *No, keep it reserved* (usernames, email used for login, invoice numbers, public URLs): keep the unique rule over all rows. Releasing a username lets a stranger receive the old owner's mentions, invitations or password resets.
- *Reserved for a time*: keep a table of released identifiers with a date.

**Related rows.** Foreign keys do not notice a mark, so children of a deleted parent remain live. Mark the owned children in the same transaction, with the same deletion ID. A restore then revives only what that deletion removed, and not the comment the user had deleted a week earlier. Do not mark shared things. Block new children under a deleted parent, which needs the parent row locked, or checked by a write that conflicts with the deletion, in the same transaction.

**Finish the lifecycle.** Without a purge, "temporary" becomes permanent, storage grows and personal data stays. Write the purge job together with the feature, with limits per run and the same treatment for files. State what restore does to time-based things: subscriptions, reminders, access granted to others.

**Erasure on request.**

1. Find all places: primary tables, history and audit, search, caches, files, analytics, logs, holding tables, partners. A deletion mark is not erasure.
2. Before removing anything, have whoever owns legal compliance confirm the request and what another obligation requires you to keep. Do not decide it in code.
3. With that approval, remove the rest, or replace identity with something that cannot be linked back. A hash of an email can be guessed by hashing known emails, so it is not anonymous.
4. Backups are usually not edited one by one. Bound their age, and record each erasure, before removing anything, in a durable log held outside the database being restored, using an internal ID and no personal details.
5. After any restore, reapply the log, from well before that backup began, since repeating an erasure is harmless, before users or jobs get access.

Encrypting per person and destroying the key helps with immutable logs, provided the key itself is not in the same backups and no plain copies were derived.

**Verify.** On test data, delete a parent with children, one of which was already deleted, then restore: exactly the right ones return. Create a new record with the released name and restore the old one. For erasure, restore an older backup in a test environment, apply the log, and search all stores for the person.
