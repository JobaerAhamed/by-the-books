---
id: pin-behavior-before-change
title: Pin current behavior before editing untested code
owner: software-engineering
status: reviewed
sources:
  - general engineering practice, not checked against a primary source
  - original judgment on the deliberate-break check
---
Before editing code that no test covers, capture what it does today in tests placed at the narrowest point where the planned change will show, covering only the area you touch. Confirm they pass on the unmodified code and fail when you break it on purpose. Report odd behavior you find there instead of fixing it in passing. An existing higher-level check that exposes the whole change can serve as the pin.
