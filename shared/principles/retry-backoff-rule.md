---
id: retry-backoff-rule
title: Retry only safe, transient failures with capped jittered backoff
owner: api-engineering
status: reviewed
sources:
  - general engineering practice, not checked against a primary source
---
Retry only when the failure is transient and repeating the operation is safe: the attempt certainly did not run, the operation is naturally repeatable, or a retry key protects it. Space attempts with growing randomized delays, cap both the delay and the attempt count, and honor any wait the server states. With a person waiting, try once more quickly and then surface the failure. Keep an explicit map from each error class to retry or stop.
