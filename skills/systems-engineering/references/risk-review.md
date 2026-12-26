# Where is this design most likely to fail, and how sure are we?

Use this before committing to a structure, and again when load, teams or dependencies change. One author tends to miss the risks in areas they do not work in, so collect views from people who build and run different parts.

## Collect failures before judging them

Ask each person, in writing and before any discussion, for the failures they would bet on: what breaks, what sets it off and who notices. Writing first keeps the first confident voice from setting the list. Then look for gaps, meaning a part or a concern that matters here and that nobody named. Keep a failure only one person raised, since they may be the only one who has watched it happen.

## Sort by what is known

| What you know | Then |
| --- | --- |
| It has happened, or a trial reproduced it, and the cause is still there | Fix it, or have a named person accept it |
| Nobody has tried or measured it | Treat it as likely, and run the cheapest trial before committing |
| A test or measurement shows it is handled | Record the evidence and what would make it out of date |

Harm and likelihood can override the table. A severe failure needs a fix or a named acceptance however unlikely, and so does a likely one of moderate harm. One that is both minor and unlikely only needs noting. Watch whatever is left.

A risk that needs action gets a fix, its cost, an owner and a date, or the name of who accepts it and why. Ask whoever pays whether the fix is worth its price. A cheaper partial one is often acceptable.

## Keep real and remembered risk apart

A past outage leaves a strong impression that can outlast its cause. For each feared failure, ask what would have to be true today for it to happen again, and check that. Keep it at full weight if the condition still holds; lower it if the condition is gone.

Track whether each risk is growing or shrinking since the last review. A check in the build or a scheduled measurement can watch some risks continuously.

Verify by taking the three risks that would do most harm and naming the signal that would show each one happening. A risk with no signal needs one before it can be called mitigated.
