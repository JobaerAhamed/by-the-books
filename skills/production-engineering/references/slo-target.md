# How reliable should this be, and what follows from the number?

A target is useful when it settles arguments: whether to ship a risky change, whether to page, whether to fund redundancy. If no decision will depend on it, write one plain expectation and stop.

## Define what counts

Choose one to three indicators that each say a user got what they came for. State each as good events divided by valid events over a window. For example: "checkout submissions answered correctly within 2 seconds, as a share of valid submissions, over a rolling 30 days."

- **Good** includes correct and timely. A service returning errors in 5 ms has excellent latency and is down. A latency percentile alone cannot reveal that, and yields no budget.
- **Valid** needs a written rule. Excluding all client errors hides a broken login. Including them lets one bad client spend your budget. A usual rule counts rejections your own change could have caused.
- **Where measured** decides what it can see. Server counts miss requests that never arrived. Prefer the edge or client, or add a probe, and state the blind spot.
- For pipelines use freshness and correctness: the share of time the newest output is less than an hour old.
- For stored data use the share that is readable and intact. Keep this integrity promise apart from timeliness and uptime: data that is only late catches up by itself, while corrupt, lost or contradictory data, and a copy that missed its update, stay wrong until someone repairs them, so it gets the stricter target.

## Choose the number

These figures apply to time-based availability over the stated window. For an event-based indicator, multiply the allowed failure fraction by the number of valid events. A time equivalent assumes a traffic distribution and can conceal harm at peak: one failed minute during a sale can spend more than a month's request budget.

| Target | Allowed failure, 30 days | Per year |
| --- | --- | --- |
| 99% | 7.2 hours | 3.7 days |
| 99.9% | 43 minutes | 8.8 hours |
| 99.99% | 4.3 minutes | 53 minutes |
| 99.999% | 26 seconds | 5.3 minutes |

Then test it against facts:

1. **History.** What did the last quarters deliver? A target far above needs a funded change, not a document.
2. **Dependencies.** Five that must all be up, each at 99.9% and failing independently, allow at most about 99.5%. To do better, remove a dependency from the critical path or make it optional.
3. **People.** Below about five minutes a month no human response fits a total outage, so detection and recovery from one must be automatic.
4. **Releases.** A weekly release with two minutes of disruption spends over an hour and a half a year.
5. **Users.** If they cannot tell 99.99% from their own network trouble, the last digit buys nothing for them.
6. **Volume.** With 1,000 valid events a month, 99.9% allows one failure. Use a longer window or a lower target.

Offer the asker the price of each level. If a contract or regulator fixes the figure, keep it and design to it. Set the internal target stricter than any contractual one, so that there is warning before a penalty.

## Agree what the budget does

Decide before it is spent, with whoever will have to live with it:

- **Healthy**: ship normally and take worthwhile risks.
- **Burning fast**: page, then look at recent changes.
- **Spent**: pause risky releases and put effort into the largest causes. Security fixes, legal obligations and reliability repairs continue.
- **Never touched**: the target may be too loose, or caution may be costing too much. Users also come to rely on what they actually get, so expect complaints before the budget runs out. Deliberate outages to correct that need explicit owner approval and are rarely appropriate.

If the main cause is a dependency's outage, still count it, because users felt it. The response is then redundancy or degradation, not a freeze on unrelated work.

Keep separate targets where users' needs differ. One number for checkout and the monthly export will be wrong for one of them.

**Verify.** Replay the last full window of real data. The known bad days spend visible budget, a normal day spends little, and a burst of fast errors added to the recorded data counts as bad. Someone outside the team can say what happens on the day the budget reaches zero.
