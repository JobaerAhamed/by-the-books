# A number is proposed to judge or improve a team

Ask who will decide what when the number rises, falls or stays the same. If each answer is "look into it", define the question before building a dashboard.

Work from goal to observable sign to measure. "Ship safely with less waiting" might show in time from ready change to production, failed changes that need repair, and people's report of what blocks them. Story points measure none of these across teams, because each team sets its own scale.

## Pair measures and expect a response

| Wanted | Easy way to improve only the number | Counterweight |
| --- | --- | --- |
| More deployments | Split changes with no user value | Failure and repair rate, plus user or delivery outcome |
| Faster reviews | Approve without understanding | Defects found later, reviewer report |
| More tickets closed | Choose small tickets or split them | Age of important work, result for users |
| Higher test coverage | Execute code without useful assertions | Defects escaping tests, sampled test quality |
| Fewer incidents | Stop reporting them | User impact, near misses, support reports |

A counterweight should reveal likely damage. Two activity counts moving together do not do that. If a metric becomes a personal target, expect behaviour to bend towards it, even from honest people.

## Read it carefully

- Show a trend and context. One bad week and a change in strategy can look the same on a graph.
- Compare teams only if the work, definition, exposure and collection match. A mobile release team and an internal batch team have different useful release rates. A league table hides that.
- Show the number of cases. One failed release out of two is not strong evidence of a 50 percent failure rate.
- Talk to the people doing the work. If they and the data disagree, check for missing work, changed definitions and fear of reporting before choosing which to believe.
- Counting activity can help diagnose where work waits. It should not stand in for results.

## Individual figures

Delivery metrics are poor grounds for ranking engineers. Work is shared, assignments differ, and review, support and prevention disappear from the count. Offer individuals their own data for their own improvement. If someone asks for a ranking, find the decision: a skills gap, workload, staffing or performance concern each needs different evidence.

A role may have a legitimate agreed individual measure or a regulatory record. Use its defined purpose, access and dispute process, and do not repurpose it silently. Personal monitoring needs review by the people responsible for privacy and employment rules. Survey results for a tiny group can identify a person even without names, so combine or withhold them.

## Start and stop

For a suspected problem, a manual count over two weeks can be enough. State what result would justify action and discard the count afterwards. For a lasting measure, record definition, source, owner, decision, counterweight and review date. If it has changed no decision by that date, retire it, unless it guards against a rare serious event.

A required contractual or regulatory report may not change this team's decision. Keep it accurate and separate it from the team's improvement measures.

**Verify.** Ask, "How would I improve this number while making things worse?" At least one displayed measure should expose that. Then take a plausible high and low value and state the different action each would cause.
