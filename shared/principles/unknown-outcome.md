---
id: unknown-outcome
title: A lost reply is unknown, and finding nothing does not settle it
owner: api-engineering
status: reviewed
sources:
  - original judgment on timeouts, late arrivals and safe repetition
---

A timeout means unknown, not failed, and finding no record proves nothing while the first attempt can still land. Repeat only if one of these holds: repeating is harmless; the receiver still deduplicates the same operation ID with the same arguments; or the first attempt can no longer take effect and the authoritative record, read after that point, shows nothing. Otherwise leave it pending until a definitive answer or a person settles it. Do not refund or undo it on a guess.
