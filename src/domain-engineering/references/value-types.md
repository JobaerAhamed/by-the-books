# Amounts, dates and quantities go wrong at the edges

A **value object** is compared by content and has no identity. Make one when the primitive carries a rule: a unit, an allowed range, a rounding rule or a meaning for comparison. Make it immutable, valid from creation and compared by content. A name or note with no rule stays a string.

## Money

Hold an exact amount with its currency and refuse to add different currencies. Binary floating point cannot hold 0.10 exactly. Minor units are not two digits everywhere: some currencies have none and some have three.

The harder part is rounding, which is a business rule with an owner.

**When to round.** Three lines of 1.05 with 10 percent tax, rounding half up. Per line, 0.105 becomes 0.11, giving 0.33. On the total, 0.315 becomes 0.32. Both are defensible and one is legally required in some places. If the invoice and the ledger choose differently, they disagree by a cent on thousands of documents. Ask which applies, put it in one function and store the rounded result.

**How to split.** 100.00 over three people is 33.33 each and leaves 0.01. Allocate: give each part its rounded-down share, then hand the leftover units out by a fixed order. The result is 33.34, 33.33, 33.33, and it always adds up. Choose who gets the extra unit and record it, so that a refund of one part returns the same amount. Dividing and rounding each part independently loses or creates money.

**Keep precision until the rule says round.** Unit prices, rates and usage charges can need more digits than a payable amount. 0.0004 per call rounds to nothing.

**Converted amounts.** Store the original amount, the rate used and the result. Converting back with another day's rate will not return the original.

## Dates and ranges

- A birthday, a due date or a night's stay is a calendar date, stored without a time zone. Deciding whether a due date has passed still needs one, so settle whose local day counts. An event that happened is an instant. A future appointment at 09:00 in Lisbon is a local time with its place, because the offset may change before then. Storing one kind as another moves things by a day.
- Prefer ranges that include the start and exclude the end (half-open). Adjacent ranges then touch without overlapping: 10:00 to 11:00 and 11:00 to 12:00 are both allowed. People and contracts often say "valid through 31 December". Convert at the edge to an end of 1 January and convert back for display.
- Decide whether an empty range, start equal to end, is valid, and how to say open-ended. Year 9999 as "no end" leaks into reports and arithmetic.
- "One month after 31 January" has no single answer. The business picks one. Compute each instalment from the original date, since adding a month at a time can drift, and check what the library does with a day the month lacks.

## Quantities

Carry the unit in the type or the name. Refuse to combine units without a conversion. Where goods are bought in cases and sold in bottles, choose one base unit for stock and state how a partial case counts. Percentages need the same care: decide whether 5 means 5 percent or a factor, and how two discounts combine. 10 percent and then 10 percent is 19 percent off.

## Where validation goes

Refuse input that is ambiguous or contradicts itself instead of repairing it. Cutting a reference to fit a column, rounding an entered amount or preferring one of two conflicting totals destroys what the sender meant and tells nobody. Accept a default only where the business has stated it, and report the rest with the offending field.

Creation refuses what can never be valid, such as an amount without a currency. Leave rules that depend on context to that context. Quantity as a type should not know that one warehouse limits orders to 12, or an old order for 15 can no longer be loaded.

Keep the project's existing money or date library, and wrap it only to add the business rule.

## Verify

Use property checks: parts sum to the whole for many amounts and part counts, adjacent ranges never overlap, and splitting and refunding returns the original. Test a currency without minor units, a month end, and a day with a clock change. Then compare one invoice total across screen, document and ledger.
