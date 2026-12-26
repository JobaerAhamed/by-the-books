# Which step should go first?

Put first the step whose bad outcome would change the most of the remaining plan, provided you do not already have evidence that it will work here.

**Rank with two questions per step.** If this goes badly, which later steps change? What do we actually know? Grade the knowledge: it runs in this system, it ran somewhere similar, the documentation says so, someone assumes so. Large consequence with documentation or assumption behind it goes to the front. Pay attention to the items described as easy that nobody has run, since a step everyone worries about has often been checked already.

**Drop before you test.** A step that is doubtful and of little value is a candidate to cut, not to investigate. A step that is well understood and valuable can simply be built.

A typical failure: a team builds the settings screen, the storage and the role mapping, then connects the identity provider in week three and learns it does not send group membership in the token. Role mapping has to be redesigned around a separate lookup, and two weeks of finished work encodes the wrong assumption. A half-day login against a test tenant would have shown it.

**When several unknowns could each end the plan, weigh the cost of learning as well.** If all must hold, run first the one with the highest chance of failure per day spent finding out. Unknown A has a 40% chance of failing and takes five days to test. Unknown B has a 20% chance and takes half a day. Testing B first costs 0.5 + 0.8 × 5 = 4.5 days on average before you know. Testing A first costs 5 + 0.6 × 0.5 = 5.3. The probabilities are guesses, so use this only to notice a cheap disqualifier hiding behind an expensive worry.

**Reduce the risky step before scheduling it.** The question may be answerable without building the step: a request made by hand, a query against a copy of real data, one sample part, a call to someone who has done it.

**Prefer a route with fewer outside gates** when two would answer the need, such as a platform where sign-in and access already work.

**Deal with what stands in front of it.** If the risky step depends on something well understood, stub that dependency or build the minimum of it. A stub written from imagination returns what you hoped for, so record a real response where one can be had, with secrets and personal data removed before it is saved, and mark the stub's assumptions as unproven.

The default reverses in these cases:

- **All steps are routine.** The team has done this shape of change many times. Use dependency order and skip the ranking.
- **A slow outside step exists.** Trigger the wait first, then do the risky step while waiting, unless the request commits money or publicity, is likely to be resubmitted or would expire too soon, or a cheap test could end the plan.
- **The risky step needs a safety net.** If trying it could damage live data or edits untested code, the net comes first.
- **The date is an event.** If something must be shown on Thursday, keep the visible work and run a short probe beside it. State what the demo fakes.
- **The largest doubt is whether anyone wants it.** Then the first step is a test of demand, and that decision belongs to whoever owns the product.

**Decide what each answer does before starting.** Write "if yes, continue with step 2; if no, fall back to polling, which adds roughly a week". Without that line, a bad result tends to be explained away because work has already been scheduled behind it.

**Verify** that the first one or two steps each name the assumption they test and the later steps that would change. If a failure in step one would leave the rest of the plan untouched, ask why it is first.
