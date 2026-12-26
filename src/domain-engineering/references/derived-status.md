# A stored field disagrees with the facts it should reflect

An order says paid while its payments add up to half. Decide which kind of value the field is before deciding how to fix it.

## Three kinds that look alike

| Kind | Example | Treatment |
| --- | --- | --- |
| Summary of current facts | Outstanding balance, item count | Derive |
| Record of a decision or promise | Loan approved, quote accepted | Store, with its inputs and time |
| Outside statement | Bank says settled | Store as received, with its source |

The test: if the inputs change tomorrow, should this value change with them? For a balance, yes. For an approval already told to the customer, no.

Recomputing a decision causes its own incident. A lender derives `approved` from score and income. The formula is tuned in March, and 40 customers holding February offers turn to declined. Nothing was corrupted. A decision was treated as a view. Store the outcome with the inputs and the version of the rule, and make a new decision a new record.

One word can hide both kinds. "Paid" may mean the payments cover the total now, or that we accepted this as settled on 3 May and released the goods. A later chargeback changes the first and not the second. Keep both, with different names, if the business uses both.

## Deriving

Compute on read from the source facts, in one named place. Then settle what the definition leaves open: do pending payments count, is a refund negative, does an overpayment count as paid, and is a zero-total order paid at once?

Values that depend on the clock, such as overdue or expired, should compare a stored due date with the current time. A nightly job that writes `overdue = true` is wrong until it runs and stays wrong after a late payment. If something must happen when the moment passes, such as sending a letter, a job does that and records that the letter was sent.

## When a stored summary is justified

Reading may be too slow, or the store may be unable to filter on a computed value. Then keep a copy on these terms:

1. It changes in the same commit as the facts, inside the operation that changes them, or its delay is stated and acceptable to every reader. Two concurrent changes must not each write it from a stale read: lock the owning record before reading and check that the read then sees earlier commits, or update it conditionally or by increment.
2. No other code writes it.
3. A check recomputes it from the facts and reports differences.
4. Decisions that cannot be taken back use the facts, or are guarded by the same commit.

A periodic sync that overwrites the field hides the second writer and leaves every reader wrong in between. Use one as a detector, not as the cure.

## Facts that arrive late

A total for a period, such as sales per day or usage against a monthly limit, has two times for each fact: when it happened and when you learned of it. Rules usually mean the first (event time, not processing time). Grouping by arrival time turns a delayed upload into a false spike and gives different answers when the data is reprocessed.

Unless the source closes the period, you cannot know that it is complete, so the business must choose what a late fact does after the figure has been used. Either leave it out, and count and report what was left out, or include it and issue a correction that names what changed. A figure already billed or filed is normally corrected by a new entry in an open period, not by silently recomputing the old one.

## Repairing the rows that already disagree

Stop the source first, or the repair is undone. Search for every writer. Two typical ones are a webhook that sets the flag before the payment row exists, and a refund that adds a row and forgets the flag.

Then sort the mismatches by cause instead of applying one update. In 300 orders you may find 220 with a missing flag, 60 refunded and 20 where the payment itself is missing. Recomputing fixes the first two groups. In the third the flag is the only evidence that money arrived, and recomputing would destroy it. Keep the old values until the groups are explained.

## Verify

In a test environment, exercise every operation that touches the source facts, including refund, void and partial payment, and compare the stored value with a fresh computation. Then alter the decision formula and confirm that past decisions do not move.
