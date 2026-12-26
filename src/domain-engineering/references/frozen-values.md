# Old records change when current data changes

Last year's invoices show today's price. A delivered order shows the address the customer moved to last week. A record of what was agreed is reading data about the present.

## Sort the fields

For each value shown through a reference, ask: if it changes next month, should this old record show the new one?

| Answer | Treatment | Examples |
| --- | --- | --- |
| No, it was agreed or acted on | Copy the value, or pin an immutable version | Unit price, tax rate, delivery address, terms accepted |
| Yes, it is about reaching or describing them now | Keep the reference | Current contact email, account manager |
| Both are asked for | Keep both, with distinct names | Name on the document and the customer's present name |

Copying everything is the opposite mistake. A subscription that copied the email at sign-up keeps sending payment warnings to a dead address, however often the customer updates their profile.

## Copy or pin a version?

- **Copy** when the values are few, or the result was calculated or negotiated. Copy results as well as inputs: the line total and tax actually charged, because recomputing with next year's rounding will differ.
- **Pin a version** when the content is large or shared, such as terms and conditions or a questionnaire. This is safe only if a version cannot be edited after use and will be kept as long as the records that rely on it.
- **Looking up a price by date** is weaker. It misses discounts and manual changes, depends on correct backdating, and returns a different result if someone fixes the price list. Use it to reconstruct, not as the record.

Keep the link to the product as well. The copy says what was agreed, and the link lets you ask which orders contained it.

## The moment of freezing

Name the operation that fixes the value: quoted, placed, invoiced. Before it, values should follow the present, and the customer should be told when they move.

A basket filled on Monday at 20 and paid on Friday at 25 is a decision for the business: honour, notify or ask again. What must not happen is showing 20 and charging 25. Send the price the customer saw with the confirmation and refuse or ask on a mismatch. A quote is a promise with an expiry, so it freezes earlier and carries its own end date.

Different values can freeze at different moments. The price freezes at placement, the address at dispatch.

## After freezing

A frozen record can still be wrong. Correct it by a recorded act, such as a credit note and a new invoice, not by editing the copy. An unsent draft can simply be edited.

Copies of personal data stay subject to retention and erasure duties. Copy what the record needs and not the whole customer.

## Repairing history

Old records have no true value stored, and filling them with today's price makes the error permanent. Look for evidence in this order: sent documents, payment amounts, price change logs, backups. Mark each value as recovered or estimated, and leave it unknown when nothing supports it. If wrong figures have already been sent out, that is for the finance owner to decide.

## Verify

In test data, create the record, change every referenced source and read it again. Agreed values should be identical, and values meant to follow should have moved. Delete or retire the source and confirm that the record still renders. Render an old document again and compare it with the copy that was sent.
