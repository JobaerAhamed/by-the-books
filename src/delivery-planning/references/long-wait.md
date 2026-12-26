# One step is slow or in someone else's hands

A plan finishes no sooner than its longest chain of dependent steps (the critical path). Find the step that dominates that chain, such as an approval, a data backfill, a hardware delivery, a maintenance window or a review by one scarce person, and start whatever unblocks it as early as it is safe to.

**Work an example with elapsed time, not effort.** A partner approval takes 15 working days and needs a one-day application. The build takes 8 days, final integration 2. Building first gives 8 + 1 + 15 + 2 = 26 days. Applying on day one and building during the wait gives 1 + 15 + 2 = 18. No one worked faster.

1. Write each step's effort and its waiting time separately. Waiting is invisible in a task list that records effort only.
2. Find the longest chain from now to done.
3. List what the slow step needs in order to start. It is often a small artifact, such as a form, a draft design, a sample file or a test account, and not the finished build.
4. Move that artifact to the front. Schedule other work to overlap with the wait.
5. Recompute after any change in scope or capacity. Once another chain becomes the longest, further effort on the approval buys nothing.

**Compute machine waits.** A backfill of 200 million rows at a throttled 500 rows a second takes about 4.6 days. At 5,000 a second it takes about 11 hours. That number decides whether the step is an evening or a week, and it comes from a small batch on a realistic copy under comparable load. Plan for the run to be stopped and resumed.

**For a scarce person,** send a rough draft while changing it is still cheap, batch questions, and book their time when the plan is made. A review requested on the day it is needed inherits their whole queue.

**For fixed windows,** a missed window costs a full interval. If changes are possible on Sunday nights only, put a go or no-go check a few days ahead, rehearse offline, and list what will be prepared so that the window holds nothing but the work that needs it. Leave time inside the window to restore the old state.

Starting early is wrong or needs care when:

- **The request commits you.** It spends money, announces something publicly or signs a contract. Treat it as a step without an undo.
- **What you submit is likely to change.** A resubmission may rejoin the queue. Settle the part that is reviewed, then submit, and keep parallel work from altering it.
- **The result expires.** Quotes, certificates and test environments can lapse before you need them. Work backward from the expiry.
- **The project hinges on a cheap unknown.** Half a day proving the idea can work may come before fifteen days of someone else's effort.

Keep spare time in one place, just ahead of the fixed date, instead of hiding a little in every step. Hidden padding is used up silently. A visible reserve shows when it is being spent.

If all steps are short and under your own control, skip this and use dependency order.

**Verify** by naming the longest chain and its length. Then check that the first action on it starts on the first day, or that the plan says why not.
