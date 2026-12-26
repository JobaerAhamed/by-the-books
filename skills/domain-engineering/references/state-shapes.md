# Some combinations of status and fields should be impossible

Symptoms: shipped with no tracking number, paused and cancelled at once, a status list that keeps growing, code that asks three nullable fields what state something is in.

When states carry different data or rules, give each state its own shape holding only what is valid in it, distinguished by an explicit tag, so an impossible combination cannot be built. Handle the set with no catch-all that accepts unknown states: where the compiler can check this, make a new state break the build at every unhandled branch; otherwise fail loudly at run time. States differing only by label need just an enumerated field.

## Is this one lifecycle or two?

Decide this before designing shapes. Names like `paid_unshipped`, `paid_shipped` and `refunded_shipped` show two things moving independently. Payment with 4 states and delivery with 5 give up to 20 combined names, and each new state multiplies the list.

- **One status** when each move excludes the others: draft, submitted, approved.
- **Two statuses** when either can advance without the other. Then write the few rules that connect them, such as no dispatch before payment is authorised, and enforce those in the operations, with one lock or version covering both statuses.
- **A set of holds** when several reasons can apply together. An account can be under fraud review and also missing documents. Model a list of holds, active when the list is empty, because a single "blocked" status loses one reason when the other is lifted.

A flag computed from time or other facts, such as overdue, is usually not a state.

## What each shape carries

Give a state the data that must exist in it. Then check what must survive the exit. An order cancelled after payment still has a payment, and the refund depends on it. A cancelled shape holding only a reason has thrown that away. Either keep facts such as payments beside the lifecycle or let the later shape carry them.

Do not fill a hole with an invented value. If 40 old shipped orders have no tracking number, then "shipped, tracking unknown" is a real case. Model it for legacy rows, and refuse it for new ones.

If the states differ only by label, an enumerated field is enough. Forcing a type per state there adds conversions and prevents nothing.

## Storage and unknown states

One row with nullable columns can stay. Convert at the storage edge into the valid shapes and convert back when saving. A storage check can restate the simple cases, such as shipped requires tracking.

A row that fits no shape is evidence. Report it with its identifier and set that item aside. Defaulting it to draft or active turns one bad row into wrong behaviour. Stopping the whole batch for it is usually worse than isolating it, except where partial results would be misleading, as in a financial total.

During a rolling release, old code will meet the new state. Teach every reader to handle it before any writer produces it. Old code that rewrites a record must also keep the fields it does not know, or it erases them without an error. For display only, "unrecognised state" is an acceptable answer. For a decision about money or access, refuse.

## Under deadline

The smallest sound step is to refuse the impossible combination in the operations that write it, and to count the rows that already have it. Cancelling, for instance, also ends the pause. Reshape afterwards. That stops new damage without touching every reader.

## Verify

In a test environment, try to construct each combination the business calls impossible, through every writer and a raw stored row. Creation should fail, and reading should report. Add a pretend new state and confirm that every place that decides on state is flagged by the compiler or by a test. Move one record along the longest path and check that nothing needed later was dropped.
