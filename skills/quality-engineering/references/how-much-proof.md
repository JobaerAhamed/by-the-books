# Are these tests enough, and what may be claimed from a green run

**Coverage answers one question: which code did no test run?** It cannot say that a result was checked. A test that runs every line and asserts nothing reaches 100 percent line coverage. Line coverage can also be full while a path is untested: in `if admin or owner`, one administrator covers the line and the owner rule never decides anything. Read the uncovered list, ask what requirement each branch serves, and write the test from the requirement. Some uncovered code should be deleted instead.

**Sensitivity answers the better question: would we notice?** This edits code, so do it only where edits are authorized, in a scratch copy or as single reversible edits, and skip any defect whose run could send, charge, delete or write outside disposable storage. In a review, name the defects worth planting and say they were not run.

1. Pick three to five places where a mistake would hurt.
2. Plant one plausible defect at a time: flip a comparison, drop a condition, return a constant, skip the save, swap two arguments of the same type.
3. Run the tests that should notice.
4. Undo that edit by reversing exactly it. Do not reset the file, which may hold other work.

A survivor means a missing case, a weak assertion or an equivalent change that alters nothing observable. Mutation tools automate this and are slow, so limit them to the changed logic. A score of 100 percent is not a goal, since equivalent changes cannot be caught.

**Suspicious greens.** Be suspicious of a green run with zero tests collected, a filter that matched nothing, a skipped group, an assertion in a callback that never ran, a mock that answers any call, or a cached result. Compare the number of tests with what you expect, and check the exit status of the actual command.

**Percentage targets.** If the project enforces one, meet it with tests of the untested rules and say that the number is not the evidence. Do not promise a figure that the time allowed could reach only through tests written to move it: cover the ranked risks first and tell whoever set it what it will and will not show. Offer a measure tied to the failures they fear, and leave any change of target to them. Do not exclude files or add empty tests. A floor against wholesale removal is a reasonable use. If you are asked to choose a target, suggest looking at coverage of changed lines plus a sensitivity check on risky code. In regulated work a structural coverage level may be mandatory, and then it is a requirement.

**Match the evidence to the claim.**

| Claim | Needs |
| --- | --- |
| The rule is computed correctly | Independent expected values at the edges |
| It works when assembled | A run through the real configuration and store |
| It survives failure | The failure was staged |
| Nothing else changed | Before and after comparison of the affected behavior |
| It works for users | Someone used it, or production signals after a limited release |

A lower row is not implied by a higher one. Different methods find different defects: tests, reading the diff, static checks, exploring by hand. For a risky change use at least two that fail differently.

**A clean run means that these checks found nothing.** Defects cluster, so widen the search around one before calling the area finished.

**Writing it up.** Say what ran, on which version and environment, and the result. Then what did not run and why, and what risk that leaves. For example:

> 128 unit tests passed locally on the current branch. The browser suite needs a test account and was not run. The new cancellation fee has no test. I would not call cancellation verified.

**Verify.** Someone else could repeat your claim from the commands listed. Each claim points to a run made after the last edit, not before it.
