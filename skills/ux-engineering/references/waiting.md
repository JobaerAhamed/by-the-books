# An action or screen takes noticeable time

**Choose feedback by measured duration, looking at the slow cases as well as the median.** A two-second median with a forty-second tail needs the long-wait design.

| Typical wait | Show |
| --- | --- |
| Under about 0.1 s | The result |
| Up to about 1 s | A pressed or busy state on the control itself |
| About 1 to 10 s | A placeholder for loading content, or a busy indicator with what is happening |
| Longer | The current step, real progress if it exists, and freedom to leave |

These bounds are heuristics about attention, not promises. Keeping routine responses under about 400 ms (the Doherty threshold) is a common target for work people repeat. Making the work faster beats decorating the wait, so ask first whether part of the result can appear earlier.

**Avoid flashes.** An indicator that appears for 80 ms reads as a glitch. Delay it briefly, with 200 to 400 ms a common starting point, and once shown keep it for a similar minimum. Acknowledge the press itself at once.

**Placeholders.** A skeleton helps when the layout to come is known and the content really is on its way. If its shape differs from the result, the page jumps and people click the wrong thing. On refresh, keep the old content visible and mark it as updating. Do not replace usable data with grey boxes.

**Progress has to come from the work.**

- A bar driven by a timer lies in both directions. It stalls at 99% on slow runs and trains people to distrust it. If the system reports only the finish, say what is running and, if you have measurements, the usual range: "Usually 10 to 30 seconds".
- Real counts are the most honest: "214 of 1,000 rows".
- If phases differ in length, name the phase rather than letting one percentage crawl and jump.
- Say when it is taking longer than usual, and what the person can do.

**Leaving.** If the work continues on a server, let people go, put the result where they will look for it, and notify them in proportion. If leaving would stop it, say so before they leave. Offer cancel when stopping midway is safe, and state what remains done.

**What to block.** Block the control that started the work and anything that would conflict with it. A full-page overlay is right when any other action would corrupt the operation, for example during a restore. Otherwise it stops people for no benefit. Keep the blocked label readable: "Exporting" rather than a bare spinner.

**When slow is acceptable.** For consequential results, a visible check such as "Comparing 12 insurers" can help people trust the answer, if it describes real work. Do not add delay to imitate effort.

**When it fails or never answers.**

- Every wait needs an end. Without a time limit, a lost response becomes a permanent spinner.
- Distinguish "it failed", "we lost contact and do not know", and "you are offline". For reads all three can offer a retry.
- For payments, sends and bookings a timeout means unknown. "Payment failed. Try again" can cause a second charge. Show the state as pending, say it is being checked, ask them not to repeat it yet, and resolve it from the system of record. Finding no record is not proof, because the first attempt may still land. Offer another attempt only when the system can recognise the repeat, or once it reports a definite failure.
- Say whether the person's input is safe.

**Repeated waits.** If someone does this forty times a day, a pleasant wait is still forty waits. Let them queue several or carry on with the next item.

Verify at a slowed connection, with a response that never arrives, and with one that arrives after the person has left. Something responds at once, long work explains itself, no wait is endless, and nothing says "failed" when the outcome is unknown. From code alone, trace each request to its pending, success, failure and timeout presentation and report the gaps.
