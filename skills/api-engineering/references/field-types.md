# Choosing wire types, identifiers and limits

Pick types for the weakest parser that will read them, not for the server's language. Follow the names and formats the API already uses, even where a default here looks better.

**Numbers in JSON.** Many parsers hold every number as a double, exact only up to 2^53. `9007199254740993` arrives as `9007199254740992`, with no error, and the caller then fetches someone else's order.

| Value | Send as | Reason |
| --- | --- | --- |
| Identifier, even an all-digit one | String | Nobody adds identifiers, and leading zeros survive |
| Integer that can exceed 2^53 | String | Silent rounding |
| Money | Integer minor units within range, or a decimal string, always with currency | Binary fractions. Not every currency has two decimals |
| Count, size, percentage | Number, unit in the name | Arithmetic is expected |
| Measurement | Number | Rounding is already part of it |

**Changing a live number to a string breaks** callers who read it as a number. Add a string field beside it, move your own clients, tell others that values are or will be unsafe, and retire the number separately. If current values already exceed the limit, the numeric field is wrong today, and that is urgent.

**Time.** An instant carries an offset or is in UTC, in one documented format. A date such as a birthday is a plain date, or it shifts by a day in another zone. A future local appointment needs local time and a zone name, since offsets change. Put the unit in the name of any duration, such as `timeoutSeconds`.

**Enumerations.** Document each as open or closed at launch. Open means clients must handle unknown values, so ship that in your own clients and show an unknown value in the examples. Strings are readable in logs and avoid a shared numbering. Reuse an existing standard list, such as currency codes, instead of inventing one. A yes/no field that may gain a third state should be an enumeration from the start.

**Identifiers.** The server normally assigns them, random enough not to reveal volume or invite walking the range. This is not a substitute for permission checks. Never reuse one after deletion: old links and logs would then point to something else. Accept caller-chosen identifiers when they serve a purpose, such as making a create repeatable, and define what happens on collision. If people type or read them aloud, choose an alphabet without lookalikes and add a check character, so a typo reads as "malformed" instead of "not found".

**Limits are contract.** Publish a maximum for strings, collections and payloads on day one, with the counting unit (characters or bytes). Adding one later rejects stored data. Start with room: accepting more later is easy, though returning longer values breaks callers. Refuse oversize input: truncation destroys data while reporting success.

**Missing, null, empty.** Pick one meaning for each in responses and keep it across the API. An empty list as `[]` in one place and null in another forces a guard on every caller, and some languages emit null for empty lists by default, so test it.

**Names last.** Names are close to permanent. Use one word for each concept everywhere. A preposition in a name, such as `LeaseWithTenant`, suggests a missing expand option or view. Call a page cap `maxPageSize`, because `pageSize` reads as a promise of that many. If one response carries only an identifier and another embeds the whole object, give them two different field names.

When the wire format is binary or has declared integer widths, the value is exact on the wire, but a client whose language or generated code holds it as a double still rounds it. Check JavaScript clients in particular. At a gateway to JSON, confirm that 64-bit integers are written as strings, as the standard Protobuf mapping does.

Verify by round-tripping through the strictest client you support: an integer just above 2^53, a 0.10 amount, an empty list, an unknown enumeration value, a string at the limit and one over it, and a date read in a far time zone.
