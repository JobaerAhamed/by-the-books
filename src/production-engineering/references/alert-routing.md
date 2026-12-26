# Which signals should wake someone?

Send each signal to one destination: interrupt a person now, open a ticket for the coming days, or record it for diagnosis. A message to a channel in case someone reads it is a fourth destination that amounts to nowhere.

## The test for a page

Start from the four golden signals: latency, traffic, errors and saturation. The first three measured where users are make good pages; saturation mostly warns.

Page when users are being harmed or soon will be, action is needed before the next working day and the action takes judgment. Without harm or urgency, use another destination. If the response is the same every time, automate it and record how often it fires, and keep paging until the automation is shown to work and whenever it fails.

| Signal | Usual destination | When that changes |
| --- | --- | --- |
| Users' operations failing or too slow | Page | Low stakes, or office-hours service: ticket |
| High CPU, memory or load | Record | It predicts an imminent hard limit |
| One instance down | Record | It repeats, or the remaining headroom is gone: ticket or page |
| Queue depth | Record, and page on oldest-item age against its promise | Depth nears a hard storage cap |
| Storage filling, certificate expiring | Ticket with lead time | The time left is shorter than the time to fix: page |
| Redundancy lost, service still fine | Ticket, soon | The next single loss is an outage and repair is slow: page |
| Backup or freshness failure | Ticket | The allowed gap is about to be exceeded: page |

For filling resources, alert on predicted time to exhaustion. "The queue disk fills in 9 hours and growing it takes 2" tells the reader how long they have. "80% full" does not, since it may have sat there for a year.

## Page on how fast the budget burns

With a target, divide the current error share by the share it allows. That is the burn rate: at 1, the budget lasts exactly the target period. A 99.5% target allows 0.5%, so with 4% failing the rate is 8 and a 28-day budget is gone in three and a half days.

Set each threshold from the loss you are willing to discover late:

`rate = share of budget spent × target period / alert window`

This assumes even traffic. For a 28-day period (672 hours), one workable set is:

| Window | Budget spent | Rate (rounded) | Error share at 99.5% | Destination |
| --- | --- | --- | --- | --- |
| 2 hours | 3% | 10 | 5% | Page |
| 12 hours | 8% | 4.5 | 2.25% | Page |
| 4 days | 20% | 1.4 | 0.7% | Ticket |

Choose your own shares and windows, then compute. A rate of 1 or less flags spending that the target permits, and a rate above 100% divided by the allowed share can never be reached. Fire only while a short window, say a tenth of the long one, is over the same rate too. That way the alert clears soon after the failures stop.

Few requests make these ratios jumpy. At 8 requests an hour, the 2-hour window holds 16, so a single failure is about 6% and can page while it also falls inside the short window. Decide what one failure is worth. If it can wait, require a minimum number of failures or a longer window. If the traffic is too thin to show an outage at all, send test requests, or alert on related operations as one group. Without a target, use a sustained failure share plus a minimum count, and say that the number is a guess to be revised.

Totals hide complete failure for a few. One customer at 100% failure may be 0.3% overall. Where that matters, count the customers above a failure threshold, and route the largest separately.

## Reduce existing noise

1. List what fired in the last month, with the action taken for each.
2. Fired and nobody acted: find out whether action was needed and missed. If none was needed, demote or delete, subject to step 6.
3. Same rote action: automate or fix the cause.
4. Several for one event: keep the user-facing one and group the rest beneath it.
5. Flapping: fix the window or use the ratio. Simply raising the threshold delays the real one.
6. Before removing anything, name the user-facing alert that would catch the same failure. If none would, add that first.

Treat more than about two events in a 12-hour shift, sustained, as a reason to change the service or the rules, not to add people. That number is a rule of thumb.

Each page carries the user impact, the first action, a link to the relevant view and the recent changes. Silences expire by themselves.

**Verify.** Every paging rule names an impact and a first action. Replay last quarter's incidents against the new rules: each one that needed urgent action still pages, and count how many of the old pages vanish.
