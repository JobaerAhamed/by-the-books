---
id: single-owner-per-fact
title: Give each piece of state one writing owner
owner: domain-engineering
status: reviewed
sources:
  - general engineering practice, not checked against a primary source
---
Assign each piece of state a single owner: the only code that writes it and the place its rules are enforced. Everything else asks the owner or consumes what it publishes. Where several parties must write the same data, split it, route the writes through one of them, or merge the parties, since shared writes leave rules half enforced. To check, list every code path that writes each field; a second writer is a finding.
