# Something callers use is being removed or switched off

When a change cannot land as one verified edit, introduce the replacement alongside the existing form, migrate its users in batches that each pass the project's checks, and delete the existing form only once usage data shows nothing still depends on it. A fresh search is enough only when every possible user, stored value and running process lies inside what was searched. Name who finishes the migration and by when, because an announcement alone moves nobody. A private form with a few users in one place takes a single edit instead.

Outside callers add a difficulty: you cannot edit their code, and silence does not mean they moved.

Supporting something is decided when it is published, and running old beside new costs more than it looks. Replacing it wholesale is usually underestimated.

**Establish the evidence before setting a date.**

1. Count calls to the old form by account, key or client identifier, plus last use. A total cannot say whom to contact.
2. Observe for longer than the rarest caller cycle. Thirty quiet days say nothing about a quarterly report or a disaster-recovery script.
3. Prove the replacement covers what callers use: every field, filter, error, limit and permission. "Use v2" fails if v2 lacks the one export they need.

**Anonymous or public endpoints.** Do not add identification just to retire something. Use aggregates such as volume, user-agent families, timing and referring pages. Give broad, longer notice and prefer keeping a compatible form. If keeping it is cheap, that may be the right answer.

**Then move people.** A warning label moves few, so staff the migration: someone owns the date and does or helps with the changes.

- Refuse new adoption once the replacement exists: mark the old form deprecated in docs and client libraries, take it out of getting-started material, and keep its reference until shutdown because remaining callers need it to migrate. Where you can restrict access, allow callers seen over a full cycle and give the rest a way to be added.
- Publish a guide pairing each old request and response with the new one, and give callers a reason to move.
- Once the service owner approves the notice, contact remaining callers individually with their own usage. A banner or a mailing list reaches people who read it, not the integration written by someone who has left.
- Put a machine-readable deprecation notice in responses if the protocol has one.
- Decide in advance what would move the date, such as a named critical caller still active.

**Switch off reversibly.** Disable behind a flag before deleting code, and delete only after a full caller cycle passes quietly. Afterwards return an explicit error that names the replacement. An empty list or a redirect to a different shape turns a clear stop into corrupted data.

**Deliberate short outages** can expose callers who ignored notices, but they are outages. They need authorization from whoever owns the service commitment, a check of contracts and end-user harm, and an immediate way back. They are not a default step. Where they are not permitted, escalate by hand.

**Exceptions.** A security or legal emergency can justify an immediate stop, still on the service owner's authorization. Limit it to the harmful behavior and notify affected callers from usage data the same day. An internal form whose callers you can all find and edit needs no notice period: change them, confirm zero use, remove it.

**If usage is not zero on the date,** choose explicitly: extend for named callers, serve them from a small translation layer, or cut them off with the owner's agreement. Prefer translating at the edge of one service over keeping the old deployment running unpatched.

A shutdown checklist needs an owner, the per-caller list, parity evidence, notices sent, the authorization, the switch and its reversal, and what is watched for the first cycle.

Verify that every remaining caller is listed with a decision, that a caller who never used the old form is refused unless added, where access can be restricted, that the final error is machine-readable, and that the switch has been turned off and back on in a rehearsal in a test environment. A rehearsal on the live service is a deliberate outage and needs the authorization described above.
