# The work is behind, or the request grew along the way

**Measure with finished steps.** Count steps whose checks have passed, not effort spent or work that is "nearly there". Ten similar steps were planned at one a day. After eight days, five are finished. The pace is about 0.6 a day, so the remaining five need about eight more days, not five. A plan that assumes the original pace will return has to say what will be different.

**Keep the earlier forecasts** beside the new one. A finish date that moves a little each time is visible only in the series.

**Protect what comes last.** Tie downstream work such as testing to an entry condition and a duration ("two weeks from a build that passes these checks"), not to a calendar date, or each late delivery silently eats it.

**Find out which kind of lateness it is.**

| Pattern | Meaning | Projection |
| --- | --- | --- |
| Most steps run over by a similar factor | The estimates were low or time is being taken elsewhere | Apply the factor to what remains |
| One step ran far over, the others on time | A particular surprise | Add it once, then look for steps with the same cause |
| Steps are "done" and keep reopening | Checks are too weak | The finished count is wrong. Repair the checks first |
| Waiting, not working | Something outside is the limit | More effort will not help. Work on the wait |
| Many small extras | Scope grew without a decision | List and price them |

**Report it when you see the trend,** with choices attached. "We are at 60% of the planned pace. On the present scope we finish around the 24th, not the 16th. Dropping the export gets us to the 18th." Early on, there are more things left to cut. In the last week only the unfinished pieces can go, and those may be the important ones.

**Recover in this order:**

1. Remove unstarted work of low value.
2. Move what blocks the longest chain, such as a review, a decision or an environment.
3. Take other duties away from people already on it.
4. Move the date.
5. Add people, only where the remaining work separates cleanly and they can become useful before it ends.

Keep the checks. Skipping them under pressure tends to produce the "keeps reopening" pattern. Keep finished work as well: rebuilding the plan around a new idea in the middle usually discards the only certain progress there is.

**When something is added or altered midway, price it before accepting.** Include the new work, the finished steps it reopens, the tests to repeat and the delay to whatever waits. Then offer the exchange: this in, that out, or the date moves by so much. Keep a running list, because eleven half-day additions are more than a week that nobody decided to spend.

Two kinds are different:

- **A correction.** The request reveals that a requirement was missed or misunderstood, for example a legal rule or a safety condition. It is not optional. Price it so the plan stays true, and do not make its acceptance depend on finding an exchange.
- **A trivial change** to something still open. Do it. A process that costs more than the change protects nobody.

**Ask whether to continue at all.** Set what is spent aside. Compare the remaining cost, as now understood, with the value still expected. If the answer would be "do not start", stopping or shipping what exists is a real option to put to the owner.

One slow day is not a trend. Two or three comparable steps, or one failed assumption that later steps rest on, are enough to re-forecast.

**Small slips pile up unnoticed,** so compare the forecast with the fixed date at a set rhythm, not only when something visibly breaks.

**Verify** that the new forecast uses the observed pace or names the change that will improve it, and that it is dated. At the next checkpoint compare it with what happened. A second miss in the same direction means the cause has not been found.
