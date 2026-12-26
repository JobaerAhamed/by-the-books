# What identifies this thing, and what happens when that changes?

## Does it need an identity?

An **entity** is recognised through change; a value is only its content.

Ask whether this application must recognise the same one later, after its details change. For a customer the answer is yes. For a delivery address typed on an order it is no: if two orders have the same text, nothing connects them. The same real thing can go either way. A loan laptop is tracked by its serial number; spare cables are only a count. Without a need to track, compare by content and skip the identifier.

## Choosing the key

Default to an identifier with no business meaning, assigned once and not reused, in the project's existing format. Have the system assign it, not the user. Where outsiders see it, make it random so a neighbour's cannot be guessed, and still check access. Keep handles such as email, order number or registration plate as attributes, unique within a stated scope.

Email as a key shows why. Dana changes her address. Rows keyed by the old one now point nowhere, which is at least visible. Later someone else registers the freed address and inherits Dana's orders and audit trail, which nobody notices.

A natural key is right when all of these hold: an authority issues it, it does not change for the same thing, it is not reissued, and you have it at creation. Currency and country codes usually qualify, though check the reissue history, since some country codes have been reassigned. A membership row identified by person and group does too, if only one row per pair will ever exist. Adding a surrogate there buys nothing and permits duplicates unless the pair is still declared unique. If people can leave and rejoin and the history is kept, give each membership its own identity and declare the pair unique among active rows. National identifiers and plates look similar but get corrected, are missing for some people, or are sensitive. Do not use those as keys.

Gaps in a generated sequence are harmless, and renumbering to close them breaks references.

Do not build a parent or location that can change into an identifier. Needing to move records and renumber them is usually the sign that one did.

An identifier from another system needs its issuer beside it. "4711" from the old billing system and "4711" from the new one are different customers.

State the scope and lifetime of every uniqueness rule: per tenant or global, active records only or for ever. A closed account's username may need to stay reserved, so that nobody can receive its mail or its trust.

## Replacing a business key

1. Add the new identity and fill it while the old key still works.
2. Add it to each referring table, and resolve each row by who held the handle at that time. A reused handle makes the current holder the wrong answer.
3. Report rows that cannot be resolved. Do not attach them to a guess.
4. Make every writer set both references together and backfill again. Confirm that no new row lacks the identity and that each filled one matches whoever held the handle at that time. Move readers, then stop writing the old reference. Drop it only when nothing reads it, unresolved rows have been decided or their old value kept elsewhere, and a way back exists.

Audit rows often deserve both: the identity for linking, and the email as shown at the time, because that is what was observed. Changing the text in old audit rows to the new email rewrites evidence. Cascading a key change through every table repeats the whole cost at the next change and misses exports, logs and other systems.

## Two records turn out to be one person

A merge is a business operation, so give it rules:

- Choose the surviving identity and keep the retired one as an alias that resolves to it. Links, exports and partner systems still hold it.
- Decide per field which value wins, and keep the others where they carry consent, credit limits or legal names.
- Move or link the dependents, and check rules that now cover both, such as one trial per customer.
- Record enough to separate them again. Some merges are mistakes, and similar names and birth dates do not prove one person.

If certainty is low, link them as suspected duplicates and let someone decide. The reverse, one record used by two people, needs a split and a decision about every dependent row.

## Verify

In test data, change every business handle on a record and confirm that history, permissions and links still resolve. Give the freed handle to a second record and confirm that it inherits nothing. Merge two records, then follow a link that holds the retired identifier.
