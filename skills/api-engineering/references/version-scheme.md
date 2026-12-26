# Which versioning approach fits this API?

If the project has a scheme, use it. A second scheme makes every caller learn which one governs which endpoint. With none, decide from two facts: who controls the callers' release dates, and how many old versions the team can keep correct, secure and tested at once.

| Situation | Approach | What it costs |
| --- | --- | --- |
| Callers ship with the server, or are few and reachable | No version. Add, migrate, remove | Someone must know every caller |
| Outside callers, slow-moving surface | One version, additive changes only | Mistakes stay forever, opt-out flags pile up |
| Outside callers, rare large redesigns | Long-lived major versions | Each is a full surface to patch, document and test |
| Many outside callers, frequent change | Pin each account to the version it started on, translate at the edge | A chain of translations and strong tests |
| Callers who accept churn for early access | Preview, current, deprecated on a moving window | Constant migration, wrong for embedded or regulated clients |

**Ask which callers can absorb change.** Early experimenters put up with churn. A business that built a process on the API and left it running notices every break and may have nobody assigned to fix it. The mix usually shifts toward the second kind as an API matures, so a scheme chosen for the first users can stop fitting.

**Do not cut a major version for one change** that an opt-in field or a new method could carry. Callers must then re-verify everything to receive it, so most stay behind.

**Pinning in practice.** Store the version when an account first calls. Let a request override it, so callers can test before moving. Write each breaking change as one small translation from newer to older and apply them in sequence. Pin pushed events as well: an account on an old version that receives new event payloads is broken by its own webhooks. Translation covers shape. A change in what an operation does cannot be translated and needs a new operation.

**Where the version goes.** In the path it is visible in logs and easy to route. In a header or metadata it keeps identifiers stable and allows finer steps, but it is easy to omit, so define what omission means: the caller's pinned version, or one fixed version that returns an explicit error once retired. It should never be a moving target such as the newest or the oldest supported. Follow what existing gateways and clients handle.

**Before the first outside caller.**

- Publish what counts as compatible, including new fields, new enum values, bug fixes, security fixes and performance.
- Publish the notice period, sized to how often callers release.
- Leave room to add: objects at the top level, open enumerations, optional inputs.
- If parts may still change, mark them preview and gate access. A label alone does not stop production use.

If a design is still uncertain, delaying that endpoint is cheaper than versioning it later.

**Show callers where each API stands:** unreleased, preview (may break), supported, deprecated, removed. A new major version then means running old and new side by side with a migration guide and per-caller usage tracking.

**Defend the other side too.** You also consume versions others publish: read tolerantly, pin what you depend on and test before moving.

**Keep three versions apart.** The external contract, the internal model and the stored format change for different reasons. If a response is the serialized internal model, every refactor is a contract change and a rollback can meet data it cannot read.

**Internal services.** Deployments still overlap, so one release must not both add the new form and remove the old. Serve both from one running service. Shared domain libraries are hard to move for every user in one step, so expect several versions, keep transport code apart from business logic and let consumers choose when to move. A minor or patch number is the author's estimate of risk, so test the upgrade. Code that one team can change and test together is easier to keep current than a chain of published versions.

Verify the choice with a rehearsal: take one plausible breaking change and write what an untouched caller receives, how it opts in, how you know it moved and who maintains the old form until then. If any answer is "we ask everyone to upgrade", the scheme does not fit these callers.
