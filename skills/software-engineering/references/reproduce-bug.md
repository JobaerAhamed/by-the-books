# A bug whose cause is not known yet

Read the full message and trace first. If they show why the bad value arose, not merely where it surfaced, skip this procedure: fix it, prove it, move on. A null dereference right after a commit that made the field optional needs no bisecting.

Otherwise hold off editing the suspect. An edit that makes the symptom move destroys evidence and teaches nothing.

**1. Get a failure on demand.** One command, with inputs, configuration and versions captured. Start from a scrubbed copy of the reporter's data and a disposable setup that matches their environment before inventing your own. Do not repeat a failure against live data or accounts if the run writes, sends or charges anything. If the reported case works for you, the difference between the two setups is the best clue available, so list it: data, locale, time zone, permissions, versions, concurrency, feature flags.

**2. Shrink it** until removing any remaining piece makes the failure disappear. What survives usually names the cause. Reset state between runs, or a leftover from the previous attempt becomes part of the bug.

**3. Narrow by halves.** Choose the dimension with the clearest good and bad ends.

| Known good and bad | Halve |
| --- | --- |
| An older version worked | Revisions. Script the check so each step is good, bad or cannot tell |
| Some inputs work | The input file or record set |
| Input right, output wrong | The path between. Inspect the value midway |
| Works in one environment | The configuration differences, half at a time |
| Worked until dependencies moved | Lock file and toolchain versions, with your code held still |

Bisect in a separate worktree or clone, since it checks out old revisions. It misleads when the check is flaky or when data and external services changed too. Skip revisions that will not build. Confirm the result by reverting the found change on the current version. The change it names may have exposed an older fault instead of introducing one.

**4. State a hypothesis that can lose.** "The cache returns a stale price after a currency switch, so disabling the cache gives the right price and logging the key shows no currency in it." Choose the check most likely to refute it. Account for awkward observations too: if two of five failures had no currency switch, the theory is incomplete. Change one thing per experiment and undo it afterwards, taking care to undo only that.

**5. Suspect in a sensible order.** Recent changes and your own code come before the compiler or a mature library, since that is where most faults are. It is an order, not a verdict. Before blaming a dependency, reproduce it in a few lines without your code and check its issue tracker for your exact version.

**When stuck,** list what you believe and have not observed: that this code is deployed, this branch runs, this config file is the one loaded, the clock is right. Test the cheapest first. A log line that never prints is often the whole answer. After about three dead hypotheses, stop generating more and gather a new kind of evidence.

**During a live outage,** diagnosis follows restoration. Capture what a restart would destroy, such as logs, memory state, the failing input and the deployed revision, provided that does not prolong serious harm. Dumps and inputs can hold secrets and personal data, so take only what your access allows and store it where it is restricted.

**Without a debugger or tests,** a script that runs the program on one input and checks one output line is enough for every step above.

Verify that the command fails every time before the fix, that your explanation covers all recorded observations, and that it predicts one result you had not yet looked at. Run that prediction before writing the fix.
