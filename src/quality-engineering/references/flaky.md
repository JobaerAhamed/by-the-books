# A test fails only sometimes

Classify before changing anything. A retry, a longer sleep or a skip destroys the evidence and leaves the cause.

| Pattern | Likely cause | Experiment |
| --- | --- | --- |
| Passes alone, fails in the full or shuffled run | State shared between tests: a static, a singleton, rows, environment variables | Halve the tests that run before it until one culprit remains |
| Fails alone, passes in the suite | Needs something an earlier test left behind | Run it alone from a clean start |
| Fails on the second run on one machine | Leftover files or data | Run twice, look for what remains |
| Fails only in parallel | A fixed port, path, account or key used twice | Run with one worker, then two |
| Fails on one machine or only in the pipeline | An assumed resource, locale, time zone, file order or core count | Run with that setting changed locally |
| Fails more when busy | A fixed delay, or a race with a wider window | Add load or limit the processor |
| Fails at certain hours or dates | A clock read: midnight, month end, daylight-saving change | Set the test's clock, or an isolated environment's, to the failing time |
| No pattern, even alone | Unseeded randomness, unordered iteration, a race in product code, an outside service | Repeat many times, capture seed and order |

**Suspect the product too.** The last three rows can be real defects that users meet. If the test waits for the documented condition and still sees a wrong answer, treat it as a product race until shown otherwise.

**Capture before you repeat.** Before repeating a test that writes to a store or sends anything, confirm that the target is disposable. Save the failing run's log, order, seed, worker count and time. If failures are rare, add that recording to the test and wait for the next one instead of guessing. The error itself separates causes: a timeout, a wrong value and "already exists" lead to different rows.

**Reproduce, then fix the cause.** Give each test its own data. Release what it opens. Replace fixed delays with a wait on a condition. Supply time and randomness. Change one thing at a time, since two simultaneous fixes leave you unable to say which mattered.

**How many clean runs mean anything.** With independent, representative runs and a fixed failure probability p, `P(no failures in n runs) = (1 - p)^n`. About 3/p runs brings that to roughly 5 percent: for p = 0.05 and 60 runs it is about 4.6 percent. That is how often the old test would pass the whole streak, not the chance that it is still broken. Correlated runs, such as ones sharing leftover state or one warm machine, or changed conditions weaken the inference.

| Old rate | Clean runs |
| --- | --- |
| 1 in 20 | 60 |
| 1 in 50 | 150 |
| 1 in 200 | 600 |

These numbers assume the runs happen under the conditions that produced the failure. Six hundred runs on an idle laptop say little about a busy pipeline machine. If you never reproduced it, report "not seen in N runs under these conditions" and never "fixed".

**It cannot be fixed today.** Move it out of the blocking suite, still running and reported, with an owner, a tracking item and a date. State what is unguarded meanwhile. If it guards money, access or data loss, add a narrower deterministic check before moving it. Do not delete it: it may be the only check on that behavior.

**When a retry is right.** The test exists to exercise a system outside your control, the failure is recognizable as that system being unavailable, and the behavior under test is not reliability itself. Then retry a bounded number of times, only on that error, and report how often it was needed. A blanket retry hides product defects: one that fails 1 run in 20, tried up to three times, shows up about once in 8,000 if the attempts are independent.

**Scale matters.** A thousand independent tests that each fail 1 time in 1,000 leave about 63 percent of full runs red. A small rate per test can still make the suite worthless, so report rates for the whole suite.

**Verify.** Trigger the failure on demand before the fix. After it, run the test alone, in the full suite, and shuffled or in parallel if the project's runner supports that. If it does not, pair suspects by hand instead of adding a tool. Then put the cause back once and see the failure return.
