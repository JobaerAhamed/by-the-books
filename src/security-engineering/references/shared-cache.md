# A response or computed result derived from a user is cached

**The failure.** A dashboard is cached under its path. Ana loads it first. For ten minutes everyone sees Ana's name and orders. Tests with one user never notice.

**The key must include everything that shaped the output:** user or tenant, permissions or plan, locale, currency, feature variant and format. Take these from verified server state. A tenant header copied into the key is attacker-controlled.

Choose the narrowest correct sharing, not automatically per user:

| Output depends on | Key by |
| --- | --- |
| Nothing about the caller, even behind login | resource alone |
| Plan, region or role | that value |
| Exact set of permissions | a digest uniquely representing the effective permissions and tenant, or the subject and tenant IDs with their permission revisions. A bare revision number collides between users |
| The person | user ID, or do not cache |

Also keep in the key any resource-level authorization context that changes the output.

If per-user keys destroy the hit rate, cache the shared, expensive part and add the personal part per request. For a page, cache the public shell and load the personal fragment separately.

**Keep the check outside the cache.** Authorize, then read the cache. A cache consulted first, in a proxy or decorator, answers people the handler would refuse. After a permission change, change the key by including a version bumped with the permission. Removing the entry alone races with a fill already in progress. Otherwise the old view survives for the lifetime, and that window should be stated.

**Caches in front of the app** obey response headers and their own overrides.

- Personal content: mark it private, or forbid storage for sensitive pages. "No-cache" permits storage and requires revalidation. "No-store" forbids it. People mix these up.
- A response that sets a session cookie must not be shared, or visitors receive someone's session.
- Edge rules that cache by file extension can store `/account/x.css` if the app answers that path with the account page. Return 404 for paths you do not recognize, and make the edge respect the origin's headers.
- If output varies by a header, such as origin or language, declare it. If a header influences output and is not in the key, an attacker can store a poisoned page for everyone. Forwarded host used to build links is the common one.

**Caches people forget.** A module-level variable or singleton in a server process is shared by all requests, so a "current user" stored there leaks under concurrency and never in a single-user test. Memoized functions omit context they read implicitly. The same goes for request coalescing: two callers with different rights must not share one in-flight result. Browser storage and offline workers survive logout on a shared computer. Similarity-matched model answers can cross users as easily as exact ones.

**Errors.** Caching a "not found" or "forbidden" can hide newly granted access. Keep those entries brief and keyed by caller.

**If it has already happened,** disable the rule and purge every layer first, with approval and keeping the access logs. Then establish which entries were served and to whom, since that is a disclosure.

**When not to worry.** Public content may be shared when the key covers every input that selects the representation, including query parameters, format and language. Choose freshness from the cost of serving it stale, and keep long lifetimes for immutable or versioned resources. Adding user IDs to that key costs capacity and protects nothing.

**Verify** with test accounts by requesting as user A, then as user B, then signed out, through the real edge and not just the app. Repeat with A's permission removed in between. Run concurrent requests for two users and check each reply for the other's marker value.
