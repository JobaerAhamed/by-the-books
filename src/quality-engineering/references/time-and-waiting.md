# The test depends on the clock, random values or something finishing

**Waiting for asynchronous work.** A fixed delay is wrong in both directions: too short on a busy machine, wasteful on every other run. In order of preference:

1. **Wait on the work itself:** the returned handle or a completion signal.
2. **Poll the observable condition** with a short interval and a generous upper bound. The bound costs nothing on success, so size it for the slowest machine and make its failure message show the last value seen.
3. **Control the scheduler:** run queued tasks by hand or advance a fake clock.

Poll for the final condition, not an early sign of it. A row that exists with status "processing" ends a naive wait too soon. When checking that something does not happen, there is nothing to wait for. Wait for a later event that proves all work able to produce the effect has finished, then assert absence. A marker sent afterward through the same queue proves it only when messages and their downstream effects complete in order. If no such event exists, a short delay is the remaining option. Say that it can only miss defects, never prove absence.

**Failures on other threads.** An assertion that throws in a background worker may be swallowed, leaving a green test. Bring the result back to the test's own thread and assert there.

**Reading the clock.** Pass the moment in as a value where one operation needs "now", because it also stops a long operation from seeing two different days. Supply a replaceable clock where code asks repeatedly. If the project already patches time through a library, use that. Beware of code that read the clock when it was loaded, before the patch.

Moments worth a case, when the rule concerns dates:

- The instant before, at and after an expiry.
- 31 January plus one month, and 29 February plus one year. The answer is a business rule.
- The local day of 23 or 25 hours at a clock change. "24 hours later" and "tomorrow at the same time" differ.
- A user whose date is already tomorrow while the server's is not.
- Two events with the same timestamp, and a clock that steps backward.

Run the suite once with a different time zone and once with the supplied clock set past month end. Do not change the system clock of a shared machine. Failures there are assumptions in the tests or the product, and both matter.

**A frozen clock hides things.** Timeouts never fire, durations are zero and ordering by timestamp ties. Advance it deliberately in tests about elapsed time. A fake clock also does not affect the database's own `now()` or a remote service, so an expiry computed in SQL ignores it. In that case place the row's timestamp relative to the database's time.

**Random values and identifiers.** Use chosen values where the value matters. Use generated unique values where only uniqueness matters, such as a customer reference in a shared store. Do not generate values that influence the expected result unless the test checks a property and prints its seed. If code shuffles or samples, inject the source and assert the rule, for example "each item appears once", instead of a particular order.

**Unordered results.** If the contract gives no order, compare without order. If users see an order, the missing sort is a product defect, so do not sort in the test to hide it.

**When a real delay is right.** A few checks concern actual timing: a driver's debounce, a real lease expiring in an external store. Keep them few, shorten the configured interval, put them outside the fast suite and allow a wide margin.

**No seam exists.** Add a parameter whose default is the real clock function, not a time read once. Where the language has no defaults, or the function is passed as a callback or implements an interface, keep the old signature as a wrapper that supplies the real clock. Avoid a branch on "running in test", because then the tested path is not the shipped one.

**Verify.** Search the changed tests for fixed sleeps, direct clock reads and unseeded random calls, and justify each one left. Run the test while your own machine or an isolated runner is under heavy load. Then make the awaited work never finish: the test must fail within its bound with a message that says what it was waiting for.
