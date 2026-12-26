# How will we know it is done: "fast", "robust", "works like the old one"

A criterion is usable when two people running the same check would agree on the result. Turn each expectation into one of these.

- **A measurement:** the number, the percentile, the data and load behind it, and where it is measured. "95 percent of searches over the full catalog of 2 million items, 50 at a time, answer within 300 ms as timed in the browser against staging." Without the conditions, a laptop with ten items passes. Where you can, measure where the user feels it, since server timing misses network and rendering time.
- **A named scenario:** starting state, action, expected result. "With the index service stopped, search returns results from the database within 2 s and shows a notice."
- **A comparison:** the same inputs through a reference, with the allowed differences listed.
- **A human judgment,** when no better proxy exists: who judges, on what, against which question. "Three support agents complete a refund without help" is checkable. "Intuitive" is not. An invented number for something only people can judge is worse than an honest review.

**Fill the gaps yourself, then ask to be corrected.** An open question such as "how fast?" stalls. Look for a source first: a contract, current production timing, a neighboring feature. Then propose: "I assumed the present p95 of 450 ms must not get worse." Mark which numbers are assumed. Do not commit someone to a target they have not seen. With no written requirement at all, explore the running product and offer what it does as a draft to confirm; exploring will not reveal a missing feature.

**Write down the failures everybody assumes.** Include losing data, a silent wrong answer, a partial write, being unable to undo, and showing another customer's data. Also write down what must stay unchanged. At least one criterion should describe something going wrong, since that is where "done" is disputed.

**Check the requirement, not only the product.** Before building, look for contradictions, a missing case, a number nobody can measure, and a solution presented as a need. After the criteria pass, ask whether meeting them serves the purpose. A report can meet its specification exactly and be useless because it closes at the wrong hour.

**"Like the old one."** The old system is a source of answers and also a source of defects.

1. Collect inputs from real use, with permission and cleaned of personal data and secrets, plus the rare types: old customers, discontinued products, the largest case.
2. Run both on the same inputs with the same reference data and date.
3. Define equality before looking: to the cent, order ignored, which fields count.
4. Sort each difference: new defect, old defect to keep, old defect to fix, not comparable. Only an owner can choose between the middle two.
5. Report agreement with its scope: "9,940 of 10,000 March quotes match, 48 differ by rounding, 12 unexplained, no quotes from leasing customers in the sample."

Running both in production works too, with the owner's agreement and when the new one has no side effects. Shadowing a system that sends mail or charges cards needs those effects disabled first.

If the old one cannot be run, use its stored outputs, its documents and the people who used it, and say that the evidence is thinner.

**Size it.** A small internal change may need only one criterion. Exploratory work has no criteria yet: limit the time and define what question it must answer.

**Make them runnable.** Each criterion names its check and when it can first be run. A criterion that can be checked only after release needs an owner, a signal and a date.

**Verify.** For each criterion, describe a result that would fail it. If you cannot, rewrite it. Confirm that an implementation doing nothing, or returning a constant, fails at least one.
