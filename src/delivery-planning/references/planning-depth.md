# How much should be planned now, and when should the plan change?

Detail a step when its inputs exist. Describe the rest by the outcome it must reach and the point at which it will be detailed.

**Match the plan to the job.**

| Situation | Enough |
| --- | --- |
| One concern, one caller, a fast check | The edit and the check, in a sentence |
| A shape the team has done many times | A short ordered list following the last example |
| Several unknowns or several consumers | Detailed steps to the first checkpoint, outcomes after it |
| A cutover, a fixed window, an unattended run | A full script with timings, stop conditions and a way back |

**Start light and add method as size and risk grow.** A process copied from a larger project costs time and protects nothing. Past a few steps, or when a colleague or an automated worker will carry them out, write the goal, the constraints and the steps where that executor will read them.

**Why early detail does harm.** Step six says "verify the callback signature header". Step two discovers the vendor has no callbacks and must be polled. Whoever reaches step six, a colleague or an automated worker, finds a precise instruction and follows it or improvises around it. A sentence such as "vendor updates reach the order within five minutes, detailed after step two" survives the discovery.

**Keep the assumptions visible.** Beside the plan, list the few beliefs it rests on. For each, note the steps that depend on it and how it will be tested. This list tells you when the plan is wrong. The steps alone do not.

**Ask how long the result has to live.** A script for this week needs to work once. A system expected to run for years will meet platform changes and security fixes, so its plan owes things the script does not: a way to upgrade, checks somebody else can run and a record of why. When nobody knows the lifespan, say which one the plan assumes.

**For large or costly-to-reverse work, have the design read before building.** A page that states the goal, the approach, the alternatives rejected and what each gives up is cheaper to argue with than finished code. Skip it where the project does not work this way and the change is small or easy to undo.

**Long horizons lock in early guesses.** A plan that fixes a tool, a vendor or a structure for years makes that choice at the moment of least knowledge. Name the date or evidence at which each such choice is looked at again.

**Run discovery alongside delivery.** Where what to build is still uncertain, give learning its own visible capacity: a small track that tries the next ideas with users while the current ones are built, and feeds what it learns into the next stretch. Get design, engineering and whoever owns the outcome into the requirements together and iterate on something clickable or running before costly building, instead of passing documents along. Count an answered question as progress, or learning will be squeezed out by whatever ships.

**Build a little, then look.** Specify the next small piece, construct it, then adjust it against the working product.

**Close the gap early.** Compare where the work must be at the next fixed date with where it will be if nothing changes, counting projects that will end.

**Where the work cannot be foreseen, plan capacity instead of tasks.** Support, incidents and early operation of something new arrive unannounced. Reserve a share of the time based on recent weeks, keep the planned list short enough to fit the rest, and make sure more than one person can respond.

**Set checkpoints where knowledge changes:** after a spike, after the first end-to-end path, after the first migrated batch, before an irreversible step. At each, detail the next stretch, refresh the estimate and ask whether the remaining work is still worth doing.

**Replan between checkpoints** when:

- an assumption on the list turns out false;
- a different step has become the slowest chain;
- scope, date or people changed;
- the same surprise appears a second time, which suggests a pattern.

A weaker signal deserves a look as well: reluctance to write the next step, or steps that each have to fight the existing code. Say aloud to someone what the step is meant to achieve. If that is hard to do, either the problem being solved or the design under it may be wrong, and a short experiment will tell you more than further detail.

Ordinary variance is not a trigger. A step that took three days instead of two needs a note. Replanning after every result costs time and hides the trend, because no plan lasts long enough to be compared with what happened.

**Write a stop condition for uncertain work.** "If matching stays under 95% after the second attempt, we keep the manual step and close this." Decided beforehand it is a rule. Decided afterwards it competes with the effort already spent.

Detail distant steps early when:

- they have long lead times or a fixed outside date;
- another team builds against them, in which case detail the shared interface and leave the internals;
- an approval is granted for a specific plan, as in regulated or safety-related work;
- the executor will have no chance to ask. Then the plan also needs the conditions under which to stop and report.

If the project has its own plan format or task tracker, use it. When a plan changes, edit or strike the superseded steps. A corrected note below an obsolete list leaves two plans, and somebody will follow the first.

**Verify** by checking each detailed step for a result that does not exist yet, such as a measurement, a chosen library or an answer from another team. If you find one, either move the detail behind the checkpoint that produces it, or give both branches.
