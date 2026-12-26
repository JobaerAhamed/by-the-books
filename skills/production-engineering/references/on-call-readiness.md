# Preparing people for on-call, and keeping them ready

## Before the first shift

- A written list of what to know: what users depend on, the request path, dependencies, dashboards, how to deploy, undo and flip flags, where access is requested and whom to wake.
- Access tested in advance. Discovering a missing permission at night costs the whole response.
- Trace one real request through code, logs and data, and draw the result.
- Read past incident reviews, then replay one without showing the ending and ask what they would look at next.
- Rehearse failures as a role-play or in a test environment, including handing over command.
- Shadow an experienced responder, then lead with that person watching, then go alone with a named backup.

Ready means they can reach the dashboards, execute the common mitigations and know when to escalate. It does not mean knowing every component. Escalating early is correct behaviour and should be said aloud.

A very small team may only manage the access check, a runbook walk and a backup phone number. Do those.

## Keep the loop closed

Hold a short regular review with the people who build the service: recent changes, outages, reliability figures and every page since the last one. For each page ask whether it should have woken someone, then delete, demote, fix or document it. Without developers in the room the findings do not reach the design.

At each handover pass on open problems, temporary mitigations still in place and changes due during the shift.

**Verify.** A new person, given an injected fault in a test environment and only the written material, reaches a correct mitigation or escalates to the right person within the expected time. What they had to ask becomes the next edit.
