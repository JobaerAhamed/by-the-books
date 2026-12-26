---
name: api-engineering
description: Use this skill when callers of an API get duplicate orders or charges, lose replies, miss records after paging, break after a response change, or receive webhooks twice. Use it to design or review endpoints, schemas, errors, rate limits, retries, async jobs, versioning and deprecation as callers see them. Not for tuning a query or a deployment behind an unchanged contract.
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# API engineering

A contract is whatever callers depend on, not what you meant to promise. Look at the calling side first: client code, contract tests, published docs, permitted usage logs. Keep the project's protocol, list and error forms, naming and version scheme unless they cause the defect, since one odd endpoint costs every client a special case, and answer at the size of the request. Each arrow leads to the steps, limits and exceptions its line leaves out. Before you answer, open the one or two that match the case; skip them only for a quick question with little at stake.

## Rules that settle most arguments

1. **Hyrum's law: with enough callers, every observable behavior is depended on.** That includes order, timing, error text and field presence.
2. **Judge a break from the caller's side, and fear the silent one.** A loud failure gets reported; a silently truncated list gets stored.
3. **A lost reply is not a failed write.** A request ID used only for tracing prevents nothing.
4. **Add rather than alter.** A tolerant reader ignores a new field, but not every caller is one, and a new enum value breaks many that are.
5. **Say what the caller can do next:** a stable code, whether a retry helps, whether it may have applied.
6. **Every list, payload and rate has a published limit from day one.** Accepting more later is easy. Accepting less or returning more is a break.

## A call may run twice or vanish

- **Reply lost or button pressed twice:** find what makes the write repeat-safe before recommending any retry. If nothing does, claim a caller-supplied key, scoped to account and operation, committed with the effect, and keep it longer than the longest retry. → [lost reply](references/lost-reply.md)
- **A duplicate arrives while the first still runs:** if claim and effect share one transaction, it waits, then reads the first result. If the claim commits first, answer "in progress", and let nobody take over until the first run can no longer act. → [lost reply](references/lost-reply.md)
- **A duplicate already went through:** once the records confirm both, propose undoing one to whoever may approve it. Only an unknown outcome waits.
- **A request key comes back:** refuse it if the intent changed, and recheck access before replaying the result. → [lost reply](references/lost-reply.md)
- **The write also charges, emails or calls another system:** commit a pending intent first and pass an operation ID along. → [external effect](references/external-effect.md)
- **Client retry code:** retry only temporary failures of repeat-safe calls, in one layer, capped and jittered, inside the deadline. → [client retries](references/client-retries.md)
- **A fresh write is missing from a read:** rule out filters and paging, return the created record, and make a resubmit harmless. A fixed delay is no fix. → [read after write](references/read-after-write.md)
- **Work outlasts the request:** record it durably and return an operation to fetch, which a repeated start finds. Answer directly if it reliably finishes in time. → [slow work](references/slow-work.md)

## Something callers use changes

- **Shape, size, order, default or meaning:** make the new behavior opt-in, unless every caller is known and unaffected. A data leak or wrong charge is fixed at once, and callers told. → [changed response](references/changed-response.md)
- **Removal or shutdown:** measure use per caller across the rarest caller's cycle before setting a date, unless a security or legal emergency justifies stopping the harm now. Tell each remaining caller directly. Switch off reversibly before deleting. → [retirement](references/retirement.md)
- **Choosing versions:** by who controls caller upgrades and how many old versions you can keep correct. → [version scheme](references/version-scheme.md)
- **Catching breaks in the build:** diff against the released schema, not the last commit. → [contract checks](references/contract-checks.md)

## Events cross to another party

- **Sending:** record the event in the same transaction as the change (an outbox), promise no more than retries keep, and offer a way to fetch missed ones. → [sending events](references/sending-events.md)
- **A subscriber gives you a webhook URL:** it can point into your network, so verify ownership, block internal addresses at connect time and follow no redirects. → [sending events](references/sending-events.md)
- **Receiving:** verify the sender and its right to the account, store under sender and event ID, acknowledge, then commit the effect and its done mark together. → [receiving events](references/receiving-events.md)
- **Received events out of order:** ignore an older snapshot, apply every distinct delta, and hold or refetch a transition that came early. → [receiving events](references/receiving-events.md)
- **Trusting:** check the signature over the raw bytes as documented; a timestamp still needs deduplication. Unsigned? Treat it as a hint and fetch the state. → [event authenticity](references/event-authenticity.md)

## A new or changed surface

- **Resource boundaries:** start from caller tasks, not tables. → [new surface](references/new-surface.md)
- **Lists:** page a new list from the start, ending only when the continuation token is absent, unless it has a small hard maximum. → [lists](references/lists.md)
- **Updates:** change only the named fields, and require a version where a lost edit matters. Newly requiring one on a live operation is a break. → [updates](references/updates.md)
- **Field types:** large integers, IDs and exact decimals travel as strings in JSON; add a field rather than retype one. → [field types](references/field-types.md)
- **A change that sends, pays or moves a state:** give it a named action, unless the API already models these as guarded field writes. A plain setting stays a field. → [actions](references/actions.md)
- **A wide delete:** refuse a missing or unknown filter, preview, and delete only confirmed records that still match, checked atomically. → [actions](references/actions.md)
- **Batches:** authorize every item. All or nothing only without outside effects, else a result and key per item. → [batch](references/batch.md)
- **Errors:** never report an outage as "not found". → [errors](references/errors.md)
- **Rate limits:** log would-be rejections before enforcing, unless callers threaten the service now: then limit only those. → [rate limits](references/rate-limits.md)
- **Past versions of records:** only for a stated need, with a way to purge a leak. → [revisions](references/revisions.md)
- **Protocol, polling or push:** decide by who the callers are. → [interaction style](references/interaction-style.md)
- **Outside developers:** publish limits, errors and which calls are safe to repeat. → [developer docs](references/developer-docs.md), or [developer debugging](references/developer-debugging.md) when they cannot tell why calls fail

Stack notes, only when the repository shows it: [binary schemas](references/binary-schemas.md) (Protobuf, gRPC, Avro: never renumber or reuse a field number) · [HTTP details](references/http-details.md)

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

A timeout means unknown, not failed, and finding no record proves nothing while the first attempt can still land. Repeat only if one of these holds: repeating is harmless; the receiver still deduplicates the same operation ID with the same arguments; or the first attempt can no longer take effect and the authoritative record, read after that point, shows nothing. Otherwise leave it pending until a definitive answer or a person settles it. Do not refund or undo it on a guess.

- Enforcing a limit, switching off (even briefly) or deleting something live, and contacting callers need the service owner's authorization, even in an emergency. Without it, prepare the change and notice and escalate.
- Run tests that drop replies, kill processes, delete or flood only in a test environment.

## Finish

For a review, open only what the change touches. Lead with the failing caller sequence, then the smallest fix that keeps running callers safe; in a design, show one literal exchange including the failure. Name one test a caller could observe, such as dropping the reply after commit. State what you could not establish. Leave tables, access rules and business rules to their owners.
