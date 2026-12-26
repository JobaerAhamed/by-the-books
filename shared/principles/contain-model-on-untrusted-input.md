---
id: contain-model-on-untrusted-input
title: Limit what a model can do with untrusted content
owner: security-engineering
status: reviewed
sources:
  - general engineering practice, not checked against a primary source
---
When a model reads untrusted content, assume planted instructions sometimes win and its system text leaks, so defend through what it can do. Grant the narrowest tools, run generated code in isolation, hold consequential writes for human approval, and filter input and output. Read access is not harmless: a model that can read private data can be steered into disclosing it, so authorize every read as the end user and cap its cost. Verify, outside production data and tools, by planting an instruction to call a write tool and one to reveal unrelated private data, and confirm both are blocked or held.
