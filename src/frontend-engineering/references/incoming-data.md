# A payload, stored value or link breaks the client or shows wrong values

Static types describe what the code expects. They are not there when the response arrives, so a cast on parsed JSON turns a server change into a crash far from its cause.

## Where to check

Check once where data enters: network response, browser storage, URL, message from another window, embedded server data. A payload with the right shape is still not trustworthy. For a message from another window, check the sender's origin against an allowed list before parsing. For a URL that will become a link, redirect or frame, allow only expected schemes and, for redirects and frames, expected hosts. Inside that line, trust the parsed type. Use the project's schema tool so one definition gives both the check and the static type. If types are generated from the API's published schema, keep them, and remember they prove the build matched a document, not that this response matches.

Full run-time parsing is optional where client and server share types, ship together and no old tab can meet a new server. It costs little for normal payloads. Measure it on responses of several megabytes, and parse only the parts used.

## Strict or lenient

Decide per field by what a wrong value would cause.

| Received | Do | Why |
| --- | --- | --- |
| Unknown extra field | Ignore it | Adding a field is how servers evolve. Rejecting it breaks every open tab at once |
| Unknown value in a fixed set, such as a new status | Map to an explicit "unknown" with the raw value kept, neutral label, risky actions off | Guessing "active" offers actions that may be wrong. Throwing blanks the list |
| Missing optional field | Absent, in one form | Three spellings of absent spread checks everywhere |
| Missing or null where a number matters | Unavailable, never 0 | A price or balance of 0 looks real |
| Missing field that identifies the record | Reject the record | It cannot be keyed, linked or saved |
| One bad row in a list | Show the others and say one is missing, and report it | Unless totals or completeness matter. Then fail the list |

Keep unknown values intact on the way back. A form that maps an unknown status to "other" and saves the whole object corrupts the record. Send only changed fields where the endpoint accepts partial updates. Where it replaces the whole record, send unknown values back as received.

Convert at the edge into the shape the views want, in one function per resource, so a renamed field is one edit. Apply defaults there and make fields required afterwards. Skip that mapping when it would copy fields one for one.

## Values that parse and are still wrong

- **Large integer ids.** JavaScript numbers are exact only up to 2^53 - 1. A 64-bit id above that limit, sent as a JSON number, can be rounded by an ordinary `JSON.parse`. Ask for a string on the wire. If the API cannot change, use a parser that reads the source digits, and check its support in your target browsers.
- **Date without a time.** In JavaScript `new Date("2025-03-01")` is midnight UTC, so users west of it see 28 February. Keep calendar dates as text or a date-only type. An instant needs an offset, and showing it needs a chosen time zone.
- **Money.** Take minor units or a decimal string plus the currency. Do not derive decimals from a fixed 100, since some currencies have none or three.
- **Truthiness.** `0`, `""` and `false` are data. Test for absence, not falsiness, both in defaults and in conditional rendering.
- **User-controlled keys** in a plain object can collide with built-in property names. Use a map.

## Stored values

Browser storage was written by an older release, another tab or the user. Save a version with it. On a mismatch migrate it, or discard it if it is a preference. If it is unsaved work, do not discard silently: keep the raw text and offer it. Handle a failing read or write, since storage can be full or blocked.

## After a failure

Turn a parse failure into the region's failed state and report the path and the expected type, not the payload. If many clients fail right after a server release, the server change is the incident. Loosening the client only helps users who reload.

**Verify.** Feed the parser a payload with an extra field, a new enum value, a null price, a missing id and one malformed row. Each gives the outcome in the table and none reaches a component as a cast. Load the app with storage content from the previous release. View a date-only value with the machine set to a time zone west of UTC.
