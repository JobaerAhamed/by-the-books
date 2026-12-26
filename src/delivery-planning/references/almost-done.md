# The draft works, so how much is left?

A demonstration shows one path with friendly input. What it leaves out is unknown until it is listed, so replace "nearly done" with the list.

**An example of what hides.** An importer handles the sample file in an afternoon. A customer uploads 10,000 billing rows and row 6,001 has a malformed date. The first 6,000 are already saved. The customer corrects the file and uploads it again, and 6,000 charges are duplicated. The missing work is a decision (all or nothing, or resume), a way to recognise a repeated row, and a message that names the bad line. None of it is polish.

**Find the remaining work with questions, not from a generic checklist.** Keep the ones that apply:

| Area | Question that exposes work |
| --- | --- |
| Input | What does the worst real file, name or request look like? Has it been tried? |
| Partial failure | What state remains if it stops halfway, and what happens on a second attempt? |
| Concurrency | What if two people do this at once? |
| Scale | How does it behave at the largest size a customer has today? |
| Access | Who must not be able to do or see this? Has that been attempted? |
| Real systems | Which parts are still faked, stubbed or running on test credentials? |
| Existing data | Does old data satisfy the new assumptions? |
| Operation | How will someone notice it is failing, and what will they do? |
| Undo | How is it switched off, and what stays behind? |
| Understanding | Can someone who has read all of it explain and change it, generated parts included, or is part of it one tangle nobody can follow? |
| Use | Are error messages, empty states and slow moments understandable, and does it work by keyboard and screen reader where people see it? |
| Help | What will users ask in the first week? |

Turn each open answer into a step with a check and an estimate. Keep separate lines. One line called hardening cannot be estimated or cut sensibly.

**Expect the remainder to be of a different kind.** The draft went fast because the common case is well trodden. The remaining items need decisions, access to real systems and other people's time, so the pace of the first afternoon does not carry over. Avoid quoting a percentage. Say how many of the listed questions are answered.

**Weigh who has understood the draft.** Generated or copied code can look complete to somebody who has not worked in that area, because nothing on the screen shows the case that was never considered. An author who knows the domain usually reshapes such a draft as they read it. If nobody on the team can say how it fails, add review by someone who can, and estimate it.

**If the date is close, narrow what is released,** not how well it is finished: one trusted customer, files under a size limit, a preview without saving, or an operator who runs it on request. Keep whatever protects money, private data or stored records. If the narrow version still needs unfinished items from that group, it is not ready, and the honest message is a new date with the list attached.

**If progress was already reported as done,** correct it now. Say what works, what has not been tried and when the next number comes. The correction gets more expensive as others plan around it.

The remainder really is small when:

- the thing is disposable or personal: check the output, keep the original input and stop;
- the first version was built as a narrow production path, with tests, real integrations and error handling already in it. Then it is an ordinary list of additions;
- its only users sit beside the author and a failure costs a rerun. Skip most of the table and say what was skipped.

**Verify** in an isolated copy or test environment, with no live payments, messages or customer records reachable, by running the draft on one realistic, unpleasant input with personal data removed and once with a forced failure halfway. What happens gives a better picture of the distance left than an opinion does.
