# Planning a move of systems to a cloud or a new hosting platform

One strategy for the whole estate fits few of its parts. Decide per system, and record why.

Check first whether the system can be switched off. For the rest, rule out what cannot meet the system's constraints and deadline, then compare the cost and risk of what is left. If nothing fits, take the conflict to the owner. The last column is the usual industry name.

| Question | If yes | Name |
| --- | --- | --- |
| Does usage evidence show that nobody needs it? | Switch it off, once its owner approves and its data has a decision | Retire |
| Can it stay where it is, with a move not worth it yet: recent investment, a tie to hardware or rules, too much risk? | Leave it there | Retain |
| Is this a function that does not set the business apart, with a service on sale that does it, and time to switch before any deadline? | Buy that and replace the system | Repurchase |
| Is there a need the current design cannot meet, such as scaling or release pace, and time to redesign before any deadline? | Redesign it for the new platform | Refactor |
| Does running some part yourself, such as a database or queue, cost more than it returns, with time to change it before any deadline? | Move it and hand that part to a managed service | Replatform |
| Can it run on the target with little change and still meet its requirements, as with a working system that will not evolve or one that must leave a site by a date? | Move it with little change | Rehost |

Every system switched off is one fewer to move. Redesigning during a move gives failures two possible sources at once, so where the deadline is tight, as when a site has to be vacated, move first and reshape afterwards.

**Take only as much platform as the need justifies.** If the current deployment works and nothing forces a change, keeping it is a valid answer. If a managed application or function service fits, it carries less to operate than a container cluster. A cluster you assemble and tune yourself also limits how portable the result is in practice.

**Start at the edge with one thin path.** Move one service of modest importance and only the route that leads to it, with real traffic, monitoring and a tried way back. That tests networking, identity, deployment and cost before the important systems depend on them.

**Measure the calls that now cross a network boundary.** While part of the system has moved and part has not, a request that made twenty local queries in sequence may make twenty remote ones. At 20 ms of added round trip that is 400 ms, enough to break a response-time promise. Measure latency and transfer cost on the first move, and group systems that talk constantly into the same wave.

**Plan the data and the cutover as their own steps.** Copy time for large data sets, which side accepts writes during the move, and what returning costs once new writes have landed on the new side. Also list what the old site provided without anyone asking: scheduled jobs, backups, firewall rules, outbound addresses that partners allow.

For a single small service with a tolerated outage, skip the wave planning: rehearse once, move, check and keep the old copy until a set date.

**Verify** that each system has a named choice with its reason, that the first wave has a measured latency figure and a way back, and that retiring the old site waits on evidence that nothing still calls it.
