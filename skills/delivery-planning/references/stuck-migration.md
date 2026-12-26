# The migration stalled halfway, or nobody dares remove the old version

Two forms are live, new code still picks the old one, and "80% done" has been true for months. First find out what the remaining share consists of.

**Stop the growth before moving anyone.** If new uses of the old form keep arriving, the count never reaches zero. Add a check that fails when the number of old uses rises, with the current ones listed as exceptions that may only be removed. Place it in the project's existing build or review checks. Documentation that says "deprecated" does not stop a copy and paste.

A structural rule can do this where the old form is a module or a layer and not a single name, for example "nothing outside the adapter imports the old package". Linters with import restrictions can express it, if the rule covers every way the codebase loads a module (some check only static imports), as can architecture test libraries such as ArchUnit in Java codebases, where the rule runs with the unit tests.

**List what is left by kind, not by count.** The first 180 of 200 call sites took three weeks because one script handled them. The last 20 each use an option the new form lacks, at around a day and a half apiece. That is 30 working days, not the two that the percentage suggests. Sort the remainder into:

- mechanical, still waiting for someone to run the script (a codemod);
- missing capability in the new form;
- no owner, or an owner with no reason to move;
- not known to be used at all.

Each group needs a different action, and the second may show that the new form is incomplete.

For callers in other teams, agree how changes are raised, who edits their code and how long the old form lives, and record which caller made each call. A count with no names gives nobody to talk to.

**Then choose openly.**

| Choice | When |
| --- | --- |
| Finish | The remaining cost is known and the old form costs more to keep, or it is a risk |
| Contain | A few users have a real need the new form will not meet. Keep the old form behind one narrow adapter, name an owner, close it to new users |
| Go back | The new form failed its purpose and few have moved |

Drifting on is the fourth option, and usually the most expensive. If finishing, name an owner and a date, and let the team that wants the change make the edits in the other teams' code where the project allows it. Those teams have no reason to hurry.

**Remove only on evidence of disuse, collected where the use happens.** Place a counter or log on the old path, or read access records. Then check that the evidence could have seen a user:

- Does the period exceed the longest cycle? A two-week watch misses the quarter-end job.
- Is the log sampled? One call a day disappears in a 1% sample.
- Are paths that run only during errors, recovery or year-end counted separately? Silence is their normal state.
- Are writers counted as well as readers?
- Can access bypass the instrumented path, for example by direct query?

An empty code search supports removal and does not establish it when users can live elsewhere. Switching the old path off, even briefly, is a deliberate outage for any user the evidence missed. It needs authorization from whoever answers for the affected users.

**Take it apart in reversible layers.** Stop new uses, disable the old path behind a switch that can be restored, wait, then delete the code. Delete the data last, and only with its owner's approval, because disuse does not show that it may be destroyed. Include the leftovers: flags, compatibility shims, double writes, the usage counter itself, documentation. A migration is finished when these are gone.

If the old form is private, a complete search is possible and no stored data, queued message or older running process uses it, skip the watching period. Search, delete, run the checks.

**Verify** that the removal step names the measurement, the period, the rarest known user and the date that user last ran. If that user has not run during the period, the evidence is not complete.
