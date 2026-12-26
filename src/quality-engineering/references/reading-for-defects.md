# Checking code by reading it, or writing a review checklist

Reading finds some defects that tests seldom reach, such as the branch nobody can trigger on demand or the requirement that was never coded. Use it alongside tests, and say which lines were read when reporting.

**Reviews and tests find different defects.** A reviewer can see a missing requirement, a wrong assumption, a risky design or an unreadable line, none of which a passing test reports. A test catches what a reader's eye slides over after the third screen. Authors are poor at finding their own mistakes, so risky work needs a second reader.

**First settle what the change should do.** Read the requirement, then the diff, then the callers. Reading without an expectation checks only that the code is plausible.

**Pass over it for one family at a time.**

| Look at | Ask |
| --- | --- |
| What is absent | The requirement with no code, the error nobody handles, the caller not updated |
| Calls | Arguments of the same type swapped, ignored return values or errors |
| Shared state | Check then act, a lock released early or taken in two orders |
| Input and output | Files and connections closed on the failure path, partial reads and writes, what a retry repeats |
| Data | Is anything read before it is set, or null or empty where the code assumes a value? |
| Comparisons and branches | Inclusive against exclusive, negations, operator precedence, the case with no else |
| Indexes and loops | Off by one, zero iterations, a loop whose exit can never occur. Walk the first, last and empty case by hand to choose between `<` and `<=`, instead of flipping it until the tests pass |
| Arithmetic | Division by zero, overflow, truncation, mixed units, floats compared for equality |

Let tools take what they can decide, such as unused variables, formatting and many type errors, and spend reading on intent.

**A team checklist** stays short. Each item is concrete enough to answer yes or no, and ideally traces to a defect that escaped. Remove items that never find anything or that a tool now enforces, because a long list is skimmed.

**How much rigor.** A pair or a short walkthrough suits everyday changes. A formal inspection finds more and costs more; keep it for code where an escape is expensive. It needs:

- reviewers who prepare alone first, since much of the finding happens there
- a checklist and clear roles, ideally with someone other than the author leading the group through the material
- a small portion: a couple of hours at most, at a pace of a couple of hundred lines an hour, not thousands
- finding only, with fixes done afterwards
- comments about the work, never the person, and no use of the results to appraise anyone
- a written list of findings that someone follows to a decision

A change too large to read at that pace should be split, or the report should say which parts were only skimmed. Design choices are cheapest to challenge before the code exists.

**Report** each finding with the input or state that triggers it. Where a finding can be reproduced cheaply, turn it into a failing test. Say that reading found nothing, not that the code is correct.

**Verify.** For one finding, or one suspicious line, show the concrete input and the wrong result, or withdraw it.
