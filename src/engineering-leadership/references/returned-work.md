# The delegate says it is done. Can it be accepted?

A report of success is a claim. Check it in an order that finds the expensive problems first.

1. **Compare against the request.** List each thing asked for and mark it delivered, missing or changed. Generated work can omit requested items while reporting the whole task as done.
2. **Look at what happened to the checks.** Scan for deleted or skipped tests, loosened assertions, raised thresholds, new suppressions, caught and ignored errors, and edits to the pipeline. A suite that went from 212 passing tests to 171 is green and needs explaining.
3. **Look outside the scope.** Unrequested files, new dependencies, and changed defaults each need a reason.
4. **Get the result independently.** Run the done-check from a clean copy of the exact revision, or read a pipeline result for that revision from a pipeline the delegate did not change. A log pasted into the report may come from an earlier state. Read changed checks, scripts and new dependencies before running them, and run unreviewed code in an isolated environment without production credentials or data.
5. **Try one thing the report does not mention**: a failure path, an empty input, an older caller.
6. **Confirm a maintainer can explain it.** If nobody can say why it works, nobody can fix it at night. Ask for a simpler version.

Scale this to the consequences. For identity, money, deletion or concurrency, read the change closely even when all checks pass.

Delegating the writing does not move responsibility. Whoever accepts the result answers for it, so "the tool wrote that part" explains nothing to the people affected.

## Fixes that keep breaking something else

The pattern: a fault is reported, a plausible patch repairs it, another behaviour breaks, and the next patch adds a workaround. After the second round, more patches are usually evidence that the cause is not understood.

- Save the evidence, then return only the delegate's own isolated changes to the last known good state. Uncommitted work belonging to someone else stays.
- State the fault as one failing check and ask for an explanation of the cause before another edit.
- If the explanation does not predict what you see, change something real: a narrower task, a different approach, a different delegate, or do that part yourself.

Repeating the request with more urgency adds no information.

## Send back, take part, or discard

- Take the units that pass if they are independent and useful alone. Do not take half of a change whose safety depends on the other half.
- Send back when the direction is right and the gaps can be listed.
- Discard when the approach is wrong. The effort already spent is not a reason to merge, and regenerating from a corrected brief can cost less than repair.

## When to do it differently

- For a mechanical change over hundreds of files, line-by-line reading is weak. Review the transformation, check a count in against a count out, and read a sample plus every case it could not handle.
- A throwaway prototype needs only to answer its question. Keep it away from real users and data, and label it so it is not promoted by accident.
- If you cannot run the check, for example because it needs hardware, ask for dated output tied to the revision and record the result as unconfirmed. Where a mistake would be costly or permanent, do not release it until a qualified person with the means has run the check.

**Verify.** Report acceptance under three headings: confirmed and how, not confirmed, not done. Something in the first with no revision or output beside it belongs in the second.
