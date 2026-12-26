# One word means different things in two parts of the system

Two modules each have a Customer, and someone wants to merge them. Or there is one Customer with 60 fields, half of them empty for any given caller.

A **bounded context** is the area inside which one model and its words hold. Draw it where meanings change, not where folders or services happen to lie. Inside it, merge often and test together, so the model does not split unnoticed; across boundaries that pace is not needed.

## Compare before deciding

List for each side the fields it reads, the fields it writes, the rules it applies and when the thing begins and ends. Beginnings and endings are the most telling and the most often skipped. For sales a customer exists from the first call. For billing it exists from the first contract, and it cannot disappear while anything is owed.

| Finding | Do |
| --- | --- |
| Fields and rules barely overlap, or a field's meaning depends on the caller | Two models, each named for its area, linked by an identifier |
| Same fields, same rules, one team | Merge. The duplicate will drift |
| Same fields today, but different owners and different reasons to change | Keep two. The likeness is coincidence |
| A few stable values are truly common and both teams will review changes | Share only those, as a small part with both as owners |
| One side holds the facts and the other needs a few | The other keeps a small view of its own, filled from the owner |

If the information is missing, look in the code or ask. "Duplication is bad" and "every area has its own model" are both guesses until the lists exist.

## What the wrong choice costs

**Merged wrongly.** Optional fields pile up, and `status = active` means "may sign in" to one side and "may be invoiced" to the other. Support deactivates an abusive user and invoicing stops. A test in either area passes.

**Split wrongly.** A rounding fix goes into one order line and not into the other, and the report disagrees with the invoice. In a single team's area that is a plain defect.

## Splitting an existing shared type

1. Name the two meanings, using what each group says. If both say "customer", qualify it in code by module: `billing.Customer`.
2. Assign every field to one owner. A field that both sides write with different meaning is two fields.
3. Put the translation in one place on the consuming side. It covers creation, change and the end: what billing does when sales closes a customer.
4. Move callers over one at a time. Drop a stored field only once its values are moved and compared, no report, export or other system reads it, and a way back exists.

Decide what happens when the two disagree or one arrives late. Billing may hear about a customer it does not know yet. Saying "they share an identifier" leaves that open.

One-to-one is an assumption worth testing. One billing customer may be five support customers, such as a company with five offices. If so the link is a relation with its own rules, not a shared key.

## Independence from deployment

Two models can live in one codebase, one database and one release, as separate modules. A vocabulary split alone is no reason for two services. Conversely, one shared model used by two deployed services ties their releases together.

A company-wide standard for exchanging customer data can also be reasonable. Keep it as an exchange format at the edge. When it becomes everyone's internal model, no team can change a rule without the others.

## Verify

Take two recent or planned changes, one from each side, and count the files each touches under the proposal. After a split, a new billing field should touch billing and perhaps the translation. After a merge, a rule change should happen once. Then trace a closed customer and an unknown identifier through the link.
