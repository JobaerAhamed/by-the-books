---
id: spike-or-slice
title: Declare an early build a disposable spike or a kept slice
owner: delivery-planning
status: reviewed
sources:
  - general engineering practice, not checked against a primary source
  - original judgment on treating quickly generated demos as disposable
---
Before an early build, declare which it is: a disposable spike that answers one written question, or a thin slice through every layer built to production standard and kept. A spike needs an explicit discard step, and a quickly generated demo counts as one until hardened. If someone is likely to insist on shipping the spike, build the slice instead. Work inside one layer behind a settled interface needs neither.
