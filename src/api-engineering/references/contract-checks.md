# How do we stop an incompatible change from shipping unnoticed?

Match the check to the kind of break.

| Check | Catches | Misses |
| --- | --- | --- |
| Schema diff against the last release | Removed, renamed or retyped fields, newly required inputs, response fields that became optional | Same shape, different behavior |
| Responses validated against the schema | A document that no longer matches the server | Compatibility over time |
| Provider contract tests with example interactions | Order, defaults, error codes, edge cases | Uses nobody wrote down |
| Consumer-driven contracts | The exact fields and behavior each known consumer needs | Consumers who do not take part |
| A released client run against the new server | Parsing and silent misreading | Clients unlike that one |

**Which to start with.**

- Public API: schema diff plus provider tests. You cannot collect contracts from unknown callers, and one caller's preference should not bind everyone.
- Several internal teams with working pipelines: consumer-driven contracts. Each consumer states only what it uses, and the provider runs those tests before merging. If teams let red builds sit, the contracts become noise, so begin with provider tests.
- One team releasing both sides together: ordinary integration tests are enough.

**Details that decide whether the diff works.**

- Compare against what is **released**, not the previous commit. Otherwise a field added and removed between releases looks like a break, and a break merged yesterday becomes today's accepted baseline.
- If the schema is generated from code, commit the output or diff the generated artifact, so a renamed class cannot silently rename a field.
- If it is written by hand, validate real test responses against it, or it describes an API that does not exist.
- Allow a deliberate override that records who, why and which callers were checked. With no override, people disable the gate.
- Check stored and queued messages against older schemas too, not only live traffic.

**Choose strictness first, then the protocol.** A strict schema gives build-time certainty and breaks more easily. Loose name and value payloads evolve freely and need tests to stay honest.

**Pin behavior a schema cannot express,** because a signature does not say what a second login or a retried create does, with a few concrete interactions: default order, the last page, a repeated create, an omitted field in an update, the error for a missing record. Choose those a caller would mishandle silently.

**Contract tests are not functional tests.** Assert the shape and meaning a consumer relies on. Exact matches on whole bodies fail on harmless additions, and people then learn to regenerate expectations without reading them.

**Stubs.** Where you can run the real dependency, such as a database in a container, test against that. Otherwise generate consumer stubs from the verified contract so both sides cannot drift. Recorded responses age, and hand-written ones encode what the author hoped.

**Rolling it out.** Run as advisory, remove false alarms, then block. A gate that cries wolf in its first week is bypassed permanently. Give the shared schema objects an owner, since inconsistency between endpoints is mostly a review problem that a style check can catch early.

In an unfamiliar stack without a schema language, a golden set of released requests and responses replayed in the pipeline gives most of the protection.

Verify the gate by breaking something on a branch in three ways: rename a field, change the default order, and make an optional input required. Each must fail at least one check. Then add an optional response field that supported clients tolerate and confirm the build stays green.
