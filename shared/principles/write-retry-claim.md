---
id: write-retry-claim
title: Claim a retry key atomically with the effect
owner: api-engineering
status: reviewed
sources:
  - general engineering practice, not checked against a primary source
  - original judgment on caller scope and access re-checks
---
Scope the key to the authenticated caller and the operation, and bind it to the request fields that define intent. Record the key in the same atomic step as the effect, backed by a uniqueness constraint, so two racing requests cannot both win. The same key with different intent is an error in the project's existing error format, never a silent replay.
