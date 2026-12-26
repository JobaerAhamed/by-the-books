# After an edit or a refetch, some views still show old server data

Client copies of server data go wrong in three places: the key, the list of what a write affects, and the assumption that a refetch returns the new value.

## The key

A key contains every input that changes the response: id, filters, sort, page, locale, and the identity or tenant the request ran as. Leave one out and two different responses share an entry. A missing filter shows wrong rows. A missing user shows one person's data to the next person who signs in, so clear or partition the whole cache on sign-out, account switch and role change, and discard requests that were already in flight for the old identity.

Build keys in one shared place. Two spellings of the same key are two copies, and invalidating one leaves the other.

## What a write makes stale

List it before choosing a mechanism. Renaming a customer touches the detail entry, every cached list and page containing the customer, search results, a header or breadcrumb showing the name, and orders that embed it. Deleting one also changes counts, totals and page boundaries. Creating one may or may not match each cached filter.

| Mechanism | Use when | Cost |
| --- | --- | --- |
| Invalidate and refetch what is on screen | Default. The server recomputes membership, sort and totals | One extra round trip |
| Put the write's response into the detail entry | The response is the full stored record | Lists still need handling |
| Patch the lists by hand | The change cannot affect order, membership or totals, or the wait is unacceptable | You reimplement server rules |
| Normalized store, one entity shared by all views | Same entities in many views, edited often | Schema and garbage handling. Membership still needs invalidation |

Invalidate by prefix ("all customer lists") when unsure. An extra request is cheaper than a wrong list, unless the list is large or metered or many widgets listen. Then name the exact entries.

## When a refetch brings the old value back

The write succeeds, the client refetches at once, and the read is served from a replica, search index or shared cache that has not caught up. The screen shows the new name and then reverts. Here invalidation is the wrong move for the moment. Use the write response as the current value and skip or delay the immediate refetch. If reads carry a version, refuse an entry older than the one held. Do not pick a sleep and call it a guarantee: lag has no upper bound unless the server states one. Before blaming the client, call the endpoint directly after a write. Cache headers will not show which replica or index answered.

A second cause of the same symptom is a read that left before the write and arrived after it. Cancel or ignore in-flight reads of the entry before applying the change.

## Freshness

Set it per kind of data, by what a stale value costs. A country list can live for the session. A stock level or a balance someone is about to act on needs a fresh read at the action, and the server still has to check. The default in many libraries is "stale immediately", which causes repeated fetching. Old data can still show while the refetch runs, and stays if it fails. A long lifetime for everything keeps stale values on screen with no refetch at all.

Refreshing on focus or on a timer is good for dashboards. Keep it away from fields being edited, stop it while the page is hidden, and add jitter when many clients share a schedule. Live updates need a resync after reconnecting, because events missed while offline are not replayed unless the server says so.

While a new key loads, showing the previous result avoids a flash. Mark it as previous and disable actions on it. Otherwise the user deletes a row from the old filter.

## When a fetching library pays

Hand-written fetching in effects is fine for one screen and one request. Once several components need the same data, or retries, cancellation, loading and error states repeat, use a server-data library such as TanStack Query or SWR, or the project's data layer: it shares one request between readers and holds the invalidation rules in one place.

## Without a cache library

Keep one module or store that owns remote data, keyed as above, with one function per write that updates or drops the affected entries. A library is not required for one screen with one request. Do not add a dependency where the project forbids it or already has a data layer.

**Verify.** With list, detail and header open, edit the record and compare all three without reloading. Do it again with the read delayed, and again with the read returning the old value. Sign out and in as another user without reloading: nothing from the first user appears, even briefly.
