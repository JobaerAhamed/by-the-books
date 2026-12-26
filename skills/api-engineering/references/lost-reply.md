# A write may have succeeded but the caller never saw the reply

Two guarantees are at stake. **Repeat safety** means a second attempt causes no second effect. **Outcome recovery** means a caller holding only what it sent can learn what the first attempt did. A design can have one without the other, and a caller usually needs both.

## Audit what already exists

A field called request ID proves nothing. Find the code and the constraint behind it, then answer:

1. Does the caller send the same value on every attempt for one intent? Tracing identifiers are often generated per attempt or by a gateway.
2. Does the server enforce uniqueness in the same atomic step as the effect, or only log the value or check before writing?
3. Can the caller recover the outcome with that value alone? If the job handle was in the lost reply, a lookup by handle is useless.
4. What does a duplicate get while the first is still running?
5. Is the record kept longer than the longest retry, including offline queues and manual replays?
6. Is the same value with changed intent refused, and current access checked before an earlier result is returned?

| Evidence | Action |
| --- | --- |
| All six hold | Reuse it, add nothing, test it |
| Unique, but changed intent or lost access gets the old result | Keep the constraint, bind the key to intent and recheck access |
| Unique, but the duplicate gets a bare conflict | Keep the constraint, return the original outcome or a way to fetch it |
| Used for tracing only | It is no protection. Add a claim, reusing the field if callers can hold it stable |
| Cannot be established from the code | Say so and give the test that would settle it |

**Naturally repeatable is a claim to prove.** Setting a status to `pending` looks repeatable, but a delayed repeat arriving after someone set `approved` rolls the state back. An upsert can also increment, notify or overwrite other fields. Repeat it only if the whole operation, side effects included, is safe with other writes in between. Otherwise guard it with a version precondition, which stops the damage but does not report the outcome.

## Add a claim when nothing suffices

Scope the key to the authenticated caller and the operation, and bind it to the request fields that define intent. Record the key in the same atomic step as the effect, backed by a uniqueness constraint, so two racing requests cannot both win. The same key with different intent is an error in the project's existing error format, never a silent replay.

- **On a live endpoint, accept the key without requiring it.** Released clients send none, and refusing them is a break. Calls without a key stay unprotected, so derive one where you can (below) and say which callers are not covered.
- **Where the key comes from.** The caller creates it when the user forms the intent, stores it before the first send and reuses it for every attempt. A key generated inside the send function, or per tap, is new each time and prevents nothing. Bind it to a cart or draft where one exists.
- **Scope to the account, not the credential.** Tokens rotate between attempts.
- **Compare intent, not bytes.** Hash the fields that define the request. Raw text differs by key order, and a client timestamp differs every time.
- **While the first runs.** With a uniqueness constraint in one transaction, the second insert usually waits. If the first commits, the second fails. Roll back and read the committed outcome in a new transaction, or use the engine's insert-if-absent form at an isolation level that can see the winner's row. If the first rolls back, the second proceeds. Bound the wait. If the claim commits before the work, return a distinct in-progress error and define who may take over a claim whose owner died, because a second runner is safe only once the first cannot still act.
- **What is replayed.** The first final result, or the identity of what was created if the contract says so. Check the caller's access again first, and keep secrets shown only once out of the stored copy. Refusals made before any effect, such as invalid input or throttling, need not consume the key.
- **Expiry.** After a key is purged, a late repeat looks new. Keep records past the longest retry horizon. For money, keep the operation ID on the business record permanently, since a column is cheaper than a second charge.

## When callers cannot send a key

Derive one from something they already send that is unique per intent, such as their order number. Do not silently drop writes that merely look alike: two equal transfers in a minute may both be intended. Warn or ask for confirmation instead.

In an unfamiliar protocol, carry the key where the contract already has room for caller data. The requirement is stability and atomicity, not a particular field or header.

If the write also reaches a system outside your transaction, this record cannot settle what happened there. That needs its own recovery path.

Verify in a test environment by committing the write and dropping the reply, then retrying: one effect, same identity, and the caller learns the outcome. Then overlap two attempts, reuse the key with changed intent, reuse it from another account, crash before commit, and change the state before a late repeat.
