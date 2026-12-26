# One screen or report needs data from several services

A single fact owned elsewhere is a lookup. This is the harder case: a list, filter, sort or total over data that used to be one join.

## Compose or prepare

**Compose at request time** when the result is small and one service can determine the rows. Get the page of orders first, then fetch the matching customers in one batch call. It adds no store.

Composition stops working when:

- the filter or sort needs a field held by another service, for example "orders sorted by customer rating". Finding the first 20 means reading all of them
- totals run over large sets
- each row causes its own call, so a page of 50 orders and three sources becomes 151 requests
- the page must stay usable when a source is down

**Prepare a combined read store** then: a projection built from changes each owner publishes, shaped for the query. It lags, duplicates data and needs a rebuild path. The owners' permission checks no longer run when it is read, so apply their rules to the actual user in every query, including filters and totals, and decide how quickly a revoked permission or an erased record must take effect in it. Give it one owner, usually the team that owns the screen. It must not become a place that edits the facts it holds.

A middle course is a copied field. If sorting by rating is the only problem, the order service can keep the rating beside the order. One field with a feed is cheaper than a new store.

Move the boundary instead if almost every important screen needs the same join. The data may belong together.

## Composition details that matter

- **Batch.** If the other service has no request for many identifiers, ask for one before adding a cache.
- **Parallel calls wait for the slowest.** An account page that calls eight services, each slow 2% of the time, meets a slow one on about 15% of views, assuming they are independent. With three calls it is about 6%. Reduce the number before tuning each.
- **Say what partial means.** Decide for each source whether its absence hides a panel, shows a labeled gap or fails the page. A missing amount must not appear as zero.
- **Totals can disagree.** Sources read at different moments may not add up. For money, use figures taken as of a stated time.
- **Permissions still apply.** A service with broad read access that merges data can show a user what neither source would have. Each source, or the composer with the source's rule, has to check the actual user.

Put composition in a service or an application backend owned by the people who own the screen. One general composition service for all clients becomes something every team must change.

## Reports and analysis

Reports scan history while transactions touch current rows, so running both in one place makes them compete. Separate the load first with the least machinery: a scheduled summary table, a limited role with a time limit, or a read replica if allowed. A separate analytical store is justified by volume, history or many sources.

Do not let the report read each service's private tables. Every internal change then breaks a report, and the authors find out last. Have each owner publish a documented dataset, with the meaning of its fields and its delay, and treat changes to it like changes to an API. In a small company one team can do this on the owners' behalf, as long as the source stays named.

A regulatory or financial report needs completeness more than speed. Reconcile counts and sums against the owners before publishing it.

Verify in a test environment. Check composition by counting the calls behind one page with production-sized data and by switching off each source in turn. Check a prepared store by rebuilding it from empty and comparing it with the owners for the same moment.
