---
id: destructive-job-guards
title: Cap, sanity-check and halt destructive automation
owner: production-engineering
status: reviewed
sources:
  - general engineering practice, not checked against a primary source
---
Give automation that deletes, overwrites or reconfigures a cap on change per run, a plausibility check, and a halt that only a person can clear. An empty target set means nothing to do. The halt is for an unusually large target set, an unexpectedly empty keep or in-use list, and a lookup that failed or returned part of its data, because each of those makes everything look deletable. Test with an empty keep list and with a target set far beyond the normal share: the job must stop and alert.
