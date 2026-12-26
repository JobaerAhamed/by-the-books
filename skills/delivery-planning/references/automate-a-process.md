# Planning to automate or speed up a manual process

Automating a process as it stands preserves its waste and makes it harder to change. Plan the simplification before the script.

**Map what happens now.** Watch or walk through one real case and write every step: who does it, what goes in and out, how long the work takes, how long it waits and how often it goes back for rework. The written procedure and the real one tend to differ, and the difference holds the exceptions the automation will meet.

**Challenge each step.** What goes wrong if it is dropped? Who reads its output? Does it check something already checked, or copy data that could be read at the source? A first pass often finds steps that nobody needs. That is a reason to look, not a target to hit.

Some steps only look idle: an approval required by law or audit, a separation of duties, a pause that lets someone catch a wrong recipient. Confirm with the owner of the rule before removing one.

**Find the limiting step.** Speeding up a step that is not the slowest piles work in front of the one that is. If requests wait two days for one person's approval, a script that saves ten minutes of typing changes little.

**Then automate in pieces that are useful alone.**

1. Script the most frequent, well-understood stretch and leave exceptions to a person, with a clear handoff.
2. Run it beside the manual way as a dry run that prints what it would do, or against an isolated test copy, and compare the results. Only one of the two acts on a real case.
3. Make it safe to run twice and to resume after stopping halfway. Only then, and with the process owner's approval, let it act on real cases, ones the person no longer processes.
4. Give it an owner, a log that shows failures and a way to do the job by hand when it breaks.
5. Stop the routine manual run once the results have matched over a full cycle, including month end if the process has one. Keep the fallback from step 4.

**Count whether it pays.** Compare the time to build and maintain with frequency times time saved, plus the value of fewer mistakes. A task done twice a year for ten minutes may deserve a checklist and no code. A rare task where a slip is expensive, such as a release or a restore, can justify a script on error rate alone.

The default reverses when the process is about to be retired, or is still changing weekly: keep it manual and write down the steps.

**Verify** by comparing steps, elapsed time and error or rework count before and after on the same kind of case. If elapsed time did not move, the limit was elsewhere.
