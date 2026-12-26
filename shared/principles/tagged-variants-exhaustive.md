---
id: tagged-variants-exhaustive
title: Model states as tagged variants handled exhaustively
owner: domain-engineering
status: reviewed
sources:
  - general engineering practice, not checked against a primary source
  - original judgment on the stack-neutral wording and the run-time fallback
---
When states carry different data or rules, give each state its own shape holding only what is valid in it, distinguished by an explicit tag, so an impossible combination cannot be built. Handle the set with no catch-all that accepts unknown states: where the compiler can check this, make a new state break the build at every unhandled branch; otherwise fail loudly at run time. States differing only by label need just an enumerated field.
