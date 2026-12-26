# The code to change has no tests: record what it does today

Before editing code that no test covers, capture what it does today in tests placed at the narrowest point where the planned change will show, covering only the area you touch. Confirm they pass on the unmodified code and fail when you break it on purpose. Report odd behavior you find there instead of fixing it in passing. An existing higher-level check that exposes the whole change can serve as the pin.

**1. Choose where to watch.** Start at the lines you will edit and follow the effects outward: return values, arguments mutated in place, shared state, files, messages and database rows, plus overriding methods. Look for a narrow point that all of them pass through. A pin at the invoice total covers six private helpers and survives moving them around, while a pin on each helper breaks as soon as you restructure. If nothing narrow exists, take two or three points near the edit rather than the whole program.

**2. Choose inputs that can tell the difference.** One typical case rarely does. For a change to tax rounding, take three lines whose tax is 0.125 each. Rounded half up per line, the total is 0.39. Rounded once at the end, it is 0.38. A one-line invoice gives 0.13 either way and would pass both versions. Pick inputs that reach each branch near the edit, sit on both sides of each threshold, and combine the features that interact. Recorded real inputs find cases nobody would invent; get permission to use them and remove personal data and secrets before storing them.

**3. Take the expected value from the run** (a characterization test). Assert something deliberately wrong, read the real output and paste it in, masking any secret or personal data before it is stored. Keep results that look like bugs, because a caller may have adapted. Name such tests as current behavior so nobody later reads them as a requirement.

**4. Remove noise, keep signal.** Fix the clock, seed and generated ids at their source where you can. Otherwise mask those fields alone. Sorting an unordered list is right when order is truly unspecified, and hides a regression when a consumer relies on it. For floating-point results use a tolerance derived from what consumers can notice.

**5. Prove it can fail.** Where you may edit, break the code in the spot you intend to change, in a way with no outward effect, watch the pin go red, then undo exactly that break. Coverage helps in one direction: a line shown as not executed is certainly unpinned, while an executed line may still have no assertion that sees it.

**6. State the expected changes in advance.** List which pinned results the change should alter and to what. Afterwards update those alone. Regenerating every expected file in one go turns each regression into the new expectation, so read snapshot differences line by line.

**When another source disagrees.** If a trusted reference, such as an engineer's worked example, differs from today's output, do not quietly choose. First confirm you are running the same version, options and precision. Then report the difference, since either the build drifted or the reference is stale, and pin against today's output until the owner decides.

**When to skip or shrink this.** An existing end-to-end check that shows the effect is already the pin; run it and confirm it reacts. A disposable script, or a change whose whole effect you can inspect in one run, does not repay a new suite. In a live emergency one failing-then-passing example may be all there is time for, with the rest recorded as owed. Avoid running code with unknown effects against production to learn what it does. Use a copy, or stub the outward calls.

**In an unfamiliar stack** no test framework is needed. A script that feeds input files and compares output files works for any program that runs.

Verify that the pin passes on untouched code, failed under your deliberate break, and after the change differs only where your list said it would.
