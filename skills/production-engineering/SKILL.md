---
name: production-engineering
description: Use this skill when a live service is down, slow or erroring after a deploy, retries or queues pile up, on-call gets paged too much or not at all, or a rollout, rollback, feature flag, config change, health check, scheduled job or bulk cleanup must be safe. Also for launches, CI/CD pipelines, SLOs, load, telemetry, cloud cost and incident reviews. Not for API contracts or tuning one SQL query.
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# Production engineering

When something breaks, get users working first, then find out why. Look first at what users cannot do, what changed last and whether that change can be undone. Extend the project's own tools unless they cause the problem, and answer at the size of the request. Each arrow leads to the steps, limits and exceptions its line leaves out. Before you answer, open the one or two that match the case; skip them only for a quick question with little at stake.

## Rules that settle most arguments

1. **Most outages start with a change:** a release, flag, setting or job. Look there first, and make each one reversible before it ships.
2. **A rollback restores only the code.** Data written, messages sent and stolen credentials stay.
3. **Every wait, queue, retry and pool has a limit.** A slow dependency is worse than a dead one, because waiting work piles up until everything stops.
4. **More instances or workers make a saturated shared store worse.** When queues, timeouts and retries rise together, cut load and retries first.
5. **A quiet graph does not prove health.** Watch latency, traffic, errors and saturation from the user's side: no errors can mean no traffic, and missing data is a fault.
6. **A trial proves only what it could have caught.** A slice too small to hit the problem proves nothing, and passing health checks do not show that answers are right.

## Something is wrong now

- **Production is failing:** propose undoing the change that lines up with the start, without waiting for proof of cause, unless the old version cannot run on today's schema, settings and data, would repeat work already done, or reopens a security or data-loss hole. Not checked means not safe. → [rollback safety](references/rollback-safety.md)
- **Undo is unsafe or unproven:** contain with the narrowest tested step (flag off, drain, shed), after checking that the off path can read the new data or that what remains can carry the load. Say which signal should move and by when. → [incident](references/incident.md)
- **Signs of intrusion or corrupted data:** propose cutting the access or stopping the writes at once. A rollback or redeploy fixes neither and can destroy the evidence. → [rollback safety](references/rollback-safety.md)
- **A data store failover:** get the data owner's decision and fence off the old primary before promoting. The last lag reading only estimates the loss, so have the owner accept an unknown one if the old primary cannot be read. → [incident](references/incident.md)
- **A dependency is slow or keeps failing:** cap its share of the pool (a bulkhead) and set a time limit, above the normal slow tail but inside the caller's remaining time. → [slow dependency](references/slow-dependency.md)
- **Retries exist or are proposed:** only for work safe to repeat, in one layer, with exponential backoff and full jitter, inside the deadline and under a retry budget such as a tenth of traffic. → [retries](references/retries.md)
- **Demand exceeds capacity:** shed load cheaply at the entrance, lowest class first, and protect accepted work. → [overload](references/overload.md)
- **A queue grows:** find whether arrivals rose or completions fell before adding workers, and judge by the age of the oldest item, not by depth. → [backlog](references/backlog.md)
- **One message keeps crashing workers:** count attempts before processing starts, then move it to a dead-letter queue. If a dependency is down, pause consuming instead. → [backlog](references/backlog.md)
- **Errors burst at each deploy or restart:** match them to instance stop or start, then fix the drain or readiness order. → [shutdown](references/shutdown.md)
- **Users say slow, the dashboard says fine:** suspect averages, where the clock starts and requests left out. → [latency mismatch](references/latency-mismatch.md)
- **It broke and nobody was told:** alert on missing successes, and probe where traffic is thin. → [silent failure](references/silent-failure.md)

## Something is about to change

