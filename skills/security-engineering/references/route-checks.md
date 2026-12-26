# A route, role or guard is added, moved or reordered

Start from what is really callable: internal services that became public, forgotten beta endpoints and old versions still answer. Two questions apply to every route: does a check run before the action, and is it the right check for this action? Object ownership is a third question with its own answer.

**Make the missing check loud.** Where the framework allows, let unmarked routes refuse and require an explicit public marker. A forgotten annotation then produces a refused request in development instead of an open endpoint in production. In a project that opts in per route, follow that convention and add a test that lists every registered route and fails on one with neither a check nor a public marker.

Where many services share a template or platform, put the refusing default, the security headers and the logging rules there, so that a new service is safe before anyone remembers to make it so. Keep a visible, reviewed way to opt out, since a default that cannot fit a case gets forked and then stops receiving fixes.

Represent a visitor who is not signed in as an explicit anonymous user, since a missing value is too easily read as "nothing to check". Guards must then test that the user is signed in, not that a user exists. In existing code change those guards first: `if (user)` is true for an anonymous object and lets it through.

**How a refactor loses a check while every happy-path test passes:**

| Change | What goes wrong |
| --- | --- |
| Middleware reordered | the handler, a cache or an early return runs before authentication |
| Route moved to another group or service | the group's guard does not come along |
| Path matching in a proxy, action in the app | `/admin/x`, `//admin/x`, a trailing slash, changed case or an encoded slash match differently in the two |
| Guard keyed on method | another verb, or a method-override header, reaches the same handler |
| Guard returns a value | the new caller ignores the result, or an exception skips it |
| Default flips | an unset role, a missing policy or an unknown flag now means allowed |

Before such a refactor, record a table of outcomes: anonymous, ordinary user, user of another tenant and administrator against each affected route and verb. Rerun it afterwards. Differences are either intended and named, or regressions.

**Check a permission, not a role name.** Code that asks for `invoice.refund` survives a new role. Code that asks for `role == admin` gets edited in dozens of places and one is missed. For two or three fixed roles that rarely change, role checks in one shared function are adequate.

**Granting is its own privilege.** Someone who can edit roles can usually become anyone. Let a grantor hand out no more than they hold, apply the same rule to invitations and API keys, and refuse the removal of the last administrator if that locks the tenant out.

**Work that runs later.** A queued export, schedule or approval was authorized when it was created. If the user loses access before it runs, decide which moment counts. For disclosure or money, check again at execution under the original user's identity. For a completed purchase that only needs fulfilment, the first decision may stand.

**Acting as another user.** Support impersonation needs its own permission, a visible banner, an expiry and a record of both identities. Block credential changes and payouts while it is active unless the owner explicitly wants them.

In an unfamiliar framework, print the effective route table with its guards. If that is impossible, send requests to a test instance. Reading registration order is error-prone.

**Verify** by running the outcome table as an automated test, then deleting one guard in a scratch copy and confirming the test fails.
