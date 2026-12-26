# Should this be a field update, a flag or its own operation?

**Default:** create, read, update and delete do what their names say, with no surprises. If a change sends a message, moves money, starts work or passes through a state machine, expose it as a named action.

**Why.** Setting `status: "paid"` on an expense claim looks like an edit. A client that saves the whole record again may pay again. A script restoring a backup may make thousands of payments. The caller also cannot tell a refused transition from a validation error, and permission to edit becomes permission to pay.

**Use the project's existing form for actions,** whether a sub-path, a verb suffix or an RPC method. If the API already models transitions as field writes, follow it, and add safeguards: refuse illegal transitions, act only on a real change of value, and make repeats harmless. A plain setting with no consequence stays a field.

**Make actions repeatable.** Say what a second "cancel" returns. If already cancelled is the state the caller wanted, success with the current state is kinder than an error. For "send" or "charge", a repeat needs a request key.

**When actions multiply,** the resources are probably wrong. A dozen verbs on `order` may be hiding a shipment or a refund that deserves its own record. Which transitions are legal is a business rule that the owning service enforces; if every caller has to check it first, the logic has leaked out. The contract exposes the transitions and names the refusal.

## Flags

A flag may adjust output or detail. It should not switch what the operation fundamentally does. `delete?permanent=true` puts an irreversible act one mistyped variable away from a routine one, under the same permission. Use separate operations, which can have separate permissions, limits and audit records.

Name an option so that omitting it is harmless. A caller on an old client omits every new flag, so the default is what they get.

## Destructive and wide operations

Put the guard before the effect:

1. Refuse a missing or unknown filter. Never read it as "all".
2. Preview by default: return the count and a sample, change nothing.
3. Execute only on explicit confirmation, tied by a token to the identities that were previewed. Act only on those that still match, testing the match in the same statement or lock that deletes, and never on records that joined the match later. An expected count is a weaker check, because the members can change while the count stays the same.
4. Prefer a recoverable delete with a stated period and an undelete, and a separate permanent one.

**Deleting.** Decide what a repeat returns. "Already gone" as an error tells a caller whether this call did it. As success it makes retries simple. Follow the existing API, and otherwise choose by whether callers need that fact. A caller retrying a lost reply must be able to read either as done.

**Adding recoverable delete to a live API is a break** if deleted records start to appear in lists or fetches, or names stay reserved. Keep them hidden unless requested. Recoverable delete does not satisfy a demand to erase personal data.

## Trying without doing

A validate-only mode helps for costly or risky calls. It should run the same checks, including permission and conflicts, change nothing and trigger nothing outside. Say what it cannot check. A pass is not a reservation: state can change before the real call, so the real call must check again.

Verify on test data with stubbed effects by saving an unchanged record twice and confirming no effect fires, repeating each action, sending the destructive call with no filter and with a misspelled one, and growing the matched set between preview and confirm. Confirm that a caller with edit permission alone cannot trigger the action.
