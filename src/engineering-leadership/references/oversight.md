# How closely should this work be checked, and when?

Two facts set the depth: what this delegate has already done on this kind of task in this setting, and what a wrong result would cost.

| Record on this kind of task | Mistake is cheap to undo | Mistake is costly or permanent |
| --- | --- | --- |
| None, or unknown | Give goal and method. Look at the first finished unit. | Approve a plan before anything changes, then the first unit, then hold the irreversible step for a person. |
| Done it well here before | Agree the goal. Check the result. | Agree the goal and plan, leave the method alone, and still hold the irreversible step. |

What counts is experience with this particular task, not seniority or experience in general. Judge each task separately, and each part of it. A controls engineer with fifteen years on one vendor's hardware brings sound judgement about interlocks and little about how this vendor's controller scans and faults. Check the second closely and ask advice on the first. For an agent, the record belongs to the combination of model, tools, permissions, codebase and task type, so a changed component makes part of it unknown again.

If you do not know the record, ask what the closest thing they have done was and what went wrong. Until then treat it as none and start with a slice small enough to throw away.

## Choose the moment

Put the first check on the cheapest artifact that would reveal a wrong direction: an outline, an interface, a list of what will be touched, one item of many. A misread instruction found after one package of forty costs one redo. Found at the end, it costs forty and the review time already spent on them.

Set later checks by work at risk rather than by the calendar: look again when about as much has been produced as you would accept discarding. A daily check-in is too rare for an agent that can change four hundred files in ten minutes and too frequent for someone spending a week reading.

For many similar units, inspect the first few, then sample. Raise the rate after a defect and lower it after clean runs. Sampling suits independent, recoverable units. It misses rare faults, so anything where one failure is unacceptable is checked each time.

## Check without taking over

Ask for the reasoning and the evidence, and point at the gap. Rewriting the work teaches the delegate to send you everything. Tell people why the depth is what it is ("payments, so I want the plan first") and what would loosen it, or close checking of a strong hire reads as distrust. A regular one-to-one is for support and is no substitute for looking at the work.

## When checking is not enough

Ask whether you can state a test now that the result must pass, one that the easiest way of satisfying your words would fail.

- **Yes:** state it, such as an export in which every ledger entry for the period appears exactly once with the same amount, and keep the other checks to what the cost of a mistake calls for.
- **No:** you are relying on their judgement and on a shared aim, and more wording will not supply either. Give the context and stay close. If you do not yet know how they judge or what they want from it, hand over a small slice first and decide on what it shows.

## When this does not hold

- Two-person approval, separation of duties, and safety sign-off apply whatever the record.
- A cheap, reversible task behind a check the delegate cannot change needs no intermediate look.
- If you cannot judge the work yourself, more of your attention adds nothing. Find a qualified checker, or agree acceptance results you can observe.
- Exploratory work has no early right answer. Check whether the question is still worth the time box, not whether the solution is correct.

**Verify.** Write one line: first checkpoint, artifact seen there, and what finding would stop the work. Then name the most expensive plausible mistake. If it could happen before that checkpoint, move the checkpoint.
