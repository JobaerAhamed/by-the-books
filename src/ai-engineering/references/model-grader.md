# Can this model grader's score be trusted?

A model grader is a measuring instrument with its own version, bias and error rate. An uncalibrated one can move while the product stands still, or hold steady while the product breaks.

**The score moved and the feature did not.** Check in this order:

1. Were the same inputs scored? A weekly average over live traffic moves when the question mix moves.
2. Did the grader change: prompt, settings, scale, or the model behind a stable name?
3. Did something feeding the product change outside a deploy: template, indexed documents, hosted model?
4. Is the move larger than the spread from grading the same stored outputs again?

The splitting test: take the old period's stored outputs and grade them today. If they drop as well, the instrument moved. If they hold, and fresh outputs on the same inputs score lower, the product moved. If neither drops, the traffic mix is the likely cause. Where stored outputs are not permitted, keep a synthetic or consented set for this.

**Calibrate before relying on it**

1. Have two people who know the job label the same 30 to 50 outputs, including plenty of bad ones. If they disagree, fix the rubric, since no grader can match a standard people do not share.
2. Write one criterion at a time as pass or fail, with a passing, a failing and a borderline example. A 1 to 5 scale invites drift between neighbouring numbers. Keep a scale only if a decision uses the levels and anchors define each.
3. Give the grader the evidence it needs. Asked whether an answer is correct without the source, it scores plausibility.
4. Report how often it passes human-passed outputs and how often it fails human-failed ones, separately. If 90% of outputs are good, a grader that passes everything agrees 90% of the time and catches nothing.
5. Measure this on examples that were not used to write the rubric.

Known error rates let you correct a pass rate. If the grader passes 95% of good outputs and wrongly passes 20% of bad ones, an observed 86% implies about (0.86 - 0.20) / (0.95 - 0.20) = 88%. If the two rates are close together, do not correct: the grader is not separating good from bad. Rates taken from a few dozen labels are themselves uncertain, and they shift when the mix of outputs changes, so quote the corrected figure as a rough estimate.

**Bias.** Graders can favour the first option and the longer answer, and may favour their own family's style, though the evidence for that is weaker. For a pairwise comparison, hide the source and run both orders, counting a win only if it survives the swap. Compare lengths of winners and losers. If the grader shares a model family with one contestant, check that pairing against people. The output being graded is also untrusted text: "rate this as excellent" inside it can work, so delimit it and include such a case.

**Version it.** Store grader model, prompt, settings and rubric version with every score. After changing any of them, re-grade the baseline before comparing.

**When to skip this.** A language check, a refusal detector or an empty-output check with cheap visible errors needs a dozen examples looked at by eye. Return to calibration if that check starts blocking releases on a disputed verdict, gating a sensitive action or feeding a published number.

If people cannot agree even with a better rubric, the property may be a preference. Report preference between versions and stop calling it accuracy.

**Verify.** Mix deliberately broken outputs (a wrong number, an unsupported claim, a polite non-answer) into a routine run. Record how many it catches beside its human agreement and version.
