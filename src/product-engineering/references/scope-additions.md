# Someone wants to add one more thing

**Ask what outcome it moves, for the group being served first.** The usual arguments are about something else:

| Argument | What to check |
| --- | --- |
| "While we are in there anyway" | The code may be open, but design, testing, documentation and support are not free. What is the saving, really? |
| "A competitor has it" | Did anyone choose them for it? |
| "We will need it later" | Will it be harder to add later than now? If not, later is cheaper, because more will be known. |
| "It is only a small option" | Each option multiplies the combinations to test and explain: five independent on-off switches make 32 combinations. |
| "One big customer needs it" | A fair business reason. Then price its upkeep and ask who else gets it. |
| "It completes the set" | Symmetry matters to the builders. Who is stuck without it? |

**Answer with one of four**: in, with what it displaces; instead of something named; later, with the evidence that would trigger it; or a non-goal, with the reason. "We will see" leaves the requester believing they were told yes.

**A non-goals list does its job when it disappoints someone.** "We will not build a rocket" excludes nothing. "No multi-currency in this release; customers invoicing abroad keep using their current tool" tells sales what not to promise and tells the team which case to handle with a clear message. Include the items people asked for by name and the use cases deliberately left out. Revisit when the outcome or the evidence changes, not each time someone asks again.

**Why the total goes wrong though each step was sensible** (a checkout gains a coupon box, then a gift note, then a newsletter tick, and a year later is slow to get through). The benefit of an addition is concentrated in the person asking and visible at once. Its cost is spread over everyone who must now read past it, and over every later change. Nobody sees the sum. So look at the whole now and then: what would we remove to make room for this? If the answer is nothing, that itself is information.

**When adding early is right.** The default is to defer imagined needs (YAGNI, you aren't gonna need it). It reverses when the addition is small now and a break later, because others will have stored or depended on the shape:

- An amount in a public format without its currency. Adding the field now costs a line; adding it once a hundred integrations assume one currency is a migration.
- A record of when and by whom, which cannot be reconstructed afterwards.
- A single recipient where the domain plainly has several.
- An identifier exposed to others that would later have to change.

Reserve the space and stop there. Storing a currency code is not building conversion, rates or a currency picker. The test is whether waiting destroys information or breaks someone else's work; "might be useful" does not pass.

**When an addition reveals a mistake.** If several people independently ask for the same missing thing, the outcome or the group may be wrong. Three requests that resemble each other deserve a look at the brief, not three refusals.

**If you do not own the outcome**, do not reject on the owner's behalf. Set out the effect and ask. If they accept the addition, record it and build it properly.

**Verify.** For everything in scope, point to the outcome it moves. For everything asked for and absent, point to its line in the non-goals or its trigger. An item with neither is where the disagreement will surface.
