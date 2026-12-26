# An update erases, overwrites or misreads fields

**Three states per field.** Decide what absent, null and empty each mean. A sound default: absent leaves the field alone, null clears it where clearing is allowed, and zero or an empty string is a value. Many typed languages collapse absent into zero while decoding, so check presence at the wire, before binding to an object.

**Why full replacement loses data.** The profile gains `pronouns`. An app built last year fetches the profile, drops the field it does not know and puts the whole object back. The server reads the omission as "clear it". Every old client destroys the new field on each edit.

- **Default for new operations:** a partial update that changes only what the request names.
- **Fixing an existing replace operation:** you cannot force old apps to change, so make omission of the **newer** field mean "unchanged" and require an explicit null to clear it. Check first that no client clears that field by omitting it. Leave the older fields' behavior alone, because some callers may rely on it.
- **Full replacement suits** small closed documents, configuration written as a whole, and clients released with the server.

**Naming the changed fields.** Inferring from what is present works for most JSON clients. Use an explicit field list when a client library cannot send null or omits zeros, or if the whole object is always serialized. The list decides: ignore body fields that are not listed, and treat a listed field with no value as clear. Reject a list that names an unknown field, and handle listed read-only fields as described below.

**Unknown, read-only and forbidden fields.** On a new operation, reject an unknown field so a typo does not look like success. On a live one that has ignored them, starting to reject is a break: log what callers send first, or make strict checking opt-in. Ignore server-maintained fields such as an update time or a computed total, and document that, since fetch-then-send clients include them and the values move in between. Reject a changed value for a field the caller might believe it can set, such as the identifier or owner. Bind only an allowed list of fields, or a caller sets its own role or balance. Check the content type, cap the body size and refuse anything after the first document, in one helper that every handler uses.

## When two editors change one record

A reads version 4, B reads version 4. A changes the address and saves. B saves the old address with a new phone. A's change is gone and both saw success.

- Return a version with each read and require it on the write. If it moved, refuse and return enough to re-read. The caller merges or asks. Resending with the new version number repeats the overwrite. Compare and write in one conditional statement, since a separate read and write lets both editors pass.
- If losing an edit matters, a write **without** a version should be an error, otherwise old and careless clients bypass the check. For existing callers, introduce that as a breaking change.
- Partial updates reduce collisions and do not remove them: two changes to the same field, or to two fields that must agree, still conflict.
- Skip versions only where writes cannot overlap or arrive stale, or where the last value is truly the right one, such as a presence flag.

For counters and balances, expose "add 5" as an operation, not read, add and set. It then needs protection against a repeated request.

## Lists and maps inside a record

Positions shift under concurrent edits, so "update item 2" can hit the wrong item. Replace a small list whole, with a version check. If the list is large, or several clients edit it, make it a collection of its own with add and remove, or a map with stable keys. Common merge formats replace arrays whole and treat null as delete, so they cannot store a null.

Do not settle concurrent writes by comparing client or server wall clocks: a few milliseconds of skew can make the later change look older and discard it without an error.

Verify on test records with an update that omits the newer field and leaves it intact, one that clears by explicit null, one that sets zero, and two overlapping edits from the same version where the second is refused. Replay the exact request of the oldest supported client.
