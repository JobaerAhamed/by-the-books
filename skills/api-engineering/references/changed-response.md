# Will this change break callers already running?

Breaking is judged from the caller's side, and Hyrum's law applies: with enough callers, field presence, order, error text, timing and even the contents of a token you called opaque (Base64 hides nothing) are all relied on, documented or not. Callers can protect themselves as tolerant readers, binding only to the fields they use and ignoring the rest, but you cannot assume they do. Trace one unmodified caller through the new behavior and look for a wrong result **with no error**, because a loud failure gets reported and a silent one gets stored.

**Postel's law, with a limit.** It asks for strict output and forgiving input, which holds for a reader that skips fields it does not need. It does harm when a server accepts malformed, misspelled or ambiguous input and guesses the meaning: callers come to depend on the guess, which then cannot be withdrawn, and a typo passes as success. Validate input strictly on anything new, above all what gets stored, moves money or grants access. Tightening a live endpoint is itself a break.

**The silent case, concretely.** A partner syncs 340 shipments nightly and deletes local records missing from the response. The list starts returning 100 per page. The old client sees a success with 100 rows and deletes 240 shipments. Nothing logs an error.

| Change | How it hurts | Default |
| --- | --- | --- |
| Cap or page a full list | First page read as everything | Break |
| Optional field added to a response | Strict parsers, size-limited devices, presence checks | Additive, after checking known clients |
| Field always present where it was sometimes absent | Code tests for the key, not its value | Break if presence carried meaning |
| Field optional, removed, renamed, retyped or in another unit | Missing or wrong values | Break |
| New value in an existing enum or type field | Exhaustive clients reject or misfile it | Break unless documented as open from the start |
| New default sort | "Latest" now picks the wrong row | Break |
| New optional request field | None if its absence keeps the old behavior and nobody already sends that name | Additive |
| New required input, permission or stricter validation | Working calls fail, stored records cannot be saved again | Break |
| Success becomes an error, or an error code changes | Handling keyed on the old outcome | Break |
| Error text reworded | Callers match on the text, above all if no code exists | Check usage. Add a stable code first |
| Much slower, or async where it was sync | Timeouts, reads before the effect | Break if it crosses callers' limits |

**The same applies to anything others run.** For a container image or a job template that other teams deploy, the contract includes the environment variables, arguments, ports, mounted paths and files it reads or writes. Renaming a variable or changing its unit or default breaks them as surely as renaming a field.

**A bug fix is a change too.** Ask who has adapted to the wrong behavior. When leaving it is worse than breaking someone, as with a data leak, corruption or wrong charges, fix it at once and tell those affected, both on the service owner's authorization. Otherwise put the correction behind an opt-in or a version.

**Least disruptive path.**

1. Keep the old behavior as the default and offer the new one through a parameter, a new method or the project's version mechanism.
2. If the old behavior costs too much to keep, change only the calls that cost too much, and loudly. A cap of 500 can leave responses under 500 untouched and return an explicit error above it, never the first 500 rows as if complete.
3. Find affected callers in usage data. Once the service owner approves the notice and its date, tell them and offer the replacement now.
4. Emit the new form to your own clients or a volunteer first.

A release note does not protect a running client, and neither does a version bump unless callers choose when to move.

**When a lighter check is enough.** All callers deploy with the server, though old and new still overlap during a rollout. Or the surface is marked preview and access is limited to people who accepted breakage. Or you can enumerate the callers and read their code. An undocumented field is not an exemption: if it was visible, check.

**In a review,** name the caller, the request, the old and new result and what the caller then does. "This may be breaking" gives the author nothing to act on.

Verify in a test environment, with outside effects stubbed and credentials and personal data removed from recordings, by running the released client, or its recorded requests, against the new server. Assert the complete former result or a documented error. Include data above the new cap, absent fields and an unknown enum value.
