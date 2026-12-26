# Reporting a defect so that the right decision gets made

A found defect that is reported poorly tends to stay unfixed. Not every one should be fixed, but the choice ought to be made on facts.

Remove secrets and personal data from logs and screenshots. A security hole goes to the private channel the project uses, not to a public tracker.

**Is it a defect?** Say what you are comparing the product against. If that is written down, quote it: failing to do it, or doing what it rules out, needs no debate. A result that is plainly wrong for the user's task, or a product too slow or awkward to finish it, is a judgment, so show the evidence and let the owner decide. Behavior nobody asked for, or missing and clearly needed, is a gap for whoever owns the requirement to settle.

**The report.** One defect per report; split when in doubt, or one half gets closed with the other.

- A title stating the failure and its condition: "Export of a filtered list contains only the first page".
- The smallest steps or input that still fail, the version and environment, and how often it happens.
- What was expected and why (the requirement, or your stated assumption), and what happened, with the error or output.
- Impact in the owner's terms: who meets it, what is lost, whether it can be undone, any workaround.
- What has been ruled out. Keep guesses about the cause labeled as guesses.

**Severity and priority are separate.** Severity is how bad the effect is. Priority is how soon it should be fixed. A rare corruption of stored data can be severe and still wait behind a minor fault that every customer sees today. Set severity from evidence, and propose a priority for whoever owns the schedule.

**Making the case.** Find the doubt the reader is most likely to have and answer that one. If they cannot make it happen, supply a reliable reproduction. If they call it intended, quote the line it contradicts. If it looks too minor, give the share of users it reaches. If changing the code looks dangerous, show how small the change can be. If there is no time, offer the workaround and a condition for revisiting. State it once, clearly, and record the decision and its reason.

**Life of a report.** Open, resolved, verified and closed, plus deferred with a condition for revisiting. Verify a resolution on a build that contains the fix before closing, and reopen rather than filing a duplicate. Use the project's tracker and states if it has them.

**Learn from the pile.** Note where each defect was introduced and what should have caught it. A recurring origin, such as unclear requirements or one integration, is where the next check belongs.

**Verify.** Someone who was not there can reproduce the failure from the report alone.
