# A handler acts on a record the request names (IDOR, broken object-level authorization)

A valid session proves who is calling. A scope or role limits what kind of thing they may attempt. Neither shows that this record is theirs.

**Default.** Load through a query already limited to the caller's tenant or ownership, placed in a shared path that later handlers inherit: a scoped repository, a policy function, the project's existing policy layer. A forgotten check then returns nothing instead of another customer's row. Fetch-then-compare is acceptable where access depends on more than ownership, provided nothing from the record is used or returned before the comparison.

**Cover each way to reach the data:**

- Every verb the route supports, including those the interface never sends.
- Nested routes. Confirm the child belongs to the parent in the path, and the parent to the caller. `/projects/mine/files/theirs` passes a check on the project alone.
- IDs in the body that point at another record: new parent, owner, attachment, destination account. Load each through the same scoped path.
- Side doors: bulk endpoints, search, exports, counts, file downloads, autocomplete, subscriptions, and jobs that receive only an ID.
- Writes. Put the ownership condition in the update itself, so a transfer between check and write cannot slip through.

**Enforcing it in the database.** Row-level policies protect against a forgotten filter, with conditions. The application must connect as a role the policies apply to, since owners and superusers often bypass them. The tenant setting must be scoped to the transaction, because a pooled connection that keeps the last tenant's setting serves the next request as that tenant. Missing context must match no rows. Where users or a model can write the SQL that runs on that connection, the setting is no boundary, because their statement can change it. Give each reader or tenant a database login the policy checks, or keep their SQL off that connection.

**When possession is the permission.** A share link, an unsubscribe link or an upload ticket is meant to work without login. Demanding ownership breaks the feature. Here the unguessable token is the check, so treat it as a credential: at least 128 bits from a secure random source, one record and one action, an expiry or a revoke control, a stored hash where you do not need to display it again, and no leakage through referrer headers or third-party scripts on the page. A record's ordinary ID is not such a token even when it is random. It appears in logs, exports and other people's screens.

Let the server assign IDs and never reuse one, or a grant or link kept for a deleted record opens its successor.

**Legitimate wider access.** Administrators, support staff and shared workspaces need a named rule in the same policy, not an extra branch that skips it. Mark public records as public in code so an absent check reads as a decision.

**Refusal.** Use the API's existing convention. If knowing that the record exists would itself harm someone, answer exactly as for a nonexistent ID.

In an unfamiliar stack, find the one function through which records are loaded. If there is none, fix the named handler, then report how many others load by raw ID.

**Verify** in a test environment by creating a record as user A in tenant one, then requesting it as user B in tenant two through each verb, nested route, bulk path and export. Assert refusal and that the stored record did not change. Include a positive case, or a handler that refuses everyone also passes.