- **A release or setting is going live:** expose a small slice with the halt condition written first, irreversible steps last. On a low-stakes system a small, easily undone change needs no slice. → [rollout](references/rollout.md), [slice verdict](references/canary-verdict.md)
- **Data, messages or calls change shape:** expand, migrate, contract. For a new value or message shape, every reader accepts it before any writer sends it. For a replacement column, write both, backfill, then switch reads. → [mixed versions](references/mixed-versions.md)
- **A feature flag:** give new behavior a new name, never a recycled one. Widening only changes the value, in slices like a release; a kill switch stopping harm goes at once. → [feature flags](references/feature-flags.md)
- **A setting reloads as empty or implausible:** keep the last good value and alert, unless a person confirms the change. One that grants access also needs a maximum age, then denies. → [runtime configuration](references/runtime-config.md)
- **A required setting is missing at startup:** use a last good copy that is not too old, otherwise refuse to start. A flag takes its safe default instead. → [runtime configuration](references/runtime-config.md)
- **A job deletes or rewrites in bulk:** halt until a person clears it when a lookup fails or is partial, the in-use list is unexpectedly empty or the target set is unusually large. An empty target set means delete nothing. → [destructive jobs](references/destructive-jobs.md)
- **Each item in a bulk delete or rewrite:** recheck it atomically with the action, or quarantine it first. Only disposable files the job made in its own temporary directory may rely on a path check alone. → [destructive jobs](references/destructive-jobs.md)
- **A scheduled job runs twice, overlaps or is missed:** make its effect safe to repeat (a lock with an expiry is not enough), and decide whether skipping or repeating harms more. → [scheduled jobs](references/scheduled-jobs.md)

## Design and review

- **A build or deploy pipeline:** build once, promote that artifact, and treat whoever can edit the pipeline as able to change production. → [delivery pipeline](references/delivery-pipeline.md)
- **Alerts:** page only when users are harmed or soon will be and someone must use judgment now. Before removing one, name the alert that still catches that failure. → [alert routing](references/alert-routing.md)
- **A reliability target:** good events over valid events (the SLI), then an error budget and what happens when it is spent. → [reliability target](references/slo-target.md)
- **Probes:** keep shared dependencies out by default, since a restart cannot repair them and every instance fails at once. → [health checks](references/health-checks.md)
- **Scaling, sizing or a load test:** find what saturates first; maximum instances × pool size, plus a release's extras, must fit the store's limit. → [capacity](references/capacity.md)
- **Writing up an incident:** record what responders could see at each moment, then a few actions with an owner and a date. Name no culprit. → [incident review](references/incident-review.md)
- **Logs, metrics, traces:** one wide structured record per unit of work, approved fields only, no user IDs as metric labels. → [telemetry](references/telemetry.md)
- **A new service:** ask what happens when each part fails, and prove the riskiest answers in a test environment. An internal tool needs only an owner, a tried restore, a limit on growth and one alert. → [launch readiness](references/launch-readiness.md)
- **More platform proposed:** not until a named, recurring pain needs it. → [platform choice](references/platform-choice.md)

Also here: [cutting the bill](references/resource-cost.md) · [toil and interrupts](references/operational-load.md) · [on-call readiness](references/on-call-readiness.md) · [choosing observability tools](references/observability-adoption.md) · [telemetry pipeline](references/telemetry-pipeline.md)

Only when the repository has it: [helper containers](references/sidecars.md) · [service mesh](references/service-mesh.md) · [OpenTelemetry](references/opentelemetry.md) · [single host](references/single-host.md). If a skill for this repository's language, framework, database or platform is installed, open it as well: it holds the version limits and the code this one leaves out.

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

- For each command that changes production, state its effect, reach and undo, and get a yes for that command unless it was already granted.
- Read only what the task needs, redacted where possible. Restricted live data and active tests need their own permission.
- A question or a review is not permission to change code or systems.

A timeout means unknown, not failed, and finding no record proves nothing while the first attempt can still land. Repeat only if one of these holds: repeating is harmless; the receiver still deduplicates the same operation ID with the same arguments; or the first attempt can no longer take effect and the authoritative record, read after that point, shows nothing. Otherwise leave it pending until a definitive answer or a person settles it. Do not refund or undo it on a guess.

## Finish

Read the one reference that matches a narrow question, or the few that a release touches; a full audit takes the sections in order. Lead with the failure scenario and the smallest change that prevents it, then what would reverse the advice. Name one check that makes the failure happen somewhere safe, and say if it was not run. Ask only for a fact that would flip the answer and that you cannot inspect.
