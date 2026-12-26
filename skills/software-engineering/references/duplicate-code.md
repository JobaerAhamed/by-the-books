# Two or three pieces of code look the same

**Test for shared knowledge** (DRY is about facts, not text). Name one plausible change. Would it force every copy to change, in the same way, at the same time? If yes, they are one rule written several times and will eventually disagree. If the copies answer to different owners or reasons, the resemblance is an accident and joining them couples things that will drift apart.

A shipping form and a warehouse form may both check that a postcode has five digits. If the carrier's rule changes, only shipping should move. The tax rate for a given place and date is one fact. If invoices and refunds each keep their own copy, a correction to one leaves the other charging or returning a wrong amount.

| Case | Default |
| --- | --- |
| One fact with one correct value: rate, limit, wire format, business rule | Single source from the first use |
| Same steps, reasons unclear, two copies | Leave them, and decide when a third arrives |
| Same steps, proven to change together | Extract the common part |
| Similar text, different reasons to change | Keep apart, and say why in review |
| Test setup and assertions | Repeat what makes a test readable alone |

The rule of three is a way to wait for evidence. It does not apply once you already know the copies are one fact. A single source still allows variation the business really has: rates that differ by country or date need a lookup by effective date, and a refund usually needs the rate in force at the sale, so check that before replacing two constants with one current value.

**Extract the smallest common thing.** Three exporters with the same 40-line loop may share only "read rows in pages". A function taking rows and a callback captures that. A base class with `beforeRow`, `afterRow` and `skipHeader` hooks moves the control flow out of sight and lets one exporter's need alter the others. Prefer a function or composed object over inheritance unless every subtype can honestly stand in for the parent (Liskov substitution) and wants its whole interface. Inheritance covers only one axis of variation; when a second appears, or half the methods do not apply, move to delegation.

**Signs that an existing helper merged the wrong things**

- boolean or mode parameters that select unrelated behavior for one caller
- conditions testing who is calling
- a fix for one caller that breaks another
- arguments that half the callers pass as null

To repair it, copy the helper's body back into the caller you are changing, delete the branches that caller never takes, and leave other callers on the old helper until they are touched. Then extract what is still identical. Doing all callers at once is reasonable when they are few and tested.

**Before replacing copies, compare them closely.** Near-duplicates often differ in one operator or an extra null check, and that difference may be a bug fixed in one place or a deliberate exception. List the differences, check history for each, and treat "make them the same" as a behavior change for any copy whose result moves. Search for further copies in other spellings: SQL, client code, documentation, configuration.

**Across a deployment or team boundary,** sharing code brings versioning and coordination. Two copies with a contract test may be cheaper than a shared package. How to share between services is a separate architectural decision.

Verify by making the named change once in the shared source and confirming that every former copy reflects it, then checking that no caller passes a flag to opt out. For copies you kept, write the different reason each would change.
