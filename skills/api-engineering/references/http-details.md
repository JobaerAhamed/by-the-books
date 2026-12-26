# Mapping these decisions onto HTTP

Open this only for an HTTP API, and keep existing project choices even where they differ. Changing a status on a live endpoint is a contract change.

**Statuses that affect what callers do.**

| Status | Conclusion | Retry |
| --- | --- | --- |
| 200, 201, 204 | Successful according to the method and application contract. Inspect any per-item or business outcome | No automatic replay |
| 202 | Accepted, not finished. Give a place to check | Poll that |
| 400, 422 | Input refused. Follow the project's split | After a change |
| 401 | Credential missing or expired | Once, after refreshing |
| 403 | Not permitted, or concealed as 404 by policy | No |
| 404 | Absent, or concealed | No, unless visibility lag is documented |
| 405 | This resource does not support the method. The response must list those it does in `Allow` | No |
| 409 | Conflicts with current state | After re-reading, or later if "in progress" |
| 412 | A request precondition failed | For a stale version, after re-reading and merging. A failed create-only condition means it already exists |
| 428 | Version precondition required | With one |
| 429 | Rate limited | Honor `Retry-After` when present. Retry a write only when repeat-safe or known not to have been applied |
| 500, 502, 504 | Unknown | Only if repeat-safe, or keyed to a server that deduplicates it |
| 503 | Often refused early, not proven | The same, unless documented as not processed |

A method the resource supports but refuses here is not 405: use 403 if the caller may not, 409 if the item's current state forbids it. Deleting what is already gone is 404 if callers need to know which call deleted it.

Use 303 to direct a caller to retrieve the result of an accepted write. Use 307 or 308 only when the original request should be submitted at the new destination and forwarding its body is safe. Do not rely on 301 or 302 for consistent method preservation.

**Methods.** GET must have read-only requested semantics. Do not use it to request a business mutation, even an idempotent one. Incidental effects such as access logging are permitted. Crawlers, prefetchers and caches may issue GET without a user's deliberate action. PUT and DELETE are defined as idempotent in intent. The protocol does not make your handler so, and a delayed PUT can still overwrite newer state. Many client libraries and proxies retry idempotent methods on their own.

**Request keys.** An `Idempotency-Key` header is a widely used convention. The IETF text is still a draft, so check its current state before calling it a standard. It suggests 400 for a missing required key, 409 while the first is in progress, and 422 for the same key with a different payload. If gateways strip unknown headers or the project forbids new ones, put the key in the body.

**Versions on updates.** Return an `ETag` and accept `If-Match`. Use a strong validator that changes whenever the selected representation changes. A stored version may contribute to it, but include representation variants such as content coding when their bytes differ. Verify through the real edge path, with test records, that compression and intermediary transformations preserve the intended conditional-update semantics. The server must check the precondition and write in one atomic step.

**Partial updates.** With `application/merge-patch+json`, null removes a member and arrays are replaced whole. With `application/json-patch+json`, operations can address array positions, which is fragile without a test operation or a version check. Plain `application/json` on PATCH is common: document its rules.

**Waiting.** `Retry-After` takes seconds or a date. Send seconds. Header names for remaining allowance vary between APIs, so follow the project's and document them.

**Retirement.** `Deprecation` (RFC 9745) carries a structured date such as `@1688169599`. `Sunset` (RFC 8594) carries an HTTP date for when the resource is expected to stop responding, no earlier than the deprecation date. Both are hints that most clients never read. After removal, 410 with a body naming the replacement is clearer than 404.

**Errors.** With no format in place, `application/problem+json` (RFC 9457) gives a standard envelope. `type` is a URI, best kept absolute, so put a short code in an extension member.

**Caching.** Mark responses specific to one caller `Cache-Control: private`, or `no-store` if sensitive, so shared caches do not keep them. Responses that vary by language or version need a matching cache key or `Vary`. Confirm that the deployed cache honors it, since some ignore most `Vary` values. A shared cache can also keep serving old responses after a release, which makes a broken one look healthy.

**Personal data** in paths and query strings ends up in access logs. Put it in the body, using a POST search if necessary.

Verify through the deployed proxy path, not only the application, using test requests in staging where one exists: headers survive, the body is unmodified, the status is not rewritten to an HTML page, and automatic retries at the edge are known.
