# Code has to consume what the model returns

There are two separate problems: getting a value the program can read, and getting a value it should accept. A schema handles the first only.

**Shape: climb only as far as needed**

1. Use the provider's or runtime's schema-constrained output if it is available and supports your schema.
2. Otherwise show the format with an example, parse strictly and make one bounded retry containing the parse error.
3. Repair only slips with a single meaning, such as a surrounding code fence. Guessing at a missing brace or a truncated array can fabricate a record.
4. Consider tuning only if format failures persist at a volume that matters.

Constrained output can still be refused, truncated or unsupported for part of a schema. Check the finish reason and any separate refusal field before parsing. If output stopped at the length limit, the same limit is likely to cut it off again, so do not simply retry: raise the limit, request fewer items or process in pages.

**Design the schema so honesty is possible**

- A required field with no way to say "absent" invites invention. If an invoice has no purchase order number, `po_number: string` pressures the model to produce one. Allow null, and ask for the reason or source span if that helps review.
- A closed label set needs `other` or `unclear` with a defined destination, unless the real domain is exhaustive.
- Put evidence or working fields before the decision field if you want them to inform it, and confirm in the raw output that your provider generates them in that order. Order can differ for optional fields and for tool-call inputs, so make both fields required and check each way you call the model. Text generated after the decision comes too late to change it.
- Keep identifiers as strings. Ask for amounts with currency, and dates in one stated format.
- Flatten deep nesting where you can, and leave computed totals to code.

**Values: validate as if a stranger sent them.** Check that the label is in today's code list, the record exists and is visible to this caller, the number is in range, the line items sum to the total, and the quoted span occurs in the source. A schema enumeration covers the first check only while it matches the live list and is enforced exactly, so compare in code, capitalization included. State can change after a check, so enforce ownership and state rules again in the write itself.

**Give every invalid result a destination before launch**

| Result | Default |
| --- | --- |
| Unparseable | One retry with the error, then the failure path |
| Parsed but breaks a rule | One retry stating the broken rule if the model could fix it, else a person or queue |
| Valid `unclear` | Review queue, not a retry until it guesses |
| Batch with one bad item | Hold that item and commit the rest, unless the batch must be atomic |

Do not coerce an unknown label to the nearest valid one. That turns a visible fault into quiet corruption. Mapping is acceptable for agreed synonyms kept in code. Cap retries, and record invalid results by class and prompt version, without storing sensitive text.

Constraining format can sometimes reduce answer quality on reasoning-heavy tasks. If scores fall after turning it on, compare a first call that reasons freely with a second that formats, and keep the simpler option when there is no measured loss.

Text shown straight to a person needs no schema. In an old or unusual stack, a fixed set of codes, one record per line and a validation step in the existing batch language do the same job.

**Verify.** In a test environment with test tenants and a test table, feed the consumer, with the model stubbed, a well-formed nonexistent code, an out-of-range amount, another test tenant's identifier, a null in a field the business rule requires and a truncated response. None of these invalid values may reach the final table, and each must end at a defined destination. Then feed a null in a field allowed to be absent, and confirm it is accepted and stored as absent.
