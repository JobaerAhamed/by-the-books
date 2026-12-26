---
id: cache-is-a-commitment
title: Treat a new cache as a lasting dependency
owner: data-engineering
status: reviewed
sources:
  - general engineering practice, not checked against a primary source
---
Treat a new cache as a lasting dependency, since load soon grows to rely on it. Before adding one, decide who invalidates each entry, how stale a read may be, and what happens when the cache is cold or gone. Run a load test with it flushed or disabled and confirm the system slows instead of failing. Small static reference data held in process with a simple reload needs none of this.
